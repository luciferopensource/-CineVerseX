import { getD1 } from "./db";
import type { D1Database } from "@cloudflare/workers-types";
import { HttpError, nowIso, type AppMember } from "./access";

type ActionBody = {
  type?: string;
  titleId?: string;
  watched?: boolean;
  queued?: boolean;
  rating?: number;
  favourite?: boolean;
  season?: number;
  episode?: number;
  reviewId?: string;
  body?: string;
  headline?: string;
  spoiler?: boolean;
  question?: string;
  titleIds?: string[];
  closesAt?: string;
  optionId?: string;
  collectionId?: string;
  name?: string;
  description?: string;
  to?: string;
  note?: string;
  recommendationId?: string;
  status?: string;
  notificationId?: string;
  settings?: Record<string, unknown>;
  displayName?: string;
  username?: string;
  bio?: string;
  avatarPreset?: string;
};

type TitleRow = { id: string; media_type: "movie" | "series"; title: string };

async function getTitle(d1: D1Database, member: AppMember, titleId: string): Promise<TitleRow> {
  const row = await d1
    .prepare("SELECT id, media_type, title FROM titles WHERE id = ? AND group_id = ?")
    .bind(titleId, member.groupId)
    .first<TitleRow>();
  if (!row) throw new HttpError(404, "That title is not in the shared library.");
  return row;
}

async function activity(
  d1: D1Database,
  member: AppMember,
  kind: string,
  detail: string,
  titleId?: string,
) {
  await d1
    .prepare(
      `INSERT INTO activity_events (id, group_id, actor_user_id, kind, title_id, detail, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(crypto.randomUUID(), member.groupId, member.userId, kind, titleId ?? null, detail, nowIso())
    .run();
}

async function notifyOthers(
  d1: D1Database,
  member: AppMember,
  input: { kind: string; title: string; body: string; href?: string },
) {
  const recipients = await d1
    .prepare(
      `SELECT user_id FROM group_members
       WHERE group_id = ? AND status = 'active' AND user_id <> ?`,
    )
    .bind(member.groupId, member.userId)
    .all<{ user_id: string }>();
  const now = nowIso();
  const statements = (recipients.results ?? []).map((recipient) =>
    d1
      .prepare(
        `INSERT INTO notifications (id, user_id, kind, title, body, href, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        crypto.randomUUID(),
        recipient.user_id,
        input.kind,
        input.title,
        input.body,
        input.href ?? null,
        now,
      ),
  );
  if (statements.length) await d1.batch(statements);
}

async function notifyUser(
  d1: D1Database,
  userId: string,
  input: { kind: string; title: string; body: string; href?: string },
) {
  await d1
    .prepare(
      `INSERT INTO notifications (id, user_id, kind, title, body, href, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      crypto.randomUUID(),
      userId,
      input.kind,
      input.title,
      input.body,
      input.href ?? null,
      nowIso(),
    )
    .run();
}

async function upsertStatus(
  d1: D1Database,
  member: AppMember,
  titleId: string,
  patch: {
    status?: "none" | "watchlist" | "watching" | "watched";
    rating?: number | null;
    favourite?: boolean;
    completedAt?: string | null;
  },
) {
  const now = nowIso();
  await d1
    .prepare(
      `INSERT INTO user_title_status
        (id, user_id, title_id, status, rating, is_favorite, completed_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, title_id) DO UPDATE SET
         status = COALESCE(excluded.status, user_title_status.status),
         rating = CASE WHEN ? THEN excluded.rating ELSE user_title_status.rating END,
         is_favorite = COALESCE(excluded.is_favorite, user_title_status.is_favorite),
         completed_at = CASE WHEN ? THEN excluded.completed_at ELSE user_title_status.completed_at END,
         updated_at = excluded.updated_at`,
    )
    .bind(
      crypto.randomUUID(),
      member.userId,
      titleId,
      patch.status ?? "none",
      patch.rating ?? null,
      patch.favourite ? 1 : 0,
      patch.completedAt ?? null,
      now,
      now,
      patch.rating !== undefined ? 1 : 0,
      patch.completedAt !== undefined ? 1 : 0,
    )
    .run();
}

async function allEpisodeKeys(d1: D1Database, titleId: string) {
  const result = await d1
    .prepare("SELECT season_number, episode_number FROM episodes WHERE title_id = ?")
    .bind(titleId)
    .all<{ season_number: number; episode_number: number }>();
  return result.results ?? [];
}

async function markAllEpisodes(d1: D1Database, member: AppMember, titleId: string) {
  const episodes = await allEpisodeKeys(d1, titleId);
  const now = nowIso();
  if (!episodes.length) return;
  await d1.batch(
    episodes.map((episode) =>
      d1
        .prepare(
          `INSERT OR IGNORE INTO user_episode_progress
            (id, user_id, title_id, season_number, episode_number, watched_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          crypto.randomUUID(),
          member.userId,
          titleId,
          episode.season_number,
          episode.episode_number,
          now,
        ),
    ),
  );
}

