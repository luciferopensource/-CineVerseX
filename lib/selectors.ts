import { members, titleById, titles } from "@/lib/fixtures";
import { demoNow } from "@/lib/demo-state";
import type {
  DemoState,
  MemberId,
  MemberTitleState,
  Poll,
  Title,
} from "@/lib/types";

const emptyState: MemberTitleState = { status: "none", rating: 0 };

function libraryTitles(state: DemoState): Title[] {
  return [...titles, ...Object.values(state.importedTitles ?? {})];
}

export function memberTitleState(
  state: DemoState,
  memberId: MemberId,
  titleId: string,
): MemberTitleState {
  return state.members[memberId]?.[titleId] ?? emptyState;
}

export function groupRatings(state: DemoState, titleId: string): { avg: number; count: number } {
  const ratings = members
    .map((m) => memberTitleState(state, m.id, titleId).rating)
    .filter((r) => r > 0);
  if (!ratings.length) return { avg: 0, count: 0 };
  return {
    avg: ratings.reduce((a, b) => a + b, 0) / ratings.length,
    count: ratings.length,
  };
}

export function pollCounts(poll: Poll): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const option of poll.options) counts[option.id] = 0;
  for (const member of members) {
    const vote = poll.votes[member.id];
    if (vote && counts[vote] !== undefined) counts[vote] += 1;
  }
  return counts;
}

export function isPollOpen(poll: Poll, now: Date = demoNow): boolean {
  return new Date(poll.closesAt).getTime() > now.getTime();
}

export function watchedEpisodesFor(state: DemoState, memberId: MemberId, titleId: string): string[] {
  return state.episodes[memberId]?.[titleId] ?? [];
}

export function titleProgress(
  state: DemoState,
  memberId: MemberId,
  title: Title,
): { watched: number; total: number; percent: number } {
  const total = title.seasons?.reduce((sum, season) => sum + season.episodes.length, 0) ?? 0;
  const watched = watchedEpisodesFor(state, memberId, title.id).length;
  return { watched, total, percent: total ? Math.round((watched / total) * 100) : 0 };
}

export function nextEpisode(
  state: DemoState,
  memberId: MemberId,
  title: Title,
): { season: number; number: number; name: string } | null {
  if (!title.seasons) return null;
  const seen = new Set(watchedEpisodesFor(state, memberId, title.id));
  for (const season of title.seasons) {
    for (const episode of season.episodes) {
      if (!seen.has(`${season.number}:${episode.number}`)) {
        return { season: season.number, number: episode.number, name: episode.title };
      }
    }
  }
  return null;
}

export function memberStats(state: DemoState, memberId: MemberId) {
  let films = 0;
  let minutes = 0;
  let episodes = 0;
  let rated = 0;
  let ratingSum = 0;

  for (const title of libraryTitles(state)) {
    const record = memberTitleState(state, memberId, title.id);
    if (record.rating > 0) {
      rated += 1;
      ratingSum += record.rating;
    }
    if (title.kind === "movie") {
      if (record.status === "watched") {
        films += 1;
        minutes += title.runtime ?? 0;
      }
    } else {
      const seen = new Set(watchedEpisodesFor(state, memberId, title.id));
      episodes += seen.size;
      for (const season of title.seasons ?? []) {
        for (const episode of season.episodes) {
          if (seen.has(`${season.number}:${episode.number}`)) minutes += episode.runtime;
        }
      }
    }
  }

  return {
    films,
    episodes,
    minutes,
    rated,
    avgRating: rated ? ratingSum / rated : 0,
    watchlist: Object.values(state.members[memberId] ?? {}).filter(
      (record) => record.status === "watchlist",
    ).length,
    reviews: state.reviews.filter((r) => r.memberId === memberId).length,
  };
}

export function groupStats(state: DemoState) {
  const perMember = members.map((member) => ({
    member,
    ...memberStats(state, member.id),
  }));
  return {
    perMember,
    films: perMember.reduce((sum, m) => sum + m.films, 0),
    episodes: perMember.reduce((sum, m) => sum + m.episodes, 0),
    minutes: perMember.reduce((sum, m) => sum + m.minutes, 0),
    reviews: state.reviews.length,
    titles: libraryTitles(state).length,
  };
}

export function genreAffinity(state: DemoState, memberId: MemberId): { genre: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const title of libraryTitles(state)) {
    const record = memberTitleState(state, memberId, title.id);
    if (record.status !== "watched" && record.status !== "watching") continue;
    for (const genre of title.genres) counts.set(genre, (counts.get(genre) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count);
}

export function ratingDistribution(state: DemoState, memberId?: MemberId) {
  const buckets = [1, 2, 3, 4, 5].map((star) => ({ star, count: 0 }));
  if (memberId) {
    for (const record of Object.values(state.members[memberId] ?? {})) {
      const rating = Math.round(record.rating);
      if (rating >= 1 && rating <= 5) buckets[rating - 1].count += 1;
    }
    return buckets;
  }
  for (const title of libraryTitles(state)) {
    const rating = Math.round(groupRatings(state, title.id).avg);
    if (rating >= 1 && rating <= 5) buckets[rating - 1].count += 1;
  }
  return buckets;
}

export function monthlyWatches(state: DemoState, memberId: MemberId) {
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const counts = months.map((month) => ({ month, count: 0 }));
  for (const title of libraryTitles(state)) {
    const record = memberTitleState(state, memberId, title.id);
    if (!record.watchedAt) continue;
    const date = new Date(`${record.watchedAt}T12:00:00+05:30`);
    const label = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
      date.getMonth()
    ];
    const bucket = counts.find((m) => m.month === label);
    if (bucket) bucket.count += 1;
  }
  return counts;
}

export function tasteMatch(state: DemoState, a: MemberId, b: MemberId): number {
  let shared = 0;
  let totalDiff = 0;
  for (const title of libraryTitles(state)) {
    const ra = memberTitleState(state, a, title.id).rating;
    const rb = memberTitleState(state, b, title.id).rating;
    if (ra > 0 && rb > 0) {
      shared += 1;
      totalDiff += Math.abs(ra - rb);
    }
  }
  if (!shared) return 0;
  return Math.round(100 - (totalDiff / shared / 4) * 100);
}

export function continueWatching(state: DemoState, memberId: MemberId) {
  return libraryTitles(state)
    .filter((title) => {
      const record = memberTitleState(state, memberId, title.id);
      return title.kind === "series" && record.status === "watching";
    })
    .map((title) => {
      const upNext = nextEpisode(state, memberId, title);
      const progress = titleProgress(state, memberId, title);
      return { title, upNext, progress };
    });
}

export function groupTopRated(state: DemoState, limit = 5) {
  return libraryTitles(state)
    .map((title) => ({ title, ...groupRatings(state, title.id) }))
    .filter((entry) => entry.count >= 2)
    .sort((a, b) => b.avg - a.avg)
    .slice(0, limit);
}

export function reviewsForTitle(state: DemoState, titleId: string) {
  return state.reviews
    .filter((review) => review.titleId === titleId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function unreadCount(state: DemoState): number {
  return state.notifications.filter((notification) => !notification.read).length;
}

export function titleName(id: string): string {
  return titleById[id]?.title ?? "Untitled";
}
