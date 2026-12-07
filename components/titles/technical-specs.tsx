"use client";

import { Gauge, Info } from "lucide-react";
import type { Title } from "@/lib/types";
import type { OmdbRatings, TmdbTitleDetail } from "@/lib/server/metadata";
import { formatDate, languageLabel } from "@/lib/format";

export function TechnicalSpecs({
  title,
  tmdb,
  omdb,
}: {
  title: Title;
  tmdb: TmdbTitleDetail | null;
  omdb: OmdbRatings | null;
}) {
  const rows: [string, string][] = [
    ["Runtime", omdb?.runtime ?? (title.runtime ? `${title.runtime} min` : "N/A")],
    ["Colour", "Not supplied by the configured providers"],
    ["Aspect ratio", "Not supplied by the configured providers"],
    ["Sound mix", "Not supplied by the configured providers"],
    ["Production format", "Not supplied by the configured providers"],
    ["Resolution", "Not supplied by the configured providers"],
    ["Camera", "Not supplied by the configured providers"],
    ["Release date", tmdb?.releaseDate ? formatDate(tmdb.releaseDate) : title.releaseDate ? formatDate(title.releaseDate) : `${title.year}`],
    ["Certification", title.certification || "N/A"],
    ["Original language", languageLabel(title.originalLanguage || title.language)],
    ["Country", title.country || "N/A"],
    ["Status", tmdb?.status ?? "N/A"],
    ["Type", title.kind === "movie" ? "Movie" : "TV series"],
  ];

  if (title.kind === "series") {
    rows.push(
      ["Seasons", `${tmdb?.numberOfSeasons ?? title.seasons?.length ?? 0}`],
      ["Episodes", `${tmdb?.numberOfEpisodes ?? title.seasons?.reduce((sum, season) => sum + season.episodes.length, 0) ?? 0}`],
      ["Networks", tmdb?.networks.join(", ") || "N/A"],
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-panel p-4">
        <div className="flex items-center gap-2">
          <Gauge className="size-3.5 text-accent" />
          <p className="eyebrow">Technical specifications</p>
        </div>
        <dl className="mt-3 divide-y divide-line">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-4 py-2 first:pt-0 last:pb-0">
              <dt className="text-[10px] uppercase tracking-[0.1em] text-faint">{label}</dt>
              <dd className="max-w-[62%] text-right text-[10.5px] leading-relaxed text-muted">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="flex items-start gap-2 text-[9.5px] leading-relaxed text-faint">
        <Info className="mt-0.5 size-3 shrink-0" />
        TMDB, TVDB and OMDb do not return a complete technical specification sheet for every title.
        Rows without a legitimate provider value are labelled as unavailable rather than guessed.
      </p>
    </div>
  );
}
