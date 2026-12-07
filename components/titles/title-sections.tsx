import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Clapperboard, Film, Play, Tv } from "lucide-react";
import { compactNumber, formatDate, languageLabel, plural } from "@/lib/format";
import { memberById, titles } from "@/lib/fixtures";
import type { ProviderCredits } from "@/lib/server/providers";
import type { TitleExperience } from "@/lib/server/title-experience";
import { CastCrewPanel } from "./cast-crew";
import type { Title } from "@/lib/types";
import { MediaGrid } from "@/components/media-grid";
import { MotifMark, PosterArt } from "@/components/poster-art";
import {
  GenreChips,
  SectionHeader,
} from "@/components/ui-kit";
import { TitleScoreboard } from "./title-scoreboard";
import { imdbTitleUrl, tmdbTitleUrl, tvdbTitleUrl } from "./title-scoreboard";

export function BackLink({ kind }: { kind: "movie" | "series" }) {
  return (
    <Link
      href={kind === "movie" ? "/movies" : "/series"}
      className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-faint transition-colors hover:text-ink"
    >
      <ArrowLeft className="size-3.5" />
      Back to {kind === "movie" ? "films" : "series"}
    </Link>
  );
}

export function TitleHero({
  title,
  group,
  experience,
}: {
  title: Title;
  group: { avg: number; count: number };
  experience?: TitleExperience;
}) {
  const meta =
    title.kind === "movie"
      ? `${title.year} · ${title.certification || "NR"} · ${title.runtime ?? "—"} min`
      : `${title.year}${title.endYear ? `–${title.endYear}` : "–present"} · ${title.certification || "NR"} · ${plural(title.seasons?.length ?? 0, "season")}`;

  return (
    <section className="relative overflow-hidden rounded-[24px] border border-line bg-panel">
      <div className="absolute inset-0" aria-hidden="true">
        {title.backdropUrl ? (
          <Image
            src={title.backdropUrl}
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover opacity-55"
          />
        ) : (
          <MotifMark artwork={title.artwork} className="scale-110 opacity-50" />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, var(--panel) 18%, rgba(16,15,23,0.92) 46%, rgba(16,15,23,0.32) 100%)",
          }}
        />
      </div>

      <div className="relative flex flex-col gap-6 p-5 md:flex-row md:gap-8 md:p-7 lg:p-9">
        <div className="mx-auto w-[154px] shrink-0 md:mx-0 md:w-[196px] lg:w-[216px]">
          <div className="aspect-[2/3] overflow-hidden rounded-xl border border-line-strong shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            <PosterArt title={title} />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">
              {title.kind === "movie" ? <Film className="size-3" /> : <Tv className="size-3" />}
              {title.kind === "movie" ? "Film" : "TV series"}
            </span>
            <span className="text-[10.5px] text-faint">{meta}</span>
            {title.releaseDate ? (
              <span className="text-[10.5px] text-faint/80">{formatDate(title.releaseDate)}</span>
            ) : null}
          </div>

          {title.originalTitle ? (
            <p className="mt-2 text-[10.5px] text-faint">
              Original title: <span className="text-muted">{title.originalTitle}</span>
            </p>
          ) : null}

          <h1 className="display mt-3 max-w-[720px] text-[42px] leading-[0.9] text-balance md:text-[58px] lg:text-[66px]">
            {title.logoUrl ? (
              <>
                <span className="sr-only">{title.title}</span>
                <span className="relative block h-[62px] w-[min(320px,82%)] md:h-[88px]">
                  <Image
                    src={title.logoUrl}
                    alt=""
                    fill
                    sizes="320px"
                    unoptimized
                    className="object-contain object-left drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)]"
                  />
                </span>
              </>
            ) : (
              title.title
            )}
          </h1>

          <p className="editorial mt-2 max-w-xl text-[16px] leading-snug text-muted md:text-[18px]">
            “{title.tagline}”
          </p>

          <div className="mt-5">
            <TitleScoreboard title={title} group={group} metascore={experience?.omdb?.metascore ?? null} />
          </div>

          <div className="mt-4">
            <GenreChips genres={title.genres} />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-faint">
            <span className="inline-flex items-center gap-1.5">
              <Clapperboard className="size-3.5" />
              {title.kind === "movie"
                ? `Directed by ${title.director}`
                : `Created by ${title.creators?.join(", ")}`}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Added {formatDate(title.addedAt)} by {memberById[title.addedBy].name}
            </span>
          </div>
        </div>

        {experience && (experience.videos.length || experience.gallery?.images.length) ? (
          <aside className="hidden w-[210px] shrink-0 flex-col gap-2.5 lg:flex">
            <p className="eyebrow">Trailer &amp; stills</p>
            {experience.videos[0]?.site.toLowerCase() === "youtube" ? (
              <a
                href={`https://www.youtube.com/watch?v=${experience.videos[0].key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-video overflow-hidden rounded-lg border border-line bg-panel-2"
              >
                <Image
                  src={`https://i.ytimg.com/vi/${experience.videos[0].key}/hqdefault.jpg`}
                  alt=""
                  fill
                  sizes="210px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-black/25" />
                <span className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/55 text-white">
                  <Play className="ml-0.5 size-4 fill-current" />
                </span>
                <span className="absolute inset-x-2 bottom-2 line-clamp-2 text-[9px] font-medium leading-snug text-white">
                  {experience.videos[0].name}
                </span>
              </a>
            ) : null}
            {experience.gallery?.images.length ? (
              <div className="grid grid-cols-3 gap-1.5">
                {experience.gallery.images.slice(0, 3).map((image) => (
                  <a
                    key={image.id}
                    href={image.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative aspect-[2/3] overflow-hidden rounded border border-line bg-panel-2"
                    aria-label={`Open ${image.type} image`}
                  >
                    <Image src={image.url} alt="" fill sizes="70px" className="object-cover" />
                  </a>
                ))}
              </div>
            ) : null}
            <p className="text-[9px] leading-relaxed text-faint">
              {experience.videos.length} videos · {experience.gallery?.images.length ?? 0} gallery images
            </p>
          </aside>
        ) : null}
      </div>
    </section>
  );
}

export function CastAndCrew({
  title,
  credits,
}: {
  title: Title;
  credits?: ProviderCredits | null;
}) {
  return <CastCrewPanel title={title} credits={credits ?? null} />;
}

export function TitleDetails({ title, experience }: { title: Title; experience?: TitleExperience }) {
  const episodeCount = title.seasons?.reduce((sum, season) => sum + season.episodes.length, 0) ?? 0;
  const tmdb = experience?.tmdb;
  const rows: [string, string][] = [
    ["Original title", title.originalTitle ?? title.title],
    ["Release", title.releaseDate ? formatDate(title.releaseDate) : `${title.year}`],
    ["Certification", title.certification || "NR"],
    ["Original language", languageLabel(title.originalLanguage || title.language)],
    ["Spoken languages", tmdb?.spokenLanguages.join(", ") || "N/A"],
    ["Country", title.country],
    ["Production countries", tmdb?.productionCountries.join(", ") || "N/A"],
    ["Production companies", title.productionCompanies?.join(", ") || "N/A"],
    ["Status", tmdb?.status ?? "N/A"],
    ["Type", title.kind === "movie" ? "Movie" : "TV series"],
    title.kind === "movie" ? ["Runtime", `${title.runtime ?? "—"} min`] : ["Episodes", `${episodeCount}`],
    title.kind === "movie"
      ? ["Director", title.director ?? "N/A"]
      : ["Created by", title.creators?.join(", ") || "N/A"],
    ["Writers", title.writers?.join(", ") || "N/A"],
    ...(title.kind === "series"
      ? ([
          ["First air date", tmdb?.firstAirDate ? formatDate(tmdb.firstAirDate) : "N/A"],
          ["Last air date", tmdb?.lastAirDate ? formatDate(tmdb.lastAirDate) : "N/A"],
          ["Networks", tmdb?.networks.join(", ") || "N/A"],
        ] as [string, string][])
      : []),
    ["IMDb votes", title.imdbVotes ? compactNumber(title.imdbVotes) : "N/A"],
    ["TMDB votes", compactNumber(title.tmdbVoteCount ?? title.tmdbVotes)],
    ["TMDB popularity", title.popularity ? title.popularity.toFixed(1) : "N/A"],
    ["TMDB id", title.tmdbId ? `#${title.tmdbId}` : "N/A"],
    ["TVDB id", title.tvdbId ? `#${title.tvdbId}` : "N/A"],
    ["IMDb id", title.imdbId ?? "N/A"],
    ["Added by", memberById[title.addedBy].name],
    ["Added on", formatDate(title.addedAt)],
  ];

  return (
    <dl className="divide-y divide-line rounded-xl border border-line bg-panel">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
          <dt className="text-[10px] uppercase tracking-[0.12em] text-faint">{label}</dt>
          <dd className="text-right text-[11.5px] text-muted">{value}</dd>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3">
        {title.imdbId ? (
          <a
            href={`https://www.imdb.com/title/${title.imdbId}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[9.5px] text-faint hover:text-accent"
          >
            IMDb {title.imdbId}
          </a>
        ) : null}
        {title.tmdbId ? (
          <a
            href={`https://www.themoviedb.org/${title.kind === "movie" ? "movie" : "tv"}/${title.tmdbId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[9.5px] text-faint hover:text-accent"
          >
            TMDB #{title.tmdbId}
          </a>
        ) : null}
        {title.tvdbId ? (
          <a
            href={`https://thetvdb.com/dereferrer/series/${title.tvdbId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[9.5px] text-faint hover:text-accent"
          >
            TVDB #{title.tvdbId}
          </a>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3">
        {[
          ["IMDb", imdbTitleUrl(title.imdbId)],
          ["TMDB", tmdbTitleUrl(title)],
          ["TheTVDB", tvdbTitleUrl(title.tvdbId)],
          ["Official site", title.homepage],
        ].map(([label, href]) =>
          href ? (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[9.5px] font-medium text-faint transition-colors hover:text-accent"
            >
              {label}
              <span aria-hidden="true">↗</span>
            </a>
          ) : null,
        )}
      </div>
      <div className="px-4 py-2.5">
        <p className="text-[9.5px] leading-relaxed text-faint">
          Metadata, artwork and ratings are synced from TMDB, TVDB and OMDb. Group scores come
          from this browser&apos;s demo state.
        </p>
      </div>
    </dl>
  );
}

export function SimilarTitles({ title }: { title: Title }) {
  const similar = titles
    .filter(
      (entry) =>
        entry.id !== title.id &&
        entry.kind === title.kind &&
        entry.genres.some((genre) => title.genres.includes(genre)),
    )
    .slice(0, 4);

  if (!similar.length) return null;

  return (
    <section className="mt-10">
      <SectionHeader
        title="More like this"
        description="Shared genres, different arguments."
        href={title.kind === "movie" ? "/movies" : "/series"}
        linkLabel="Open the shelf"
      />
      <MediaGrid items={similar} density={4} newTab />
    </section>
  );
}