async function refreshSeriesStatus(d1: D1Database, member: AppMember, title: TitleRow) {
  if (title.media_type !== "series") return;
  const total = await d1
    .prepare("SELECT COUNT(*) AS n FROM episodes WHERE title_id = ?")
    .bind(title.id)
    .first<{ n: number }>();
  const seen = await d1
    .prepare(
      "SELECT COUNT(*) AS n FROM user_episode_progress WHERE user_id = ? AND title_id = ?",
    )
    .bind(member.userId, title.id)
    .first<{ n: number }>();
  const totalCount = total?.n ?? 0;
  const seenCount = seen?.n ?? 0;
  const status =
    totalCount > 0 && seenCount >= totalCount ? "watched" : seenCount > 0 ? "watching" : "none";
  await upsertStatus(d1, member, title.id, {
    status,
    completedAt: status === "watched" ? nowIso() : null,
  });
}

export async function runAction(member: AppMember, input: ActionBody) {
  const d1 = await getD1();
  const type = input.type;

  if (type === "watched") {
    if (!input.titleId || typeof input.watched !== "boolean") {
      throw new HttpError(400, "A title and watched state are required.");
    }
    const title = await getTitle(d1, member, input.titleId);
    if (input.watched && title.media_type === "series") {
      await markAllEpisodes(d1, member, title.id);
    }
    if (!input.watched) {
      await d1
        .prepare("DELETE FROM user_episode_progress WHERE user_id = ? AND title_id = ?")
        .bind(member.userId, title.id)
        .run();
    }
    await upsertStatus(d1, member, title.id, {
      status: input.watched ? "watched" : "none",
      completedAt: input.watched ? nowIso() : null,
    });
    if (input.watched) {
      await activity(d1, member, "watched", `marked ${title.title} as watched`, title.id);
    }
    return;
  }

  if (type === "watchlist") {
    if (!input.titleId || typeof input.queued !== "boolean") {
      throw new HttpError(400, "A title and watchlist state are required.");
    }
    const title = await getTitle(d1, member, input.titleId);
    await upsertStatus(d1, member, title.id, {
      status: input.queued ? "watchlist" : "none",
    });
    if (input.queued) {
      await activity(d1, member, "added", `added ${title.title} to the watchlist`, title.id);
    }
    return;
  }

  if (type === "rating") {
    if (!input.titleId || typeof input.rating !== "number") {
      throw new HttpError(400, "A title and rating are required.");
    }
    const rating = Math.max(0, Math.min(5, Math.round(input.rating)));
    const title = await getTitle(d1, member, input.titleId);
    const existing = await d1
      .prepare("SELECT status FROM user_title_status WHERE user_id = ? AND title_id = ?")
      .bind(member.userId, title.id)
      .first<{ status: string }>();
    const status =
      rating === 0
        ? "none"
        : existing?.status === "watching" || existing?.status === "watched"
          ? existing.status
          : "watched";
    if (rating > 0 && title.media_type === "series" && status === "watched") {
      await markAllEpisodes(d1, member, title.id);
    }
    await upsertStatus(d1, member, title.id, {
      status: status as "none" | "watching" | "watched",
      rating: rating === 0 ? null : rating,
      completedAt: status === "watched" ? nowIso() : null,
    });
    await activity(
      d1,
      member,
      "rated",
      rating > 0 ? `rated ${title.title} ${rating} stars` : `cleared their rating for ${title.title}`,
      title.id,
    );
    return;
  }

  if (type === "favourite") {
    if (!input.titleId || typeof input.favourite !== "boolean") {
      throw new HttpError(400, "A title and favourite state are required.");
    }
    const title = await getTitle(d1, member, input.titleId);
    await upsertStatus(d1, member, title.id, { favourite: input.favourite });
    return;
  }

  if (type === "episode") {
    if (!input.titleId || typeof input.season !== "number" || typeof input.episode !== "number") {
      throw new HttpError(400, "A title, season and episode are required.");
    }
    const title = await getTitle(d1, member, input.titleId);
    const existing = await d1
      .prepare(
        `SELECT id FROM user_episode_progress
         WHERE user_id = ? AND title_id = ? AND season_number = ? AND episode_number = ?`,
      )
      .bind(member.userId, title.id, input.season, input.episode)
      .first<{ id: string }>();
    if (existing) {
      await d1.prepare("DELETE FROM user_episode_progress WHERE id = ?").bind(existing.id).run();
    } else {
      await d1
        .prepare(
          `INSERT INTO user_episode_progress
            (id, user_id, title_id, season_number, episode_number, watched_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          crypto.randomUUID(),
          member.userId,
          title.id,
          input.season,
          input.episode,
          nowIso(),
        )
        .run();
    }
    await refreshSeriesStatus(d1, member, title);
    if (!existing) {
      await activity(
        d1,
        member,
        "watched",
        `watched S${String(input.season).padStart(2, "0")}E${String(input.episode).padStart(2, "0")} of ${title.title}`,
        title.id,
      );
    }
    return;
  }

  if (type === "season") {
    if (!input.titleId || typeof input.season !== "number" || typeof input.watched !== "boolean") {
      throw new HttpError(400, "A title, season and watched state are required.");
    }
    const title = await getTitle(d1, member, input.titleId);
    const episodes = await d1
      .prepare(
        "SELECT episode_number FROM episodes WHERE title_id = ? AND season_number = ?",
      )
      .bind(title.id, input.season)
      .all<{ episode_number: number }>();
    const rows = episodes.results ?? [];
    if (input.watched) {
      if (rows.length) {
        await d1.batch(
          rows.map((episode) =>
            d1
              .prepare(
                `INSERT OR IGNORE INTO user_episode_progress
                  (id, user_id, title_id, season_number, episode_number, watched_at)
                 VALUES (?, ?, ?, ?, ?, ?)`,
              )
              .bind(
                crypto.randomUUID(),
                member.userId,
                title.id,
                input.season,
                episode.episode_number,
                nowIso(),
              ),
          ),
        );
      }
    } else {
      await d1
        .prepare(
          "DELETE FROM user_episode_progress WHERE user_id = ? AND title_id = ? AND season_number = ?",
        )
        .bind(member.userId, title.id, input.season)
        .run();
    }
    await refreshSeriesStatus(d1, member, title);
    return;
  }

  if (type === "review.create" || type === "review.update") {
    if (!input.titleId || typeof input.rating !== "number" || !input.body?.trim()) {
      throw new HttpError(400, "A title, rating and review body are required.");
    }
    const title = await getTitle(d1, member, input.titleId);
    const rating = Math.max(1, Math.min(5, Math.round(input.rating)));
    const now = nowIso();
    if (type === "review.update") {
      if (!input.reviewId) throw new HttpError(400, "Review id is required.");
      const result = await d1
        .prepare(
          `UPDATE reviews SET rating = ?, headline = ?, body = ?, spoiler = ?, updated_at = ?
           WHERE id = ? AND user_id = ?`,
        )
        .bind(
          rating,
          input.headline?.trim() || null,
          input.body.trim(),
          input.spoiler ? 1 : 0,
          now,
          input.reviewId,
          member.userId,
        )
        .run();
      if ((result.meta?.changes ?? 0) !== 1) throw new HttpError(404, "Review not found.");
    } else {
      await d1
        .prepare(
          `INSERT INTO reviews (id, user_id, title_id, rating, headline, body, spoiler, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(user_id, title_id) DO UPDATE SET
             rating = excluded.rating,
             headline = excluded.headline,
             body = excluded.body,
             spoiler = excluded.spoiler,
             updated_at = excluded.updated_at`,
        )
        .bind(
          crypto.randomUUID(),
          member.userId,
          title.id,
          rating,
          input.headline?.trim() || null,
          input.body.trim(),
          input.spoiler ? 1 : 0,
          now,
          now,
        )
        .run();
      await activity(d1, member, "reviewed", `reviewed ${title.title}`, title.id);
      await notifyOthers(d1, member, {
        kind: "review",
        title: "New member review",
        body: `${member.displayName} reviewed ${title.title}.`,
        href: title.media_type === "movie" ? `/movies/${title.id}` : `/series/${title.id}`,
      });
    }
    await upsertStatus(d1, member, title.id, { rating, status: "watched", completedAt: now });
    return;
  }

  if (type === "review.delete") {
    if (!input.reviewId) throw new HttpError(400, "Review id is required.");
    await d1
      .prepare("DELETE FROM reviews WHERE id = ? AND user_id = ?")
      .bind(input.reviewId, member.userId)
      .run();
    return;
  }

  if (type === "review.like") {
    if (!input.reviewId) throw new HttpError(400, "Review id is required.");
    const review = await d1
      .prepare(
        `SELECT r.id FROM reviews r JOIN titles t ON t.id = r.title_id
         WHERE r.id = ? AND t.group_id = ?`,
      )
      .bind(input.reviewId, member.groupId)
      .first<{ id: string }>();
    if (!review) throw new HttpError(404, "Review not found.");
    const existing = await d1
      .prepare("SELECT id FROM review_reactions WHERE review_id = ? AND user_id = ?")
      .bind(review.id, member.userId)
      .first<{ id: string }>();
    if (existing) {
      await d1.prepare("DELETE FROM review_reactions WHERE id = ?").bind(existing.id).run();
    } else {
      await d1
        .prepare(
          "INSERT INTO review_reactions (id, review_id, user_id, created_at) VALUES (?, ?, ?, ?)",
        )
        .bind(crypto.randomUUID(), review.id, member.userId, nowIso())
        .run();
    }
    return;
  }

  if (type === "poll.create") {
    if (!input.question?.trim() || !input.titleIds || input.titleIds.length < 2 || !input.closesAt) {
      throw new HttpError(400, "A question, at least two titles and a closing date are required.");
    }
    const uniqueTitles = [...new Set(input.titleIds)];
    for (const titleId of uniqueTitles) await getTitle(d1, member, titleId);
    const pollId = crypto.randomUUID();
    const now = nowIso();
    await d1.batch([
      d1
        .prepare(
          `INSERT INTO polls (id, group_id, question, created_by_user_id, closes_at, status, created_at)
           VALUES (?, ?, ?, ?, ?, 'open', ?)`,
        )
        .bind(pollId, member.groupId, input.question.trim(), member.userId, input.closesAt, now),
      ...uniqueTitles.map((titleId, index) =>
        d1
          .prepare(
            "INSERT INTO poll_options (id, poll_id, title_id, position) VALUES (?, ?, ?, ?)",
          )
          .bind(crypto.randomUUID(), pollId, titleId, index),
      ),
    ]);
    await activity(d1, member, "poll", `started the poll “${input.question.trim()}”`);
    return;
  }

  if (type === "poll.vote") {
    if (!input.titleId || !input.optionId) throw new HttpError(400, "Poll option is required.");
    const option = await d1
      .prepare(
        `SELECT po.id, po.poll_id FROM poll_options po
         JOIN polls p ON p.id = po.poll_id
         WHERE po.id = ? AND p.group_id = ?`,
      )
      .bind(input.optionId, member.groupId)
      .first<{ id: string; poll_id: string }>();
    if (!option) throw new HttpError(404, "Poll option not found.");
    const poll = await d1
      .prepare("SELECT closes_at, status FROM polls WHERE id = ?")
      .bind(option.poll_id)
      .first<{ closes_at: string; status: string }>();
    if (!poll || poll.status !== "open" || poll.closes_at <= nowIso()) {
      throw new HttpError(400, "This poll is closed.");
    }
    await d1
      .prepare(
        `INSERT INTO poll_votes (id, poll_id, option_id, user_id, created_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(poll_id, user_id) DO UPDATE SET option_id = excluded.option_id`,
      )
      .bind(crypto.randomUUID(), option.poll_id, option.id, member.userId, nowIso())
      .run();
    await activity(d1, member, "poll", "voted in a movie-night poll");
    return;
  }

  if (type === "collection.create") {
    if (!input.name?.trim()) throw new HttpError(400, "Collection name is required.");
    const titleIds = [...new Set(input.titleIds ?? [])];
    for (const titleId of titleIds) await getTitle(d1, member, titleId);
    const collectionId = crypto.randomUUID();
    const now = nowIso();
    await d1.batch([
      d1
        .prepare(
          `INSERT INTO collections
            (id, group_id, owner_user_id, name, description, visibility, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 'group', ?, ?)`,
        )
        .bind(
          collectionId,
          member.groupId,
          member.userId,
          input.name.trim(),
          input.description?.trim() ?? "",
          now,
          now,
        ),
      ...titleIds.map((titleId, index) =>
        d1
          .prepare("INSERT INTO collection_titles (collection_id, title_id, position) VALUES (?, ?, ?)")
          .bind(collectionId, titleId, index),
      ),
    ]);
    await activity(d1, member, "collection", `created the collection ${input.name.trim()}`);
    return;
  }

  if (type === "recommendation.create") {
    if (!input.to || !input.titleId) throw new HttpError(400, "Recipient and title are required.");
    const recipient = await d1
      .prepare(
        "SELECT user_id FROM group_members WHERE group_id = ? AND user_id = ? AND status = 'active'",
      )
      .bind(member.groupId, input.to)
      .first<{ user_id: string }>();
    if (!recipient) throw new HttpError(404, "That member is not in this group.");
    if (recipient.user_id === member.userId) throw new HttpError(400, "Choose another member.");
    const title = await getTitle(d1, member, input.titleId);
    const now = nowIso();
    await d1
      .prepare(
        `INSERT INTO recommendations
          (id, group_id, from_user_id, to_user_id, title_id, note, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      )
      .bind(
        crypto.randomUUID(),
        member.groupId,
        member.userId,
        recipient.user_id,
        title.id,
        input.note?.trim() ?? "",
        now,
        now,
      )
      .run();
    await notifyUser(d1, recipient.user_id, {
      kind: "recommendation",
      title: "A title for your evening",
      body: `${member.displayName} recommended ${title.title}.`,
      href: "/recommendations",
    });
    await activity(d1, member, "recommended", `recommended ${title.title}`, title.id);
    return;
  }

  if (type === "recommendation.respond") {
    if (!input.recommendationId || !input.status) {
      throw new HttpError(400, "Recommendation and response are required.");
    }
    const status = input.status === "accepted" ? "accepted" : "seen";
    const recommendation = await d1
      .prepare(
        "SELECT title_id FROM recommendations WHERE id = ? AND to_user_id = ? AND group_id = ?",
      )
      .bind(input.recommendationId, member.userId, member.groupId)
      .first<{ title_id: string }>();
    if (!recommendation) throw new HttpError(404, "Recommendation not found.");
    await d1
      .prepare("UPDATE recommendations SET status = ?, updated_at = ? WHERE id = ?")
      .bind(status, nowIso(), input.recommendationId)
      .run();
    if (status === "accepted") {
      await upsertStatus(d1, member, recommendation.title_id, { status: "watchlist" });
    }
    return;
  }

  if (type === "notifications.read" || type === "notifications.read-all") {
    if (type === "notifications.read") {
      if (!input.notificationId) throw new HttpError(400, "Notification id is required.");
      await d1
        .prepare("UPDATE notifications SET read_at = ? WHERE id = ? AND user_id = ?")
        .bind(nowIso(), input.notificationId, member.userId)
        .run();
    } else {
      await d1
        .prepare("UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL")
        .bind(nowIso(), member.userId)
        .run();
    }
    return;
  }

  if (type === "settings.update") {
    if (!input.settings) throw new HttpError(400, "Settings are required.");
    await d1
      .prepare(
        `INSERT INTO app_settings (user_id, settings_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at`,
      )
      .bind(member.userId, JSON.stringify(input.settings), nowIso())
      .run();
    return;
  }

  if (type === "profile.update") {
    const displayName = input.displayName?.trim();
    if (displayName !== undefined && (displayName.length < 2 || displayName.length > 60)) {
      throw new HttpError(400, "Use a display name between 2 and 60 characters.");
    }
    if (input.bio !== undefined && input.bio.length > 500) {
      throw new HttpError(400, "Keep your bio under 500 characters.");
    }
    if (input.avatarPreset !== undefined && !/^[a-z0-9_-]{1,32}$/.test(input.avatarPreset)) {
      throw new HttpError(400, "Choose a valid avatar preset.");
    }
    const statements = [];
    if (displayName !== undefined) {
      statements.push(
        d1.prepare("UPDATE profiles SET display_name = ?, updated_at = ? WHERE user_id = ?").bind(
          displayName,
          nowIso(),
          member.userId,
        ),
        d1.prepare("UPDATE user SET name = ?, updated_at = ? WHERE id = ?").bind(
          displayName,
          nowIso(),
          member.userId,
        ),
      );
    }
    if (input.bio !== undefined) {
      statements.push(
        d1.prepare("UPDATE profiles SET bio = ?, updated_at = ? WHERE user_id = ?").bind(
          input.bio,
          nowIso(),
          member.userId,
        ),
      );
    }
    if (input.avatarPreset !== undefined) {
      statements.push(
        d1
          .prepare("UPDATE profiles SET avatar_preset = ?, updated_at = ? WHERE user_id = ?")
          .bind(input.avatarPreset, nowIso(), member.userId),
      );
    }
    if (statements.length) await d1.batch(statements);
    return;
  }

  throw new HttpError(400, "Unknown action.");
}
