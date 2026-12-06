/**
 * Refreshes the fixture catalogue from TMDB, TVDB and OMDb.
 *
 * Run with: node --env-file=.env.local scripts/sync-metadata.mjs
 *
 * The output contains public artwork URLs and provider metadata only. Keys
 * stay in .env.local and are never written to the generated file.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUTPUT = path.join(ROOT, "lib", "fixtures", "metadata.generated.json");

const TMDB = "https://api.themoviedb.org/3";
const TMDB_IMAGE = "https://image.tmdb.org/t/p";
const TVDB = "https://api4.thetvdb.com/v4";
const OMDB = "https://www.omdbapi.com";

const seeds = [
  { id: "dune-part-two", kind: "movie", title: "Dune: Part Two", year: 2024, tmdbId: 693134 },
  { id: "oppenheimer", kind: "movie", title: "Oppenheimer", year: 2023, tmdbId: 872585 },
  {
    id: "everything-everywhere",
    kind: "movie",
    title: "Everything Everywhere All at Once",
    year: 2022,
    tmdbId: 545611,
  },
  { id: "parasite", kind: "movie", title: "Parasite", year: 2019, tmdbId: 496243 },
  { id: "past-lives", kind: "movie", title: "Past Lives", year: 2023, tmdbId: 666277 },
  {
    id: "portrait-of-a-lady-on-fire",
    kind: "movie",
    title: "Portrait of a Lady on Fire",
    year: 2019,
    tmdbId: 531428,
  },
  { id: "whiplash", kind: "movie", title: "Whiplash", year: 2014, tmdbId: 244786 },
  { id: "blade-runner-2049", kind: "movie", title: "Blade Runner 2049", year: 2017, tmdbId: 335984 },
  { id: "spirited-away", kind: "movie", title: "Spirited Away", year: 2001, tmdbId: 129 },
  { id: "drive-my-car", kind: "movie", title: "Drive My Car", year: 2021, tmdbId: 758866 },
  { id: "aftersun", kind: "movie", title: "Aftersun", year: 2022, tmdbId: 965150 },
  { id: "roma", kind: "movie", title: "Roma", year: 2018, tmdbId: 426426 },
  { id: "severance", kind: "series", title: "Severance", year: 2022, tmdbId: 95396 },
  { id: "the-bear", kind: "series", title: "The Bear", year: 2022, tmdbId: 136315 },
  { id: "shogun", kind: "series", title: "Shōgun", year: 2024, tmdbId: 126308 },
  { id: "arcane", kind: "series", title: "Arcane", year: 2021, tmdbId: 94605 },
  { id: "dark", kind: "series", title: "Dark", year: 2017, tmdbId: 70523 },
  { id: "fleabag", kind: "series", title: "Fleabag", year: 2016, tmdbId: 67070 },
  { id: "chernobyl", kind: "series", title: "Chernobyl", year: 2019, tmdbId: 87108 },
  {
    id: "blue-eye-samurai",
    kind: "series",
    title: "Blue Eye Samurai",
    year: 2023,
    tmdbId: 225180,
  },
];

const tmdbKey = process.env.TMDB_API_KEY;
const tvdbKey = process.env.TVDB_API_KEY;
const omdbKey = process.env.OMDB_API_KEY;

if (!tmdbKey || !tvdbKey || !omdbKey) {
  throw new Error("TMDB_API_KEY, TVDB_API_KEY and OMDB_API_KEY must be set (use --env-file=.env.local).");
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url, options = {}, attempt = 1) {
  const response = await fetch(url, {
    ...options,
    headers: { accept: "application/json", ...(options.headers ?? {}) },
    signal: AbortSignal.timeout(20_000),
  });

  if (response.status === 429 && attempt <= 3) {
    await sleep(1200 * attempt);
    return getJson(url, options, attempt + 1);
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${response.status} ${text.slice(0, 180)}`);
  }

  return response.json();
}

function tmdbUrl(path, params) {
  const url = new URL(`${TMDB}${path}`);
  url.searchParams.set("api_key", tmdbKey);
  for (const [key, value] of Object.entries(params ?? {})) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

function image(pathname, size = "w500") {
  return pathname ? `${TMDB_IMAGE}/${size}${pathname}` : null;
}

function yearOf(date) {
  return date && date.length >= 4 ? Number(date.slice(0, 4)) : undefined;
}

function compactVotes(value) {
  if (!Number.isFinite(value) || value <= 0) return "";
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function certificationFromMovie(details) {
  const results = details.release_dates?.results ?? [];
  for (const country of ["US", "GB"]) {
    const entry = results.find((row) => row.iso_3166_1 === country);
    const value = entry?.release_dates?.find((row) => row.certification)?.certification;
    if (value) return value;
  }
  return null;
}

function certificationFromSeries(details) {
  const results = details.content_ratings?.results ?? [];
  for (const country of ["US", "GB"]) {
    const value = results.find((row) => row.iso_3166_1 === country)?.rating;
    if (value) return value;
  }
  return null;
}

function pickLogo(images) {
  const logos = images.logos ?? [];
  const english = logos.filter((logo) => logo.iso_639_1 === "en");
  const pool = english.length ? english : logos;
  return pool.sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0))[0]?.file_path ?? null;
}

let tvdbToken = null;

async function getTvdbToken() {
  if (tvdbToken) return tvdbToken;
  const response = await fetch(`${TVDB}/login`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ apikey: tvdbKey }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`TVDB login failed: ${response.status}`);
  const body = await response.json();
  tvdbToken = body.data?.token;
  if (!tvdbToken) throw new Error("TVDB login returned no token");
  return tvdbToken;
}

async function tvdbGet(path) {
  const token = await getTvdbToken();
  return getJson(`${TVDB}${path}`, { headers: { authorization: `Bearer ${token}` } });
}

function normalise(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .toLowerCase();
}

async function resolveTvdbId(details, seed) {
  if (details.external_ids?.tvdb_id) return Number(details.external_ids.tvdb_id);
  const search = await tvdbGet(`/search?query=${encodeURIComponent(seed.title)}&type=series`);
  const candidates = (search.data ?? []).filter((row) => Number.isInteger(Number(row.tvdb_id)));
  const exact = candidates.find(
    (row) => normalise(row.name) === normalise(seed.title) && String(row.year ?? "") === String(seed.year),
  );
  return Number((exact ?? candidates[0])?.tvdb_id ?? 0) || null;
}

async function tvdbEpisodes(tvdbId, seriesYear) {
  const seasons = new Map();
  let page = 0;

  for (let guard = 0; guard < 6; guard += 1) {
    const body = await tvdbGet(`/series/${tvdbId}/episodes/default?page=${page}`);
    const rows = body.data?.episodes ?? [];

    for (const row of rows) {
      const seasonNumber = Number(row.seasonNumber ?? 0);
      const episodeNumber = Number(row.number ?? 0);
      if (seasonNumber <= 0 || episodeNumber <= 0) continue;

      const airDate = row.aired || `${seriesYear}-01-01`;
      const episode = {
        number: episodeNumber,
        title: row.name || `Episode ${episodeNumber}`,
        runtime: Number(row.runtime ?? 0) || 0,
        airDate,
      };

      if (!seasons.has(seasonNumber)) {
        seasons.set(seasonNumber, {
          number: seasonNumber,
          year: yearOf(airDate) ?? seriesYear,
          posterUrl: null,
          episodes: [],
        });
      }
      seasons.get(seasonNumber).episodes.push(episode);
    }

    const next = body.links?.next;
    if (!next) break;
    page += 1;
  }

  return [...seasons.values()]
    .sort((a, b) => a.number - b.number)
    .map((season) => ({
      ...season,
      year: season.episodes.length ? yearOf(season.episodes[0].airDate) ?? season.year : season.year,
      episodes: season.episodes.sort((a, b) => a.number - b.number),
    }));
}

async function tvdbSeries(tvdbId, seriesYear) {
  const [extended, episodes] = await Promise.all([
    tvdbGet(`/series/${tvdbId}/extended`),
    tvdbEpisodes(tvdbId, seriesYear),
  ]);

  const series = extended.data ?? {};
  const artworks = series.artworks ?? [];
  const poster = artworks
    .filter((row) => row.type === 2 && row.image)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]?.image;
  const backdrop = artworks
    .filter((row) => row.type === 3 && row.image)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]?.image;

  const seasonPosters = new Map(
    (series.seasons ?? [])
      .filter((row) => row.image && Number(row.number) > 0)
      .filter((row) => row.type?.type === "official" || row.type?.name === "Aired Order")
      .map((row) => [Number(row.number), row.image]),
  );

  return {
    poster,
    backdrop,
    averageRuntime: series.averageRuntime ?? null,
    episodes: episodes.map((season) => ({
      ...season,
      posterUrl: seasonPosters.get(season.number) ?? null,
    })),
  };
}

async function buildTitle(seed) {
  const details = await getJson(
    tmdbUrl(`/${seed.kind === "movie" ? "movie" : "tv"}/${seed.tmdbId}`, {
      language: "en-GB",
      append_to_response: "credits,external_ids,release_dates,content_ratings",
    }),
  );

  const images = await getJson(
    tmdbUrl(`/${seed.kind === "movie" ? "movie" : "tv"}/${seed.tmdbId}/images`, {
      include_image_language: "en,null",
    }),
  );

  const imdbId = details.external_ids?.imdb_id ?? details.imdb_id ?? null;
  let omdb = null;
  if (imdbId) {
    try {
      omdb = await getJson(
        `${OMDB}/?apikey=${omdbKey}&i=${encodeURIComponent(imdbId)}&plot=short`,
      );
    } catch (error) {
      console.warn(`  OMDb miss for ${seed.id}: ${error.message}`);
    }
  }

  let tvdb = null;
  let tvdbId = null;
  if (seed.kind === "series") {
    try {
      tvdbId = await resolveTvdbId(details, seed);
      if (tvdbId) tvdb = await tvdbSeries(tvdbId, seed.year);
    } catch (error) {
      console.warn(`  TVDB miss for ${seed.id}: ${error.message}`);
    }
  }

  const releaseDate = details.release_date ?? details.first_air_date;
  const year = yearOf(releaseDate) ?? seed.year;
  const logoPath = pickLogo(images);
  const imdbRating = Number(omdb?.imdbRating);
  const tmdbRating = Number(details.vote_average);

  return {
    tmdbId: seed.tmdbId,
    tvdbId,
    imdbId,
    title: details.title ?? details.name ?? seed.title,
    originalTitle: details.original_title ?? details.original_name ?? seed.title,
    year,
    endYear:
      seed.kind === "series" && details.last_air_date && details.in_production === false
        ? yearOf(details.last_air_date)
        : undefined,
    runtime:
      seed.kind === "movie"
        ? details.runtime ?? null
        : details.episode_run_time?.[0] ?? tvdb?.averageRuntime ?? null,
    certification:
      seed.kind === "movie" ? certificationFromMovie(details) : certificationFromSeries(details),
    genres: (details.genres ?? []).map((genre) => genre.name),
    language:
      details.spoken_languages?.[0]?.english_name ??
      details.spoken_languages?.[0]?.name ??
      details.original_language ??
      "",
    country:
      (details.production_countries ?? []).map((country) => country.name).join(", ") ||
      (details.origin_country ?? []).join(", "),
    director:
      seed.kind === "movie"
        ? details.credits?.crew?.find((person) => person.job === "Director")?.name ?? null
        : null,
    creators:
      seed.kind === "series" ? (details.created_by ?? []).map((person) => person.name) : [],
    cast: (details.credits?.cast ?? []).slice(0, 10).map((person) => person.name),
    tagline: details.tagline || "",
    overview: details.overview || "",
    imdb: Number.isFinite(imdbRating) ? imdbRating : null,
    imdbVotes: omdb?.imdbVotes ?? null,
    tmdb: Number.isFinite(tmdbRating) ? tmdbRating : null,
    tmdbVotes: compactVotes(Number(details.vote_count)),
    tmdbVoteCount: Number(details.vote_count ?? 0),
    releaseDate: releaseDate ?? null,
    popularity: Number(details.popularity ?? 0),
    originalLanguage: details.original_language ?? "",
    productionCompanies: (details.production_companies ?? [])
      .map((company) => company.name)
      .filter(Boolean),
    writers: Array.from(
      new Set(
        (details.credits?.crew ?? [])
          .filter((person) => ["Writer", "Screenplay", "Story", "Teleplay"].includes(person.job ?? ""))
          .map((person) => person.name)
          .filter(Boolean),
      ),
    ),
    homepage: details.homepage ?? null,
    posterUrl: image(details.poster_path, "w500") ?? tvdb?.poster ?? null,
    backdropUrl: image(details.backdrop_path, "w1280") ?? tvdb?.backdrop ?? null,
    logoUrl: image(logoPath, "w500"),
    seasons: seed.kind === "series" ? tvdb?.episodes ?? [] : undefined,
    metadataSource: seed.kind === "series" && tvdb ? "tvdb" : "tmdb",
    metadataUpdatedAt: new Date().toISOString(),
  };
}

const output = {
  generatedAt: new Date().toISOString(),
  providers: ["tmdb", "tvdb", "omdb"],
  titles: {},
};

for (const seed of seeds) {
  try {
    const record = await buildTitle(seed);
    output.titles[seed.id] = record;
    console.log(
      `${seed.id}: ${record.title} (${record.year}) · TMDB ${record.tmdb ?? "N/A"} · IMDb ${record.imdb ?? "N/A"} · ${
        record.seasons?.length ?? 0
      } seasons · ${record.posterUrl ? "poster" : "no poster"}`,
    );
  } catch (error) {
    console.error(`${seed.id}: FAILED — ${error.message}`);
  }
  await sleep(140);
}

await mkdir(path.dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, `${JSON.stringify(output, null, 2)}\n`, "utf8");
console.log(`\nWrote ${Object.keys(output.titles).length}/${seeds.length} titles to ${OUTPUT}`);
