import type { Member, Title } from "@/lib/types";

/**
 * Runtime catalogue bridge.
 *
 * The production catalogue comes from D1 through <DemoProvider>. These mutable
 * arrays exist only so existing client components can keep their imports while
 * the provider hydrates and refreshes the server snapshot. No title, member or
 * review is seeded here.
 */

export const members: Member[] = [];
export let currentMemberId = "";

const fallbackMember: Member = {
  id: "",
  name: "Member",
  handle: "member",
  role: "member",
  joinedAt: new Date(0).toISOString(),
  bio: "",
  avatar: {
    motif: "halo",
    bg: "#201421",
    fg: "#f4e7ef",
    accent: "#ff5fa8",
    align: "center",
  },
  favouriteGenres: [],
};

const memberMap: Record<string, Member> = {};

export const memberById = new Proxy(memberMap, {
  get(target, property) {
    if (typeof property === "string") return target[property] ?? fallbackMember;
    return Reflect.get(target, property);
  },
}) as Record<string, Member>;

export const titles: Title[] = [];
export const moviesOnly: Title[] = [];
export const seriesOnly: Title[] = [];
export const titleById: Record<string, Title> = {};
export let allGenres: string[] = [];

export function syncRuntimeCatalog(input: {
  members: Member[];
  titles: Title[];
  currentMemberId: string;
}) {
  members.splice(0, members.length, ...input.members);
  for (const key of Object.keys(memberMap)) delete memberMap[key];
  for (const member of input.members) memberMap[member.id] = member;
  currentMemberId = input.currentMemberId;

  titles.splice(0, titles.length, ...input.titles);
  moviesOnly.splice(
    0,
    moviesOnly.length,
    ...input.titles.filter((title) => title.kind === "movie"),
  );
  seriesOnly.splice(
    0,
    seriesOnly.length,
    ...input.titles.filter((title) => title.kind === "series"),
  );
  for (const key of Object.keys(titleById)) delete titleById[key];
  for (const title of input.titles) titleById[title.id] = title;
  allGenres = Array.from(new Set(input.titles.flatMap((title) => title.genres))).sort();
}

export function findTitle(id: string): Title | undefined {
  return titleById[id];
}

export function titlesByIds(ids: string[]): Title[] {
  return ids.map((id) => titleById[id]).filter((title): title is Title => Boolean(title));
}

export function totalEpisodes(title: Title): number {
  return title.seasons?.reduce((sum, season) => sum + season.episodes.length, 0) ?? 0;
}

export function episodeKey(season: number, episode: number): string {
  return `${season}:${episode}`;
}

export function totalRuntime(title: Title): number {
  if (title.kind === "movie") return title.runtime ?? 0;
  return (
    title.seasons?.reduce(
      (sum, season) =>
        sum + season.episodes.reduce((inner, episode) => inner + episode.runtime, 0),
      0,
    ) ?? 0
  );
}
