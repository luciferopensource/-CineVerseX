/**
 * Server-only metadata client.
 *
 * Credentials are read here and nowhere else. Nothing in this module may be
 * imported from a Client Component: the window guard below turns that mistake
 * into a build/runtime error instead of leaking a key into the bundle.
 *
 * Providers:
 * - TMDB v3 API key or v4 read token
 * - TVDB v4 API key (exchanged for a short-lived JWT)
 * - OMDb API key (IMDb ratings)
 */

import type { Season } from "@/lib/types";

if (typeof window !== "undefined") {
  throw new Error("lib/server/metadata.ts must only be imported from server code.");
}

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
const TVDB_BASE_URL = "https://api4.thetvdb.com/v4";
const OMDB_BASE_URL = "https://www.omdbapi.com";

const REQUEST_TIMEOUT_MS = 12_000;
const SEARCH_TTL_MS = 5 * 60 * 1000;
const DETAIL_TTL_MS = 30 * 60 * 1000;
const OMDB_TTL_MS = 6 * 60 * 60 * 1000;
const TVDB_TOKEN_TTL_MS = 20 * 24 * 60 * 60 * 1000;

export type MetadataKind = "movie" | "series";

export interface MetadataConfig {
  tmdb: {
    baseUrl: string;
    imageBase: string;
    apiKey: string | null;
    token: string | null;
  };
  tvdb: {
    baseUrl: string;
    apiKey: string | null;
  };
  omdb: {
    baseUrl: string;
    apiKey: string | null;
  };
}

export interface TmdbSearchResult {
  provider: "tmdb";
  tmdbId: number;
  kind: MetadataKind;
  title: string;
  originalTitle: string;
  year: string | null;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  tmdbRating: number;
  tmdbVotes: number;
}

export interface TmdbTitleDetail extends TmdbSearchResult {
  runtimeMinutes: number | null;
  genres: string[];
  certification: string | null;
  director: string | null;
  creators: string[];
  cast: string[];
  language: string;
  country: string;
  imdbId: string | null;
  tvdbId: number | null;
  logoUrl: string | null;
  status: string | null;
  tagline: string;
  numberOfSeasons: number | null;
  numberOfEpisodes: number | null;
}

export interface OmdbRatings {
  provider: "omdb";
  imdbId: string;
  imdbRating: number | null;
  imdbVotes: string | null;
  metascore: number | null;
  ratings: { source: string; value: string }[];
}

export interface TvdbSearchResult {
  provider: "tvdb";
  tvdbId: number;
  title: string;
  year: string | null;
  overview: string;
  imageUrl: string | null;
}

export class MetadataError extends Error {
  readonly provider: "tmdb" | "tvdb" | "omdb";
  readonly status: number;

  constructor(provider: "tmdb" | "tvdb" | "omdb", message: string, status = 502) {
    super(message);
    this.name = "MetadataError";
    this.provider = provider;
    this.status = status;
  }
}

export function readMetadataConfig(): MetadataConfig {
  return {
    tmdb: {
      baseUrl: TMDB_BASE_URL,
      imageBase: TMDB_IMAGE_BASE,
      apiKey: process.env.TMDB_API_KEY ?? null,
      token: process.env.TMDB_ACCESS_TOKEN ?? null,
    },
    tvdb: {
      baseUrl: TVDB_BASE_URL,
      apiKey: process.env.TVDB_API_KEY ?? null,
    },
    omdb: {
      baseUrl: OMDB_BASE_URL,
      apiKey: process.env.OMDB_API_KEY ?? null,
    },
  };
}

export function metadataConfigured(): { tmdb: boolean; tvdb: boolean; omdb: boolean } {
  const config = readMetadataConfig();
  return {
    tmdb: Boolean(config.tmdb.apiKey || config.tmdb.token),
    tvdb: Boolean(config.tvdb.apiKey),
    omdb: Boolean(config.omdb.apiKey),
  };
}

export const requiredServerEnv = ["TMDB_API_KEY", "TVDB_API_KEY", "OMDB_API_KEY"] as const;

