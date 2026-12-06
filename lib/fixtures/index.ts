import type { GeneratedMetadata, Title } from "@/lib/types";
import { members, memberById, currentMemberId } from "./members";
import { movies } from "./movies";
import { series } from "./series";
import metadata from "./metadata.generated.json";

export { members, memberById, currentMemberId };

const generated = metadata as GeneratedMetadata;

/**
 * Overlay the last provider sync onto the hand-written fixture. The fixture
 * still owns the group fields (who added it, when, the editorial motif); every
 * provider-owned field comes from the generated record. Missing provider
 * ratings become 0, which the UI renders as N/A rather than inventing a score.
 */
function enrich(base: Title): Title {
  const record = generated.titles[base.id];
  if (!record) {
    return {
      ...base,
      imdb: 0,
      imdbVotes: "",
      tmdb: 0,
      tmdbVotes: "",
      posterUrl: null,
      backdropUrl: null,
      logoUrl: null,
      metadataSource: "fixture",
    };
  }

  return {
    ...base,
    title: record.title ?? base.title,
    originalTitle: record.originalTitle ?? base.originalTitle,
    year: record.year ?? base.year,
    endYear: record.endYear ?? base.endYear,
    runtime: record.runtime ?? base.runtime,
    certification: record.certification ?? base.certification,
    genres: record.genres?.length ? record.genres : base.genres,
    language: record.language || base.language,
    country: record.country || base.country,
    director: record.director ?? base.director,
    creators: record.creators?.length ? record.creators : base.creators,
    cast: record.cast?.length ? record.cast : base.cast,
    tagline: record.tagline || base.tagline,
    overview: record.overview || base.overview,
    imdb: record.imdb ?? 0,
    imdbVotes: record.imdbVotes ?? "",
    tmdb: record.tmdb ?? 0,
    tmdbVotes: record.tmdbVotes ?? "",
    seasons: record.seasons !== undefined ? record.seasons : base.seasons,
    posterUrl: record.posterUrl ?? null,
    backdropUrl: record.backdropUrl ?? null,
    logoUrl: record.logoUrl ?? null,
    tmdbId: record.tmdbId ?? null,
    tvdbId: record.tvdbId ?? null,
    imdbId: record.imdbId ?? null,
    releaseDate: record.releaseDate ?? null,
    popularity: record.popularity ?? 0,
    tmdbVoteCount: record.tmdbVoteCount ?? 0,
    originalLanguage: record.originalLanguage ?? base.originalLanguage,
    productionCompanies: record.productionCompanies ?? base.productionCompanies,
    writers: record.writers ?? base.writers,
    homepage: record.homepage ?? null,
    metadataSource: record.metadataSource ?? "tmdb",
    metadataUpdatedAt: record.metadataUpdatedAt ?? generated.generatedAt,
  };
}

export const moviesOnly = movies.map(enrich);
export const seriesOnly = series.map(enrich);
export const titles: Title[] = [...moviesOnly, ...seriesOnly];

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
