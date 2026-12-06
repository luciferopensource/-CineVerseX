export type MediaKind = "movie" | "series";

export type MemberId = "lucifer" | "arpan" | "kingsuk";

export type MemberRole = "owner" | "member";

export type Motif =
  | "sun"
  | "rings"
  | "grid"
  | "slash"
  | "orbit"
  | "stairs"
  | "flame"
  | "road"
  | "eye"
  | "wave"
  | "arch"
  | "blocks"
  | "tunnel"
  | "horizon"
  | "split"
  | "dots"
  | "halo"
  | "bars";

export interface Artwork {
  motif: Motif;
  bg: string;
  fg: string;
  accent: string;
  align: "top" | "bottom" | "center";
}

export interface Episode {
  number: number;
  title: string;
  runtime: number;
  airDate: string;
}

export interface Season {
  number: number;
  year: number;
  posterUrl?: string | null;
  episodes: Episode[];
}

export interface Title {
  id: string;
  kind: MediaKind;
  title: string;
  originalTitle?: string;
  year: number;
  endYear?: number;
  runtime?: number;
  certification: string;
  genres: string[];
  language: string;
  country: string;
  director?: string;
  creators?: string[];
  cast: string[];
  tagline: string;
  overview: string;
  imdb: number;
  imdbVotes: string;
  tmdb: number;
  tmdbVotes: string;
  artwork: Artwork;
  seasons?: Season[];
  addedBy: MemberId;
  addedAt: string;
  trending?: boolean;
  /** Provider artwork and identifiers. Present when metadata came from a live API. */
  posterUrl?: string | null;
  backdropUrl?: string | null;
  logoUrl?: string | null;
  tmdbId?: number | null;
  tvdbId?: number | null;
  imdbId?: string | null;
  releaseDate?: string | null;
  popularity?: number;
  tmdbVoteCount?: number;
  originalLanguage?: string;
  productionCompanies?: string[];
  writers?: string[];
  homepage?: string | null;
  metadataSource?: "tmdb" | "tvdb" | "fixture";
  metadataUpdatedAt?: string | null;
}

export interface GeneratedTitleMetadata {
  tmdbId?: number | null;
  tvdbId?: number | null;
  imdbId?: string | null;
  title?: string;
  originalTitle?: string;
  year?: number;
  endYear?: number | null;
  runtime?: number | null;
  certification?: string | null;
  genres?: string[];
  language?: string;
  country?: string;
  director?: string | null;
  creators?: string[];
  cast?: string[];
  tagline?: string;
  overview?: string;
  imdb?: number | null;
  imdbVotes?: string | null;
  tmdb?: number | null;
  tmdbVotes?: string | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  logoUrl?: string | null;
  releaseDate?: string | null;
  popularity?: number;
  tmdbVoteCount?: number;
  originalLanguage?: string;
  productionCompanies?: string[];
  writers?: string[];
  homepage?: string | null;
  seasons?: Season[];
  metadataSource?: "tmdb" | "tvdb";
  metadataUpdatedAt?: string;
}

export interface GeneratedMetadata {
  generatedAt: string;
  providers: string[];
  titles: Record<string, GeneratedTitleMetadata>;
}

export interface Member {
  id: MemberId;
  name: string;
  handle: string;
  role: MemberRole;
  joinedAt: string;
  bio: string;
  avatar: Artwork;
  favouriteGenres: string[];
}

export type WatchStatus = "watched" | "watching" | "watchlist" | "none";

export interface MemberTitleState {
  status: WatchStatus;
  rating: number;
  favourite?: boolean;
  watchedAt?: string;
}

export interface Review {
  id: string;
  memberId: MemberId;
  titleId: string;
  rating: number;
  title?: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
  likes: number;
  likedBy?: MemberId[];
  spoiler?: boolean;
}

export type ActivityKind =
  | "watched"
  | "rated"
  | "reviewed"
  | "recommended"
  | "added"
  | "poll"
  | "joined"
  | "collection";

export interface ActivityEvent {
  id: string;
  memberId: MemberId;
  kind: ActivityKind;
  titleId?: string;
  detail: string;
  createdAt: string;
}

export type RecommendationStatus = "pending" | "accepted" | "seen";

export interface Recommendation {
  id: string;
  from: MemberId;
  to: MemberId;
  titleId: string;
  note: string;
  createdAt: string;
  status: RecommendationStatus;
}

export interface PollOption {
  id: string;
  titleId: string;
}

export interface Poll {
  id: string;
  question: string;
  createdBy: MemberId;
  closesAt: string;
  createdAt: string;
  options: PollOption[];
  votes: Record<MemberId, string | undefined>;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  ownerId: MemberId;
  titleIds: string[];
  createdAt: string;
}

export type NotificationKind =
  | "recommendation"
  | "review"
  | "poll"
  | "invite"
  | "library"
  | "milestone";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title?: string;
  body: string;
  createdAt: string;
  read: boolean;
  href?: string;
}

export interface AccentChoice {
  id: "pink" | "lilac" | "ember";
  label: string;
  value: string;
  soft: string;
}

export interface DemoSettings {
  accent: AccentChoice["id"];
  density: number;
  artwork: boolean;
  notificationPrefs: {
    activity: boolean;
    reviews: boolean;
    recommendations: boolean;
    polls: boolean;
    browserPush: boolean;
  };
  visibility: "group" | "members" | "private";
}

export interface DemoProfile {
  displayName: string;
  email: string;
  bio: string;
  avatarDataUrl: string | null;
  avatarPreset: string;
}

export interface DemoState {
  version: number;
  members: Record<MemberId, Record<string, MemberTitleState>>;
  episodes: Record<MemberId, Record<string, string[]>>;
  importedTitles: Record<string, Title>;
  reviews: Review[];
  activity: ActivityEvent[];
  polls: Poll[];
  collections: Collection[];
  recommendations: Recommendation[];
  notifications: AppNotification[];
  settings: DemoSettings;
  profile: DemoProfile;
  collectionsCreated: number;
}
