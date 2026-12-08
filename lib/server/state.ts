import type {
  AccentChoice,
  AppNotification,
  Artwork,
  Collection,
  DemoProfile,
  DemoState,
  DemoSettings,
  Episode,
  MediaKind,
  Member,
  MemberId,
  MemberTitleState,
  Poll,
  Recommendation,
  Review,
  Season,
  Title,
} from "@/lib/types";
import { avatarPresetById } from "@/lib/avatars";
import { getD1 } from "./db";
import type { AppMember } from "./access";

const fallbackArtwork: Artwork = {
  motif: "halo",
  bg: "#201421",
  fg: "#f4e7ef",
  accent: "#ff5fa8",
  align: "center",
};

function parseArray<T>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function parseObject<T>(value: string | null | undefined): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function defaultSettings(): DemoSettings {
  return {
    accent: "pink" as AccentChoice["id"],
    density: 5,
    artwork: true,
    notificationPrefs: {
      activity: true,
      reviews: true,
      recommendations: true,
      polls: true,
      browserPush: false,
    },
    visibility: "group",
  };
}

type MemberRow = {
  user_id: string;
  role: "owner" | "member";
  joined_at: string;
  display_name: string;
  username: string;
  bio: string;
  avatar_preset: string;
};

type TitleRow = {
  id: string;
  media_type: "movie" | "series";
  tmdb_id: number;
  imdb_id: string | null;
  tvdb_id: number | null;
  title: string;
  original_title: string | null;
  overview: string;
  poster_url: string | null;
  backdrop_url: string | null;
  logo_url: string | null;
  release_date: string | null;
  year: number | null;
  runtime: number | null;
  certification: string;
  genres_json: string;
  language: string;
  country: string;
  director: string | null;
  creators_json: string;
  cast_json: string;
  tagline: string;
  imdb_rating: number | null;
  imdb_votes: string | null;
  tmdb_rating: number | null;
  tmdb_votes: string | null;
  popularity: number | null;
  production_companies_json: string;
  writers_json: string;
  homepage: string | null;
  metadata_source: string;
  metadata_updated_at: string | null;
  added_by_user_id: string;
  added_at: string;
};

type StatusRow = {
  user_id: string;
  title_id: string;
  status: MemberTitleState["status"];
  rating: number | null;
  is_favorite: number;
  started_at: string | null;
  completed_at: string | null;
};

type ProgressRow = {
  user_id: string;
  title_id: string;
  season_number: number;
  episode_number: number;
};

type ReviewRow = {
  id: string;
  user_id: string;
  title_id: string;
  rating: number;
  headline: string | null;
  body: string;
  spoiler: number;
  created_at: string;
  updated_at: string;
};

type ReactionRow = { review_id: string; user_id: string };

type NotificationRow = {
  id: string;
  kind: AppNotification["kind"];
  title: string;
  body: string;
  href: string | null;
  read_at: string | null;
  created_at: string;
};

type ActivityRow = {
  id: string;
  actor_user_id: string;
  kind: string;
  title_id: string | null;
  detail: string;
  created_at: string;
};

type PollRow = {
  id: string;
  question: string;
  created_by_user_id: string;
  closes_at: string;
  created_at: string;
};

type PollOptionRow = { id: string; poll_id: string; title_id: string };
type PollVoteRow = { poll_id: string; option_id: string; user_id: string };

type CollectionRow = {
  id: string;
  owner_user_id: string;
  name: string;
  description: string;
  created_at: string;
};

type CollectionTitleRow = { collection_id: string; title_id: string };
type RecommendationRow = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  title_id: string;
  note: string;
  status: Recommendation["status"];
  created_at: string;
};

function memberToMember(row: MemberRow): Member {
  const preset = avatarPresetById[row.avatar_preset];
  return {
    id: row.user_id,
    name: row.display_name,
    handle: row.username,
    role: row.role,
    joinedAt: row.joined_at,
    bio: row.bio,
    avatar: preset?.artwork ?? fallbackArtwork,
    favouriteGenres: [],
  };
}