/* ------------------------------------------------------------------ */
/* Fetch helpers                                                       */
/* ------------------------------------------------------------------ */

const responseCache = new Map<string, { expiresAt: number; value: unknown }>();

function plainHeaders(headers: HeadersInit | undefined): Record<string, string> {
  if (!headers) return {};
  if (headers instanceof Headers) return Object.fromEntries(headers.entries());
  if (Array.isArray(headers)) return Object.fromEntries(headers);
  return headers;
}

async function cachedJson<T>(
  provider: "tmdb" | "tvdb" | "omdb",
  url: string,
  init: RequestInit | undefined,
  ttlMs: number,
  attempt = 1,
): Promise<T> {
  const key = `${provider}:${url}`;
  const cached = responseCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value as T;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { accept: "application/json", ...plainHeaders(init?.headers) },
    });
  } catch {
    throw new MetadataError(provider, `${provider} request failed.`);
  }

  if (response.status === 429 && attempt < 3) {
    await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
    return cachedJson<T>(provider, url, init, ttlMs, attempt + 1);
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const body = (await response.json()) as { status_message?: string };
      if (body.status_message) detail = body.status_message;
    } catch {
      // The provider did not return JSON; keep the status-only message.
    }
    throw new MetadataError(provider, detail, response.status === 404 ? 404 : 502);
  }

  const value = (await response.json()) as T;
  responseCache.set(key, { expiresAt: Date.now() + ttlMs, value });
  return value;
}

function tmdbImage(path: string | null | undefined, size: "w500" | "w1280" | "original"): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

/* ------------------------------------------------------------------ */
/* TMDB                                                                */
/* ------------------------------------------------------------------ */

interface TmdbSearchResponse {
  results?: Array<{
    id: number;
    title?: string;
    name?: string;
    original_title?: string;
    original_name?: string;
    release_date?: string;
    first_air_date?: string;
    overview?: string;
    poster_path?: string | null;
    backdrop_path?: string | null;
    vote_average?: number;
    vote_count?: number;
  }>;
  status_message?: string;
}

interface TmdbDetailResponse {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  runtime?: number | null;
  episode_run_time?: number[];
  genres?: { name: string }[];
  created_by?: { name: string }[];
  credits?: {
    cast?: { name: string }[];
    crew?: { job?: string; name: string }[];
  };
  external_ids?: { imdb_id?: string | null; tvdb_id?: number | string | null };
  imdb_id?: string | null;
  release_dates?: {
    results?: { iso_3166_1: string; release_dates?: { certification?: string }[] }[];
  };
  content_ratings?: {
    results?: { iso_3166_1: string; rating?: string }[];
  };
  number_of_seasons?: number;
  number_of_episodes?: number;
  status?: string;
  tagline?: string;
  spoken_languages?: { english_name?: string; name?: string }[];
  production_countries?: { name?: string }[];
  origin_country?: string[];
}

interface TmdbImagesResponse {
  logos?: { file_path?: string | null; iso_639_1?: string | null; vote_average?: number }[];
}

function pickLogoPath(images: TmdbImagesResponse): string | null {
  const logos = (images.logos ?? []).filter((logo) => logo.file_path);
  const english = logos.filter((logo) => logo.iso_639_1 === "en");
  const pool = english.length ? english : logos;
  return pool.sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0))[0]?.file_path ?? null;
}

