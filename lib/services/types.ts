import type {
  AppNotification,
  Collection,
  Episode,
  Member,
  MemberId,
  MemberTitleState,
  Poll,
  Recommendation,
  Review,
  Title,
} from "@/lib/types";

/**
 * Service contracts for the production backend.
 *
 * The interface deliberately says nothing about HTTP: the Cloudflare Worker
 * implementation and the local demo implementation both satisfy it. Every
 * method is async so a fixture can be swapped for a network call without
 * touching a component.
 */

export interface Session {
  memberId: MemberId;
  groupId: string;
  expiresAt: string;
}

export interface TitleFilters {
  kind?: "movie" | "series";
  genre?: string;
  minImdb?: number;
  query?: string;
}

export interface AuthService {
  getSession(): Promise<Session | null>;
  signIn(input: { email: string; password: string }): Promise<Session>;
  signOut(): Promise<void>;
  redeemInvite(input: {
    code: string;
    name: string;
    email: string;
    password: string;
    avatarPreset: string;
  }): Promise<Session>;
}

export interface UserService {
  list(): Promise<Member[]>;
  get(memberId: MemberId): Promise<Member | null>;
  updateProfile(
    memberId: MemberId,
    patch: Partial<Pick<Member, "name" | "bio">> & { avatarUrl?: string | null },
  ): Promise<Member>;
}

export interface TitleService {
  list(filters?: TitleFilters): Promise<Title[]>;
  get(titleId: string): Promise<Title | null>;
  search(query: string, filters?: TitleFilters): Promise<Title[]>;
  /** Server-side metadata sync, called by a scheduled job rather than a browser. */
  refreshFromProviders(titleId: string): Promise<Title>;
}

export interface MemberLibrary {
  titles: Record<string, MemberTitleState>;
  episodes: Record<string, string[]>;
}

export interface LibraryService {
  get(memberId: MemberId): Promise<MemberLibrary>;
  setWatched(memberId: MemberId, titleId: string, watched: boolean): Promise<MemberLibrary>;
  setRating(memberId: MemberId, titleId: string, rating: number): Promise<MemberTitleState>;
  setWatchlist(memberId: MemberId, titleId: string, queued: boolean): Promise<MemberTitleState>;
  toggleEpisode(
    memberId: MemberId,
    titleId: string,
    season: number,
    episode: number,
  ): Promise<MemberLibrary>;
}

export interface ReviewService {
  listForTitle(titleId: string): Promise<Review[]>;
  listForMember(memberId: MemberId): Promise<Review[]>;
  create(input: { titleId: string; rating: number; body: string; spoiler?: boolean }): Promise<Review>;
  remove(reviewId: string): Promise<void>;
}

export interface RecommendationService {
  listForMember(memberId: MemberId): Promise<Recommendation[]>;
  create(input: { to: MemberId; titleId: string; note: string }): Promise<Recommendation>;
  respond(recommendationId: string, status: "accepted" | "seen"): Promise<Recommendation>;
}

export interface NotificationService {
  list(): Promise<AppNotification[]>;
  markRead(notificationId: string): Promise<void>;
  markAllRead(): Promise<void>;
  /** Registers a Web Push subscription; the server stores it against the member. */
  subscribePush(subscription: PushSubscriptionJSON): Promise<void>;
}

export interface PollService {
  list(): Promise<Poll[]>;
  create(input: { question: string; titleIds: string[]; closesAt: string }): Promise<Poll>;
  vote(pollId: string, optionId: string): Promise<Poll>;
}

export interface CollectionService {
  list(): Promise<Collection[]>;
  create(input: { name: string; description: string; titleIds: string[] }): Promise<Collection>;
  update(
    collectionId: string,
    patch: Partial<Pick<Collection, "name" | "description" | "titleIds">>,
  ): Promise<Collection>;
  remove(collectionId: string): Promise<void>;
}

export interface EpisodeCatalogService {
  listSeasons(titleId: string): Promise<{ season: number; episodes: Episode[] }[]>;
}

export interface ServiceContainer {
  auth: AuthService;
  users: UserService;
  titles: TitleService;
  library: LibraryService;
  reviews: ReviewService;
  recommendations: RecommendationService;
  notifications: NotificationService;
  polls: PollService;
  collections: CollectionService;
}

export class ServiceNotConfiguredError extends Error {
  constructor(operation: string) {
    super(
      `${operation} is not connected yet. The Cloudflare backend has not been configured for this preview.`,
    );
    this.name = "ServiceNotConfiguredError";
  }
}
