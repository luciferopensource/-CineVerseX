"use client";

import Image from "next/image";
import { useState } from "react";
import { CalendarDays, Clock, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import { SakugaCheckbox, SakugaTabs } from "@/components/sakuga/controls";
import { Meter } from "@/components/ui-kit";

export function EpisodeTracker({ title }: { title: Title }) {
  const { state, currentMemberId, importTitle, toggleEpisode, setSeasonWatched } = useDemo();
  const toast = useToast();
  const [selected, setSelected] = useState(0);
  const seasons = title.seasons ?? [];
  const season = seasons[Math.min(selected, seasons.length - 1)];
  const seen = new Set(state.episodes[currentMemberId]?.[title.id] ?? []);

  if (!seasons.length || !season) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong bg-panel/50 p-6 text-[11.5px] text-faint">
        Episode data for this series has not been imported yet. The TMDB sync will fill this in.
      </div>
    );
  }

  const watchedInSeason = season.episodes.filter((episode) =>
    seen.has(`${season.number}:${episode.number}`),
  ).length;
  const allWatched = watchedInSeason === season.episodes.length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-start gap-3">
          {season.posterUrl ? (
            <div className="relative hidden h-[76px] w-[51px] shrink-0 overflow-hidden rounded-md border border-line-strong sm:block">
              <Image
                src={season.posterUrl}
                alt={`Season ${season.number} artwork`}
                fill
                sizes="51px"
                className="object-cover"
              />
            </div>
          ) : null}
          <div>
            <p className="eyebrow">Season tracking</p>
            <h3 className="mt-1.5 text-[17px] font-medium tracking-[-0.02em]">
              Season {season.number} <span className="text-faint">· {season.year}</span>
            </h3>
            {title.tmdbId ? (
              <a
                href={`https://www.themoviedb.org/tv/${title.tmdbId}/season/${season.number}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-[9px] text-faint hover:text-accent"
              >
                Season details on TMDB <ExternalLink className="size-2.5" />
              </a>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="tabular text-[10.5px] text-faint">
            {watchedInSeason} / {season.episodes.length} watched
          </span>
          <button
            type="button"
            onClick={() => {
              importTitle(title);
              setSeasonWatched(title.id, season.number, !allWatched);
              toast(
                allWatched
                  ? `Season ${season.number} unmarked.`
                  : `Season ${season.number} marked as watched.`,
              );
            }}
            className="text-[10.5px] font-medium text-accent underline-offset-4 hover:underline"
          >
            {allWatched ? "Unmark season" : "Mark season watched"}
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <Meter value={watchedInSeason} max={season.episodes.length} />
        <span className="tabular shrink-0 text-[9px] text-faint">
          {Math.round((watchedInSeason / season.episodes.length) * 100)}%
        </span>
      </div>

      <div className="mt-5">
        <SakugaTabs
          label="Seasons"
          items={seasons.map((entry) => ({ value: String(entry.number), label: `S${entry.number}` }))}
          selected={selected}
          onSelect={(index) => setSelected(index)}
        />
      </div>

      <div className="mt-2">
        {season.episodes.map((episode) => {
          const key = `${season.number}:${episode.number}`;
          return (
            <div
              key={key}
              className="flex items-center gap-3 border-b border-line py-3 last:border-b-0"
            >
              <span className="tabular w-6 shrink-0 text-[10px] text-faint">
                {String(episode.number).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium">
                  {title.tmdbId ? (
                    <a
                      href={`https://www.themoviedb.org/tv/${title.tmdbId}/season/${season.number}/episode/${episode.number}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-accent"
                    >
                      {episode.title}
                      <ExternalLink className="ml-1 inline size-2.5 align-[-1px]" />
                    </a>
                  ) : (
                    episode.title
                  )}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[9.5px] text-faint">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-2.5" />
                    {episode.runtime} min
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-2.5" />
                    {formatDate(episode.airDate)}
                  </span>
                </p>
              </div>
              <SakugaCheckbox
                checked={seen.has(key)}
                onChange={() => {
                  importTitle(title);
                  toggleEpisode(title.id, season.number, episode.number);
                }}
                className="sk-check--sm shrink-0"
              >
                Watched
              </SakugaCheckbox>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[9.5px] leading-relaxed text-faint">
        Episode progress is individual. Your ticks only change your own count, not Arpan&apos;s or Kingsuk&apos;s.
      </p>
    </div>
  );
}