function tmdbUrl(path: string, params: Record<string, string>): { url: string; headers?: HeadersInit } {
  const config = readMetadataConfig();
  if (!config.tmdb.apiKey && !config.tmdb.token) {
    throw new MetadataError("tmdb", "TMDB is not configured.", 503);
  }

  const url = new URL(`${config.tmdb.baseUrl}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  if (config.tmdb.apiKey) {
    url.searchParams.set("api_key", config.tmdb.apiKey);
    return { url: url.toString() };
  }

  return {
    url: url.toString(),
    headers: { authorization: `Bearer ${config.tmdb.token}` },
  };
}

function tmdbYear(date: string | undefined): string | null {
  return date && date.length >= 4 ? date.slice(0, 4) : null;
}

function certificationFrom(
  values: { iso_3166_1: string; certification?: string; rating?: string }[] | undefined,
): string | null {
  if (!values?.length) return null;
  for (const country of ["GB", "US"]) {
    const match = values.find((entry) => entry.iso_3166_1 === country);
    const value = match?.certification ?? match?.rating;
    if (value) return value;
  }
  return null;
}

export async function searchTmdb(
  query: string,
  kind: MetadataKind = "movie",
  limit = 12,
): Promise<TmdbSearchResult[]> {
  const { url, headers } = tmdbUrl(kind === "movie" ? "/search/movie" : "/search/tv", {
    query,
    include_adult: "false",
    language: "en-GB",
    page: "1",
  });

  const data = await cachedJson<TmdbSearchResponse>("tmdb", url, { headers }, SEARCH_TTL_MS);
  return (data.results ?? []).slice(0, limit).map((item) => ({
    provider: "tmdb" as const,
    tmdbId: item.id,
    kind,
    title: item.title ?? item.name ?? "Untitled",
    originalTitle: item.original_title ?? item.original_name ?? item.title ?? item.name ?? "Untitled",
    year: tmdbYear(item.release_date ?? item.first_air_date),
    overview: item.overview ?? "",
    posterUrl: tmdbImage(item.poster_path, "w500"),
    backdropUrl: tmdbImage(item.backdrop_path, "w1280"),
    tmdbRating: item.vote_average ?? 0,
    tmdbVotes: item.vote_count ?? 0,
  }));
}

export async function getTmdbTitle(tmdbId: number, kind: MetadataKind): Promise<TmdbTitleDetail> {
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    throw new MetadataError("tmdb", "Invalid TMDB id.", 400);
  }

  const { url, headers } = tmdbUrl(kind === "movie" ? `/movie/${tmdbId}` : `/tv/${tmdbId}`, {
    append_to_response: "credits,external_ids,release_dates,content_ratings",
    language: "en-GB",
  });

  const data = await cachedJson<TmdbDetailResponse>("tmdb", url, { headers }, DETAIL_TTL_MS);
  const imageRequest = tmdbUrl(
    kind === "movie" ? `/movie/${tmdbId}/images` : `/tv/${tmdbId}/images`,
    { include_image_language: "en,null" },
  );
  const images = await cachedJson<TmdbImagesResponse>(
    "tmdb",
    imageRequest.url,
    { headers: imageRequest.headers },
    DETAIL_TTL_MS,
  );
  const certificationValues =
    kind === "movie"
      ? data.release_dates?.results?.flatMap((entry) =>
          (entry.release_dates ?? []).map((release) => ({
            iso_3166_1: entry.iso_3166_1,
            certification: release.certification,
          })),
        )
      : data.content_ratings?.results?.map((entry) => ({
          iso_3166_1: entry.iso_3166_1,
          rating: entry.rating,
        }));

  const director =
    kind === "movie"
      ? (data.credits?.crew?.find((person) => person.job === "Director")?.name ?? null)
      : null;

  return {
    provider: "tmdb",
    tmdbId: data.id,
    kind,
    title: data.title ?? data.name ?? "Untitled",
    originalTitle: data.original_title ?? data.original_name ?? data.title ?? data.name ?? "Untitled",
    year: tmdbYear(data.release_date ?? data.first_air_date),
    overview: data.overview ?? "",
    posterUrl: tmdbImage(data.poster_path, "w500"),
    backdropUrl: tmdbImage(data.backdrop_path, "w1280"),
    tmdbRating: data.vote_average ?? 0,
    tmdbVotes: data.vote_count ?? 0,
    runtimeMinutes: data.runtime ?? data.episode_run_time?.[0] ?? null,
    genres: data.genres?.map((genre) => genre.name) ?? [],
    certification: certificationFrom(certificationValues),
    director,
    creators: data.created_by?.map((person) => person.name) ?? [],
    cast: data.credits?.cast?.slice(0, 10).map((person) => person.name) ?? [],
    language:
      data.spoken_languages?.[0]?.english_name ??
      data.spoken_languages?.[0]?.name ??
      "",
    country:
      (data.production_countries ?? []).map((country) => country.name).filter(Boolean).join(", ") ||
      (data.origin_country ?? []).join(", "),
    imdbId: data.external_ids?.imdb_id ?? data.imdb_id ?? null,
    tvdbId: data.external_ids?.tvdb_id ? Number(data.external_ids.tvdb_id) : null,
    logoUrl: tmdbImage(pickLogoPath(images), "w500"),
    status: data.status ?? null,
    tagline: data.tagline ?? "",
    numberOfSeasons: data.number_of_seasons ?? null,
    numberOfEpisodes: data.number_of_episodes ?? null,
  };
}

/* ------------------------------------------------------------------ */
/* OMDb                                                                */
/* ------------------------------------------------------------------ */

interface OmdbResponse {
  Response?: string;
  Error?: string;
  imdbID?: string;
  imdbRating?: string;
  imdbVotes?: string;
  Metascore?: string;
  Ratings?: { Source: string; Value: string }[];
}

export async function getOmdbRatings(imdbId: string): Promise<OmdbRatings | null> {
  if (!/^tt\d{5,10}$/.test(imdbId)) return null;

  const config = readMetadataConfig();
  if (!config.omdb.apiKey) {
    throw new MetadataError("omdb", "OMDb is not configured.", 503);
  }

  const url = new URL(config.omdb.baseUrl);
  url.searchParams.set("apikey", config.omdb.apiKey);
  url.searchParams.set("i", imdbId);
  url.searchParams.set("plot", "short");

  const data = await cachedJson<OmdbResponse>("omdb", url.toString(), undefined, OMDB_TTL_MS);
  if (data.Response === "False") return null;

  const imdbRating = Number(data.imdbRating);
  const metascore = Number(data.Metascore);

  return {
    provider: "omdb",
    imdbId: data.imdbID ?? imdbId,
    imdbRating: Number.isFinite(imdbRating) ? imdbRating : null,
    imdbVotes: data.imdbVotes ?? null,
    metascore: Number.isFinite(metascore) ? metascore : null,
    ratings: data.Ratings?.map((rating) => ({ source: rating.Source, value: rating.Value })) ?? [],
  };
}

/* ------------------------------------------------------------------ */
/* TVDB                                                                */
/* ------------------------------------------------------------------ */

interface TvdbLoginResponse {
  status?: string;
  data?: { token?: string };
}

interface TvdbSearchResponse {
  status?: string;
  data?: Array<{
    tvdb_id?: string | number;
    name?: string;
    year?: string;
    overview?: string;
    image_url?: string;
    primary_type?: string;
  }>;
}

let tvdbToken: { value: string; expiresAt: number } | null = null;

async function getTvdbToken(): Promise<string> {
  if (tvdbToken && tvdbToken.expiresAt > Date.now()) return tvdbToken.value;

  const config = readMetadataConfig();
  if (!config.tvdb.apiKey) {
    throw new MetadataError("tvdb", "TVDB is not configured.", 503);
  }

  let response: Response;
  try {
    response = await fetch(`${config.tvdb.baseUrl}/login`, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ apikey: config.tvdb.apiKey }),
    });
  } catch {
    throw new MetadataError("tvdb", "TVDB login failed.");
  }

  if (!response.ok) {
    throw new MetadataError("tvdb", "TVDB rejected the API key.");
  }

  const data = (await response.json()) as TvdbLoginResponse;
  const token = data.data?.token;
  if (!token) throw new MetadataError("tvdb", "TVDB returned no token.");

  tvdbToken = { value: token, expiresAt: Date.now() + TVDB_TOKEN_TTL_MS };
  return token;
}

async function tvdbGet<T>(path: string, ttlMs: number): Promise<T> {
  const token = await getTvdbToken();
  const config = readMetadataConfig();
  return cachedJson<T>(
    "tvdb",
    `${config.tvdb.baseUrl}${path}`,
    { headers: { authorization: `Bearer ${token}` } },
    ttlMs,
  );
}

export async function searchTvdb(query: string, limit = 12): Promise<TvdbSearchResult[]> {
  const data = await tvdbGet<TvdbSearchResponse>(
    `/search?query=${encodeURIComponent(query)}&type=series`,
    SEARCH_TTL_MS,
  );

  return (data.data ?? [])
    .slice(0, limit)
    .map((item) => ({
      provider: "tvdb" as const,
      tvdbId: Number(item.tvdb_id),
      title: item.name ?? "Untitled",
      year: item.year ?? null,
      overview: item.overview ?? "",
      imageUrl: item.image_url ?? null,
    }))
    .filter((item) => Number.isInteger(item.tvdbId) && item.tvdbId > 0);
}

interface TvdbExtendedResponse {
  data?: {
    name?: string;
    year?: string;
    overview?: string;
    averageRuntime?: number;
    artworks?: { type?: number; image?: string; score?: number; language?: string }[];
    seasons?: {
      number?: number;
      image?: string | null;
      type?: { name?: string; type?: string };
    }[];
  };
}

interface TvdbEpisodesResponse {
  data?: {
    episodes?: {
      name?: string;
      aired?: string;
      runtime?: number;
      number?: number;
      seasonNumber?: number;
    }[];
  };
  links?: { next?: string | null };
}

export interface TvdbSeriesDetail {
  provider: "tvdb";
  tvdbId: number;
  title: string;
  year: number | null;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  averageRuntime: number | null;
  seasons: Season[];
}

export async function getTvdbSeries(
  tvdbId: number,
  fallbackYear = new Date().getFullYear(),
): Promise<TvdbSeriesDetail> {
  if (!Number.isInteger(tvdbId) || tvdbId <= 0) {
    throw new MetadataError("tvdb", "Invalid TVDB id.", 400);
  }

  const extended = await tvdbGet<TvdbExtendedResponse>(
    `/series/${tvdbId}/extended`,
    DETAIL_TTL_MS,
  );
  const series = extended.data ?? {};
  const artworks = series.artworks ?? [];
  const posterUrl =
    artworks
      .filter((art) => art.type === 2 && art.image)
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]?.image ?? null;
  const backdropUrl =
    artworks
      .filter((art) => art.type === 3 && art.image)
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]?.image ?? null;

  const seasonPosters = new Map(
    (series.seasons ?? [])
      .filter((season) => Number(season.number) > 0 && season.image)
      .filter((season) => season.type?.type === "official" || season.type?.name === "Aired Order")
      .map((season) => [Number(season.number), season.image as string]),
  );

  const seasons = new Map<number, Season>();
  for (let page = 0; page < 6; page += 1) {
    const body = await tvdbGet<TvdbEpisodesResponse>(
      `/series/${tvdbId}/episodes/default?page=${page}`,
      DETAIL_TTL_MS,
    );
    for (const row of body.data?.episodes ?? []) {
      const seasonNumber = Number(row.seasonNumber ?? 0);
      const episodeNumber = Number(row.number ?? 0);
      if (seasonNumber <= 0 || episodeNumber <= 0) continue;

      const airDate = row.aired || `${fallbackYear}-01-01`;
      const season = seasons.get(seasonNumber) ?? {
        number: seasonNumber,
        year: Number(airDate.slice(0, 4)) || fallbackYear,
        posterUrl: seasonPosters.get(seasonNumber) ?? null,
        episodes: [],
      };
      season.episodes.push({
        number: episodeNumber,
        title: row.name || `Episode ${episodeNumber}`,
        runtime: Number(row.runtime ?? 0) || 0,
        airDate,
      });
      seasons.set(seasonNumber, season);
    }
    if (!body.links?.next) break;
  }

  return {
    provider: "tvdb",
    tvdbId,
    title: series.name ?? "Untitled",
    year: series.year ? Number(series.year) || null : null,
    overview: series.overview ?? "",
    posterUrl,
    backdropUrl,
    averageRuntime: series.averageRuntime ?? null,
    seasons: [...seasons.values()]
      .sort((a, b) => a.number - b.number)
      .map((season) => ({
        ...season,
        episodes: season.episodes.sort((a, b) => a.number - b.number),
      })),
  };
}