function titleArtwork(row: TitleRow): Artwork {
  // Provider artwork is used first; this motif is only the fallback behind a
  // failed or missing remote image.
  const motifs: Artwork["motif"][] = ["halo", "arch", "orbit", "sun", "wave", "grid", "flame", "eye"];
  const hash = [...row.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return {
    ...fallbackArtwork,
    motif: motifs[hash % motifs.length],
    align: row.media_type === "movie" ? "top" : "center",
  };
}

function titleToTitle(row: TitleRow, seasons: Season[]): Title {
  return {
    id: row.id,
    kind: row.media_type as MediaKind,
    title: row.title,
    originalTitle: row.original_title ?? row.title,
    year: row.year ?? (row.release_date ? Number(row.release_date.slice(0, 4)) : 0),
    runtime: row.runtime ?? undefined,
    certification: row.certification || "NR",
    genres: parseArray<string>(row.genres_json),
    language: row.language,
    country: row.country,
    director: row.director ?? undefined,
    creators: parseArray<string>(row.creators_json),
    cast: parseArray<string>(row.cast_json),
    tagline: row.tagline,
    overview: row.overview,
    imdb: row.imdb_rating ?? 0,
    imdbVotes: row.imdb_votes ?? "",
    tmdb: row.tmdb_rating ?? 0,
    tmdbVotes: row.tmdb_votes ?? "",
    artwork: titleArtwork(row),
    seasons: row.media_type === "series" ? seasons : undefined,
    addedBy: row.added_by_user_id as MemberId,
    addedAt: row.added_at,
    posterUrl: row.poster_url,
    backdropUrl: row.backdrop_url,
    logoUrl: row.logo_url,
    tmdbId: row.tmdb_id,
    tvdbId: row.tvdb_id,
    imdbId: row.imdb_id,
    releaseDate: row.release_date,
    popularity: row.popularity ?? 0,
    tmdbVoteCount: 0,
    originalLanguage: row.language,
    productionCompanies: parseArray<string>(row.production_companies_json),
    writers: parseArray<string>(row.writers_json),
    homepage: row.homepage,
    metadataSource: row.metadata_source as Title["metadataSource"],
    metadataUpdatedAt: row.metadata_updated_at,
  };
}

export async function loadStateForMember(member: AppMember): Promise<DemoState> {
  const d1 = await getD1();

  const titleRowsResult = await d1
    .prepare("SELECT * FROM titles WHERE group_id = ? ORDER BY added_at ASC")
    .bind(member.groupId)
    .all<TitleRow>();
  const titleRows = titleRowsResult.results ?? [];

  const seasonsResult = await d1
    .prepare(
      `SELECT s.title_id, s.season_number, s.year, s.poster_url,
              e.episode_number, e.name, e.runtime, e.air_date
       FROM seasons s
       LEFT JOIN episodes e ON e.title_id = s.title_id AND e.season_number = s.season_number
       JOIN titles t ON t.id = s.title_id
       WHERE t.group_id = ?
       ORDER BY s.season_number ASC, e.episode_number ASC`,
    )
    .bind(member.groupId)
    .all<{
      title_id: string;
      season_number: number;
      year: number | null;
      poster_url: string | null;
      episode_number: number | null;
      name: string | null;
      runtime: number | null;
      air_date: string | null;
    }>();
  const seasonsByTitle = new Map<string, Season[]>();
  for (const row of seasonsResult.results ?? []) {
    const season = seasonsByTitle.get(row.title_id) ?? [];
    let current = season.find((entry) => entry.number === row.season_number);
    if (!current) {
      current = {
        number: row.season_number,
        year: row.year ?? 0,
        posterUrl: row.poster_url,
        episodes: [],
      };
      season.push(current);
    }
    if (row.episode_number !== null) {
      const episode: Episode = {
        number: row.episode_number,
        title: row.name ?? "Episode",
        runtime: row.runtime ?? 0,
        airDate: row.air_date ?? "",
      };
      current.episodes.push(episode);
    }
    seasonsByTitle.set(row.title_id, season);
  }

  const titles = titleRows.map((row) => titleToTitle(row, seasonsByTitle.get(row.id) ?? []));

  const statusesResult = await d1
    .prepare(
      `SELECT uts.user_id, uts.title_id, uts.status, uts.rating, uts.is_favorite, uts.started_at, uts.completed_at
       FROM user_title_status uts
       JOIN titles t ON t.id = uts.title_id
       WHERE t.group_id = ?`,
    )
    .bind(member.groupId)
    .all<StatusRow>();
  const memberStates: Record<string, Record<string, MemberTitleState>> = {};
  for (const row of statusesResult.results ?? []) {
    const bucket = (memberStates[row.user_id] ??= {});
    bucket[row.title_id] = {
      status: row.status,
      rating: row.rating ?? 0,
      favourite: Boolean(row.is_favorite),
      watchedAt: row.completed_at ?? row.started_at ?? undefined,
    };
  }

  const progressResult = await d1
    .prepare(
      `SELECT uep.user_id, uep.title_id, uep.season_number, uep.episode_number
       FROM user_episode_progress uep
       JOIN titles t ON t.id = uep.title_id
       WHERE t.group_id = ?`,
    )
    .bind(member.groupId)
    .all<ProgressRow>();
  const episodeStates: Record<string, Record<string, string[]>> = {};
  for (const row of progressResult.results ?? []) {
    const bucket = (episodeStates[row.user_id] ??= {});
    const list = (bucket[row.title_id] ??= []);
    list.push(`${row.season_number}:${row.episode_number}`);
  }

  const reviewsResult = await d1
    .prepare(
      `SELECT r.id, r.user_id, r.title_id, r.rating, r.headline, r.body, r.spoiler, r.created_at, r.updated_at
       FROM reviews r
       JOIN titles t ON t.id = r.title_id
       WHERE t.group_id = ?
       ORDER BY r.created_at DESC`,
    )
    .bind(member.groupId)
    .all<ReviewRow>();
  const reviewRows = reviewsResult.results ?? [];

  const reactionsResult = await d1
    .prepare(
      `SELECT rr.review_id, rr.user_id FROM review_reactions rr
       JOIN reviews r ON r.id = rr.review_id
       JOIN titles t ON t.id = r.title_id
       WHERE t.group_id = ?`,
    )
    .bind(member.groupId)
    .all<ReactionRow>();
  const reactionsByReview = new Map<string, string[]>();
  for (const reaction of reactionsResult.results ?? []) {
    const list = reactionsByReview.get(reaction.review_id) ?? [];
    list.push(reaction.user_id);
    reactionsByReview.set(reaction.review_id, list);
  }
  const reviews: Review[] = reviewRows.map((row) => ({
    id: row.id,
    memberId: row.user_id,
    titleId: row.title_id,
    rating: row.rating,
    title: row.headline ?? undefined,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    likes: reactionsByReview.get(row.id)?.length ?? 0,
    likedBy: reactionsByReview.get(row.id) ?? [],
    spoiler: Boolean(row.spoiler),
  }));

  const notificationsResult = await d1
    .prepare(
      `SELECT id, kind, title, body, href, read_at, created_at
       FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 80`,
    )
    .bind(member.userId)
    .all<NotificationRow>();
  const notifications: AppNotification[] = (notificationsResult.results ?? []).map((row) => ({
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    href: row.href ?? undefined,
    read: Boolean(row.read_at),
    createdAt: row.created_at,
  }));

  const activityResult = await d1
    .prepare(
      `SELECT id, actor_user_id, kind, title_id, detail, created_at
       FROM activity_events WHERE group_id = ? ORDER BY created_at DESC LIMIT 80`,
    )
    .bind(member.groupId)
    .all<ActivityRow>();
  const activity = (activityResult.results ?? []).map((row) => ({
    id: row.id,
    memberId: row.actor_user_id as MemberId,
    kind: row.kind as DemoState["activity"][number]["kind"],
    titleId: row.title_id ?? undefined,
    detail: row.detail,
    createdAt: row.created_at,
  }));

  const pollsResult = await d1
    .prepare(
      `SELECT id, question, created_by_user_id, closes_at, created_at
       FROM polls WHERE group_id = ? ORDER BY created_at DESC`,
    )
    .bind(member.groupId)
    .all<PollRow>();
  const pollRows = pollsResult.results ?? [];
  const pollOptionsResult = await d1
    .prepare(
      `SELECT po.id, po.poll_id, po.title_id FROM poll_options po
       JOIN polls p ON p.id = po.poll_id WHERE p.group_id = ? ORDER BY po.position ASC`,
    )
    .bind(member.groupId)
    .all<PollOptionRow>();
  const pollVotesResult = await d1
    .prepare(
      `SELECT pv.poll_id, pv.option_id, pv.user_id FROM poll_votes pv
       JOIN polls p ON p.id = pv.poll_id WHERE p.group_id = ?`,
    )
    .bind(member.groupId)
    .all<PollVoteRow>();
  const polls: Poll[] = pollRows.map((row) => ({
    id: row.id,
    question: row.question,
    createdBy: row.created_by_user_id as MemberId,
    closesAt: row.closes_at,
    createdAt: row.created_at,
    options: (pollOptionsResult.results ?? [])
      .filter((option) => option.poll_id === row.id)
      .map((option) => ({ id: option.id, titleId: option.title_id })),
    votes: Object.fromEntries(
      (pollVotesResult.results ?? [])
        .filter((vote) => vote.poll_id === row.id)
        .map((vote) => [vote.user_id, vote.option_id]),
    ),
  }));

  const collectionsResult = await d1
    .prepare(
      `SELECT id, owner_user_id, name, description, created_at
       FROM collections
       WHERE group_id = ? AND (visibility = 'group' OR owner_user_id = ?)
       ORDER BY created_at ASC`,
    )
    .bind(member.groupId, member.userId)
    .all<CollectionRow>();
  const collectionTitleResult = await d1
    .prepare(
      `SELECT ct.collection_id, ct.title_id FROM collection_titles ct
       JOIN collections c ON c.id = ct.collection_id
       WHERE c.group_id = ? AND (c.visibility = 'group' OR c.owner_user_id = ?)
       ORDER BY ct.position ASC`,
    )
    .bind(member.groupId, member.userId)
    .all<CollectionTitleRow>();
  const collections: Collection[] = (collectionsResult.results ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    ownerId: row.owner_user_id as MemberId,
    titleIds: (collectionTitleResult.results ?? [])
      .filter((entry) => entry.collection_id === row.id)
      .map((entry) => entry.title_id),
    createdAt: row.created_at,
  }));

  const recommendationsResult = await d1
    .prepare(
      `SELECT id, from_user_id, to_user_id, title_id, note, status, created_at
       FROM recommendations
       WHERE group_id = ? AND (to_user_id = ? OR from_user_id = ?)
       ORDER BY created_at DESC`,
    )
    .bind(member.groupId, member.userId, member.userId)
    .all<RecommendationRow>();
  const recommendations: Recommendation[] = (recommendationsResult.results ?? []).map((row) => ({
    id: row.id,
    from: row.from_user_id as MemberId,
    to: row.to_user_id as MemberId,
    titleId: row.title_id,
    note: row.note,
    createdAt: row.created_at,
    status: row.status,
  }));

  const settingsRow = await d1
    .prepare("SELECT settings_json FROM app_settings WHERE user_id = ?")
    .bind(member.userId)
    .first<{ settings_json: string }>();
  const settings = parseObject<DemoSettings>(settingsRow?.settings_json) ?? defaultSettings();
  const profile: DemoProfile = {
    displayName: member.displayName,
    email: member.email,
    bio: member.bio,
    avatarDataUrl: null,
    avatarPreset: member.avatarPreset,
  };

  return {
    version: 5,
    members: memberStates,
    episodes: episodeStates,
    importedTitles: Object.fromEntries(titles.map((title) => [title.id, title])),
    reviews,
    activity,
    polls,
    collections,
    recommendations,
    notifications,
    settings,
    profile,
    collectionsCreated: collections.filter((collection) => collection.ownerId === member.userId).length,
  };
}

export async function loadGroupMembers(groupId: string) {
  const d1 = await getD1();
  const result = await d1
    .prepare(
      `SELECT gm.user_id, gm.role, gm.joined_at, p.display_name, p.username, p.bio, p.avatar_preset
       FROM group_members gm
       JOIN profiles p ON p.user_id = gm.user_id
       WHERE gm.group_id = ? AND gm.status = 'active'
       ORDER BY gm.joined_at ASC`,
    )
    .bind(groupId)
    .all<MemberRow>();
  return (result.results ?? []).map(memberToMember);
}
