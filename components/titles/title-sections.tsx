import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Clapperboard, Film, Tv } from "lucide-react";
import { formatDate, plural } from "@/lib/format";
import { memberById, titles } from "@/lib/fixtures";
import type { Title } from "@/lib/types";
import { MediaGrid } from "@/components/media-grid";
import { MotifMark, PosterArt } from "@/components/poster-art";
import {
  GenreChips,
  MemberAvatar,
  RatingTriplet,
  SectionHeader,
} from "@/components/ui-kit";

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
}: {
  title: Title;
  group: { avg: number; count: number };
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
          </div>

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

          <div className="mt-5 max-w-[430px]">
            <RatingTriplet
              variant="full"
              imdb={title.imdb}
              tmdb={title.tmdb}
              cvx={group.avg}
              count={group.count}
            />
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
      </div>
    </section>
  );
}

export function CastAndCrew({ title }: { title: Title }) {
  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-panel p-4">
          <p className="eyebrow">{title.kind === "movie" ? "Director" : "Created by"}</p>
          <p className="mt-2 text-[13px] font-medium">
            {title.kind === "movie" ? title.director : title.creators?.join(", ")}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-panel p-4">
          <p className="eyebrow">Original language</p>
          <p className="mt-2 text-[13px] font-medium">{title.language}</p>
        </div>
      </div>

      <div>
        <p className="eyebrow mb-3">Cast</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {title.cast.map((person, index) => (
            <div
              key={person}
              className="flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2.5"
            >
              <span className="tabular w-5 text-[10px] text-faint">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span
                className="grid size-7 shrink-0 place-items-center rounded-full text-[9px] font-semibold"
                style={{
                  backgroundColor: title.artwork.bg,
                  color: title.artwork.fg,
                  boxShadow: `inset 0 0 0 1px ${title.artwork.accent}55`,
                }}
              >
                {person
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <span className="truncate text-[11.5px]">{person}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-panel p-4">
        <p className="eyebrow mb-3">Added to the library</p>
        <div className="flex items-center gap-2.5">
          <MemberAvatar member={memberById[title.addedBy]} size="sm" />
          <div>
            <p className="text-[11.5px] font-medium">{memberById[title.addedBy].name}</p>
            <p className="text-[9.5px] text-faint">{formatDate(title.addedAt)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TitleDetails({ title }: { title: Title }) {
  const episodeCount = title.seasons?.reduce((sum, season) => sum + season.episodes.length, 0) ?? 0;
  const rows: [string, string][] = [
    ["Original title", title.originalTitle ?? title.title],
    ["Release", title.endYear ? `${title.year}–${title.endYear}` : `${title.year}`],
    ["Certification", title.certification || "NR"],
    ["Language", title.language],
    ["Country", title.country],
    title.kind === "movie" ? ["Runtime", `${title.runtime ?? "—"} min`] : ["Episodes", `${episodeCount}`],
    ["IMDb votes", title.imdbVotes || "N/A"],
    ["TMDB votes", title.tmdbVotes || "N/A"],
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
      <MediaGrid items={similar} density={4} />
    </section>
  );
}
