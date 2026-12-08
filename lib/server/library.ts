import { getD1 } from "./db";
import { HttpError, nowIso, type AppMember } from "./access";
import { getLiveTitle } from "./live-title";
import type { Title } from "@/lib/types";

type ExistingTitle = { id: string };

function json(value: unknown): string {
  return JSON.stringify(value ?? []);
}

export async function addTitleToGroup(
  member: AppMember,
  input: { kind: "movie" | "series"; tmdbId: number },
): Promise<{ titleId: string; created: boolean }> {
  if (!Number.isInteger(input.tmdbId) || input.tmdbId <= 0) {
    throw new HttpError(400, "Choose a valid TMDB title.");
  }

  const d1 = await getD1();
  const existing = await d1
    .prepare("SELECT id FROM titles WHERE group_id = ? AND media_type = ? AND tmdb_id = ?")
    .bind(member.groupId, input.kind, input.tmdbId)
    .first<ExistingTitle>();
  if (existing) return { titleId: existing.id, created: false };

  const live = await getLiveTitle(input.kind, input.tmdbId);
  if (!live) {
    throw new HttpError(404, "That title was not found at TMDB.");
  }
  if (live.kind !== input.kind) {
    throw new HttpError(400, "The provider returned a different media type.");
  }

  const titleId = `tmdb-${input.tmdbId}`;
  const now = nowIso();
  const year = live.year || (live.releaseDate ? Number(live.releaseDate.slice(0, 4)) : 0);
  const titleRow = d1.prepare(
    `INSERT INTO titles
      (id, group_id, media_type, tmdb_id, imdb_id, tvdb_id, title, original_title, overview,
       poster_url, backdrop_url, logo_url, release_date, year, runtime, certification,
       genres_json, language, country, director, creators_json, cast_json, tagline,
       imdb_rating, imdb_votes, tmdb_rating, tmdb_votes, popularity,
       production_companies_json, writers_json, homepage, metadata_source, metadata_json,
       added_by_user_id, added_at, metadata_updated_at, created_at, updated_at)
     VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )`,
  ).bind(
    titleId,
    member.groupId,
    input.kind,
    input.tmdbId,
    live.imdbId ?? null,
    live.tvdbId ?? null,
    live.title,
    live.originalTitle ?? live.title,
    live.overview,
    live.posterUrl ?? null,
    live.backdropUrl ?? null,
    live.logoUrl ?? null,
    live.releaseDate ?? null,
    year || null,
    live.runtime ?? null,
    live.certification || "NR",
    json(live.genres),
    live.language,
    live.country,
    live.director ?? null,
    json(live.creators ?? []),
    json(live.cast ?? []),
    live.tagline ?? "",
    live.imdb || null,
    live.imdbVotes || null,
    live.tmdb || null,
    live.tmdbVotes || null,
    live.popularity ?? null,
    json(live.productionCompanies ?? []),
    json(live.writers ?? []),
    live.homepage ?? null,
    live.metadataSource ?? "tmdb",
    JSON.stringify(live),
    member.userId,
    now,
    live.metadataUpdatedAt ?? now,
    now,
    now,
  );

  const statements = [titleRow];
  const nowId = now;
  statements.push(
    d1
      .prepare(
        `INSERT INTO external_ids
          (id, title_id, provider, provider_media_type, external_id, created_at, updated_at)
         VALUES (?, ?, 'tmdb', ?, ?, ?, ?)`,
      )
      .bind(crypto.randomUUID(), titleId, input.kind, String(input.tmdbId), nowId, nowId),
  );
  if (live.imdbId) {
    statements.push(
      d1
        .prepare(
          `INSERT INTO external_ids
            (id, title_id, provider, provider_media_type, external_id, created_at, updated_at)
           VALUES (?, ?, 'imdb', ?, ?, ?, ?)`,
        )
        .bind(crypto.randomUUID(), titleId, input.kind, live.imdbId, nowId, nowId),
    );
  }
  if (live.tvdbId) {
    statements.push(
      d1
        .prepare(
          `INSERT INTO external_ids
            (id, title_id, provider, provider_media_type, external_id, created_at, updated_at)
           VALUES (?, ?, 'tvdb', ?, ?, ?, ?)`,
        )
        .bind(crypto.randomUUID(), titleId, input.kind, String(live.tvdbId), nowId, nowId),
    );
  }
  const seasons = live.seasons ?? [];
  for (const season of seasons) {
    statements.push(
      d1
        .prepare(
          `INSERT INTO seasons (id, title_id, season_number, year, poster_url)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .bind(
          crypto.randomUUID(),
          titleId,
          season.number,
          season.year || null,
          season.posterUrl ?? null,
        ),
    );
    for (const episode of season.episodes) {
      statements.push(
        d1
          .prepare(
            `INSERT INTO episodes
              (id, title_id, season_number, episode_number, name, runtime, air_date, still_url)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            crypto.randomUUID(),
            titleId,
            season.number,
            episode.number,
            episode.title,
            episode.runtime || null,
            episode.airDate || null,
            null,
          ),
      );
    }
  }

  try {
    await d1.batch(statements);
  } catch (error) {
    throw error;
  }

  const actor = await d1
    .prepare("SELECT display_name FROM profiles WHERE user_id = ?")
    .bind(member.userId)
    .first<{ display_name: string }>();
  const actorName = actor?.display_name ?? member.displayName;
  await d1
    .prepare(
      `INSERT INTO activity_events (id, group_id, actor_user_id, kind, title_id, detail, created_at)
       VALUES (?, ?, ?, 'added', ?, ?, ?)`,
    )
    .bind(
      crypto.randomUUID(),
      member.groupId,
      member.userId,
      titleId,
      `added ${live.title} to the library`,
      now,
    )
    .run();

  const recipients = await d1
    .prepare("SELECT user_id FROM group_members WHERE group_id = ? AND status = 'active' AND user_id <> ?")
    .bind(member.groupId, member.userId)
    .all<{ user_id: string }>();
  const notificationStatements = (recipients.results ?? []).map((recipient) =>
    d1
      .prepare(
        `INSERT INTO notifications (id, user_id, kind, title, body, href, created_at)
         VALUES (?, ?, 'library', ?, ?, ?, ?)`,
      )
      .bind(
        crypto.randomUUID(),
        recipient.user_id,
        "New in the library",
        `${actorName} added ${live.title}.`,
        input.kind === "movie" ? `/movies/${titleId}` : `/series/${titleId}`,
        now,
      ),
  );
  if (notificationStatements.length) await d1.batch(notificationStatements);

  return { titleId, created: true };
}

export async function getSharedTitle(member: AppMember, titleId: string): Promise<Title | null> {
  const d1 = await getD1();
  const row = await d1
    .prepare("SELECT metadata_json FROM titles WHERE id = ? AND group_id = ?")
    .bind(titleId, member.groupId)
    .first<{ metadata_json: string | null }>();
  if (!row?.metadata_json) return null;
  try {
    return JSON.parse(row.metadata_json) as Title;
  } catch {
    return null;
  }
}
