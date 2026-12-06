"use client";

import Link from "next/link";
import { useState } from "react";
import { Bookmark, X } from "lucide-react";
import { titles } from "@/lib/fixtures";
import { memberTitleState } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import { MediaCard } from "@/components/media-card";
import { SakugaTabs } from "@/components/sakuga/controls";
import { EmptyState, PageHeader } from "@/components/ui-kit";

export function WatchlistView() {
  const { state, currentMemberId, toggleWatchlist } = useDemo();
  const toast = useToast();
  const [kind, setKind] = useState("all");

  const allTitles = [...titles, ...Object.values(state.importedTitles ?? {})];
  const queue = allTitles
    .filter((title) => memberTitleState(state, currentMemberId, title.id).status === "watchlist")
    .sort((a, b) => b.year - a.year);
  const filtered = kind === "all" ? queue : queue.filter((title) => title.kind === kind);
  const films = queue.filter((title) => title.kind === "movie").length;
  const seriesCount = queue.length - films;

  function remove(id: string, name: string) {
    toggleWatchlist(id);
    toast(`${name} removed from your watchlist.`);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Watchlist"
        title={
          <>
            The <span className="editorial text-accent">queue.</span>
          </>
        }
        description={`${queue.length} titles waiting for a free evening — ${films} films and ${seriesCount} series. The queue is individual; everyone keeps their own.`}
        actions={
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            Add something new
          </Link>
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <SakugaTabs
          label="Filter watchlist"
          items={[
            { value: "all", label: `All ${queue.length}` },
            { value: "movie", label: `Films ${films}` },
            { value: "series", label: `Series ${seriesCount}` },
          ]}
          selected={kind === "all" ? 0 : kind === "movie" ? 1 : 2}
          onSelect={(_, value) => setKind(value)}
        />
        <p className="text-[10.5px] text-faint">Sorted by release year</p>
      </div>

      <div className="mt-7">
        {filtered.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((title) => (
              <MediaCard
                key={title.id}
                title={title}
                action={
                  <button
                    type="button"
                    onClick={() => remove(title.id, title.title)}
                    aria-label={`Remove ${title.title} from the watchlist`}
                    className="rounded p-0.5 text-faint transition-colors hover:text-danger"
                  >
                    <X className="size-3.5" />
                  </button>
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Bookmark className="size-4" />}
            title={queue.length ? "Nothing in this slice" : "The queue is empty"}
            description={
              queue.length
                ? "Switch back to all titles or add something from the film shelf."
                : "Add a title from any detail page and it will wait here until movie night."
            }
            action={
              <Link href="/discover" className="text-[11.5px] font-medium text-accent">
                Discover something
              </Link>
            }
          />
        )}
      </div>

      {queue.length > 0 && (
        <p className="mt-8 border-t border-line pt-4 text-[10px] text-faint">
          Removing a title here only clears your queue. It stays in the shared library and in
          everyone else&apos;s watchlist.
        </p>
      )}
    </div>
  );
}
