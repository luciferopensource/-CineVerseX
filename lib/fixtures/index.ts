import type { Title } from "@/lib/types";
import { members, memberById, currentMemberId } from "./members";
import { movies } from "./movies";
import { series } from "./series";

export { members, memberById, currentMemberId };

export const moviesOnly = movies;
export const seriesOnly = series;
export const titles: Title[] = [...movies, ...series];

export const titleById = Object.fromEntries(titles.map((t) => [t.id, t])) as Record<
  string,
  Title
>;

export function findTitle(id: string): Title | undefined {
  return titleById[id];
}

export function titlesByIds(ids: string[]): Title[] {
  return ids.map((id) => titleById[id]).filter((t): t is Title => Boolean(t));
}

export const allGenres = Array.from(new Set(titles.flatMap((t) => t.genres))).sort();

export function totalEpisodes(title: Title): number {
  return title.seasons?.reduce((sum, s) => sum + s.episodes.length, 0) ?? 0;
}

export function episodeKey(season: number, episode: number): string {
  return `${season}:${episode}`;
}

export function totalRuntime(title: Title): number {
  if (title.kind === "movie") return title.runtime ?? 0;
  return title.seasons?.reduce(
    (sum, s) => sum + s.episodes.reduce((inner, e) => inner + e.runtime, 0),
    0,
  ) ?? 0;
}

export const inviteCodes = [
  { code: "CINE-2026-LUCIFER", note: "Owner master invite", uses: 1, maxUses: 5, active: true },
  { code: "CINE-2026-ARPAN", note: "Issued to Arpan", uses: 1, maxUses: 1, active: false },
  { code: "CINE-2026-KINGSUK", note: "Issued to Kingsuk", uses: 1, maxUses: 1, active: false },
  { code: "CINE-2026-FRIEND", note: "Open friend invite", uses: 0, maxUses: 1, active: true },
];
