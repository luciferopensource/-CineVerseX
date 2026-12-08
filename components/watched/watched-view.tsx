"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Download, Star } from "lucide-react";
import type { Title } from "@/lib/types";
import { formatMonth, hoursLabel, plural } from "@/lib/format";
import { memberStats, memberTitleState, watchedEpisodesFor } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { MediaRow } from "@/components/media-row";
import { SakugaTabs } from "@/components/sakuga/controls";
import { EmptyState, PageHeader, StatCard } from "@/components/ui-kit";

export function WatchedView() {
  const { state, currentMemberId } = useDemo();
  const [kind, setKind] = useState("all");
  const titles = Object.values(state.importedTitles);
  const stats = memberStats(state, currentMemberId);

  const items = titles
    .map((title) => ({ title, record: memberTitleState(state, currentMemberId, title.id) }))
    .filter(
      (entry) =>
        entry.record.status === "watched" &&
        (kind === "all" || entry.title.kind === kind),
    )
    .sort((a, b) => {
      const dateA = a.record.watchedAt ?? "0000-00-00";
      const dateB = b.record.watchedAt ?? "0000-00-00";
      return dateB.localeCompare(dateA);
    });

  const grouped = new Map<
    string,
    { title: Title; watchedAt?: string; rating: number; episodes: number }[]
  >();
  for (const entry of items) {
    const label = entry.record.watchedAt ? formatMonth(entry.record.watchedAt) : "Earlier";
    const list = grouped.get(label) ?? [];
    list.push({
      title: entry.title,
      watchedAt: entry.record.watchedAt,
      rating: entry.record.rating,
      episodes:
        entry.title.kind === "series"
          ? watchedEpisodesFor(state, currentMemberId, entry.title.id).length
          : 0,
    });
    grouped.set(label, list);
  }
  const groups = [...grouped.entries()];

  const totalWatched = titles.filter(
    (title) => memberTitleState(state, currentMemberId, title.id).status === "watched",
  ).length;
  const filmsWatched = titles.filter(
    (title) =>
      title.kind === "movie" &&
      memberTitleState(state, currentMemberId, title.id).status === "watched",
  ).length;

  return (
    <div>
      <PageHeader
        eyebrow="Watched"
        title={
          <>
            Everything you have <span className="editorial text-accent">finished.</span>
          </>
        }
        description="Films, series and the episodes that got you there. Unchecking something moves it off this shelf; it never leaves the shared library."
        actions={
          <Link
            href="/settings?tab=data"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            <Download className="size-3.5" />
            Export library
          </Link>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Titles finished" value={totalWatched} icon={<CircleCheck className="size-4" />} />
        <StatCard label="Films" value={filmsWatched} hint={`${totalWatched - filmsWatched} series`} />
        <StatCard label="Episodes" value={stats.episodes} />
        <StatCard
          label="Average rating"
          value={stats.avgRating ? stats.avgRating.toFixed(1) : "—"}
          suffix="/ 5"
          icon={<Star className="size-4" />}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <SakugaTabs
          label="Filter watched titles"
          items={[
            { value: "all", label: "All" },
            { value: "movie", label: "Films" },
            { value: "series", label: "Series" },
          ]}
          selected={kind === "all" ? 0 : kind === "movie" ? 1 : 2}
          onSelect={(_, value) => setKind(value)}
        />
        <p className="text-[10.5px] text-faint">{plural(items.length, "title")} in this view</p>
      </div>

      {groups.length ? (
        <div className="mt-7 space-y-9">
          {groups.map(([label, entries]) => (
            <section key={label}>
              <div className="mb-3 flex items-center gap-3">
                <h2 className="text-[12px] font-medium tracking-[-0.01em]">{label}</h2>
                <span className="h-px flex-1 bg-line" />
                <span className="text-[9.5px] text-faint">{entries.length}</span>
              </div>
              <div className="space-y-2">
                {entries.map((entry) => (
                  <MediaRow
                    key={entry.title.id}
                    title={entry.title}
                    right={
                      entry.title.kind === "series" ? (
                        <span className="hidden shrink-0 text-[9.5px] text-faint sm:inline">
                          {entry.episodes} eps
                        </span>
                      ) : undefined
                    }
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-7">
          <EmptyState
            icon={<CircleCheck className="size-4" />}
            title="Nothing finished yet"
            description="Mark a film or series as watched and it lands here, with the date and your rating."
            action={
              <Link href="/movies" className="text-[11.5px] font-medium text-accent">
                Open the film shelf
              </Link>
            }
          />
        </div>
      )}

      <p className="mt-9 border-t border-line pt-4 text-[10px] text-faint">
        {hoursLabel(stats.minutes)} hours of finished films and episodes, from your library.
      </p>
    </div>
  );
}
