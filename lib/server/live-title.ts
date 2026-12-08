import type { Title } from "@/lib/types";
import {
  getOmdbRatings,
  getTmdbTitle,
  getTvdbSeries,
  type MetadataKind,
} from "./metadata";

const fallbackArtwork: Title["artwork"] = {
  motif: "horizon",
  bg: "#12111a",
  fg: "#f2ede3",
  accent: "#e45c8a",
  align: "bottom",
};

function compactVotes(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function liveTitleId(tmdbId: number): string {
  return `tmdb-${tmdbId}`;
}

/**
 * Resolves an arbitrary TMDB title into the same model the UI already uses.
 * This is the read path for a title that is not in the shared library yet; the
 * client can then import the returned record into D1 through `/api/titles`.
 */
export async function getLiveTitle(kind: MetadataKind, tmdbId: number): Promise<Title | null> {
  const detail = await getTmdbTitle(tmdbId, kind);

  let omdb = null;
  if (detail.imdbId) {
    try {
      omdb = await getOmdbRatings(detail.imdbId);
    } catch {
      // Ratings are optional; the title still renders.
    }
  }

  let tvdb = null;
  if (kind === "series" && detail.tvdbId) {
    try {
      tvdb = await getTvdbSeries(detail.tvdbId, Number(detail.year) || new Date().getFullYear());
    } catch {
      // TVDB supplies episodes and alternate artwork; TMDB is enough without it.
    }
  }

  return {
    id: liveTitleId(tmdbId),
    kind,
    title: detail.title,
    originalTitle: detail.originalTitle,
    year: Number(detail.year) || new Date().getFullYear(),
    runtime: detail.runtimeMinutes ?? undefined,
    certification: detail.certification ?? "NR",
    genres: detail.genres.length ? detail.genres : ["Drama"],
    language: detail.language || "—",
    country: detail.country || "—",
    director: detail.director ?? undefined,
    creators: detail.creators,
    cast: detail.cast,
    tagline: detail.tagline,
    overview: detail.overview,
    imdb: omdb?.imdbRating ?? 0,
    imdbVotes: omdb?.imdbVotes ?? "",
    tmdb: detail.tmdbRating,
    tmdbVotes: compactVotes(detail.tmdbVotes),
    artwork: fallbackArtwork,
    seasons: kind === "series" ? tvdb?.seasons ?? [] : undefined,
    addedBy: "lucifer",
    addedAt: new Date().toISOString().slice(0, 10),
    posterUrl: detail.posterUrl ?? tvdb?.posterUrl ?? null,
    backdropUrl: detail.backdropUrl ?? tvdb?.backdropUrl ?? null,
    logoUrl: detail.logoUrl,
    tmdbId,
    tvdbId: detail.tvdbId,
    imdbId: detail.imdbId,
    releaseDate: detail.releaseDate,
    popularity: detail.popularity,
    tmdbVoteCount: detail.voteCount,
    originalLanguage: detail.originalLanguage,
    productionCompanies: detail.productionCompanies,
    writers: detail.writers,
    homepage: detail.homepage,
    metadataSource: kind === "series" && tvdb ? "tvdb" : "tmdb",
    metadataUpdatedAt: new Date().toISOString(),
  };
}
