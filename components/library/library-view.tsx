"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ListFilter, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MediaKind, Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { FilterPanel } from "@/components/library/filter-panel";
import { MediaGrid } from "@/components/media-grid";
import { MediaRow } from "@/components/media-row";
import { SakugaInput, SakugaTabs } from "@/components/sakuga/controls";
import { EmptyState, PageHeader } from "@/components/ui-kit";

type SortKey = "added" | "imdb" | "az" | "year";

const sorts: { value: SortKey; label: string }[] = [
  { value: "added", label: "Recently added" },
  { value: "imdb", label: "Highest IMDb" },
  { value: "az", label: "A–Z" },
  { value: "year", label: "Newest release" },
];

export function LibraryView({ kind }: { kind: MediaKind }) {
  const { state } = useDemo();
  const base = useMemo(() => {
    return Object.values(state.importedTitles).filter((title) => title.kind === kind);
  }, [kind, state.importedTitles]);
  const genres = useMemo(
    () => Array.from(new Set(base.flatMap((title) => title.genres))).sort(),
    [base],
  );
  const [query, setQuery] = useState("");
  const [view, setView] = useState("grid");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [minImdb, setMinImdb] = useState(0);
  const [sort, setSort] = useState<SortKey>("added");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const result = base.filter((title) => {
      if (term) {
        const haystack = [
          title.title,
          title.director ?? "",
          ...(title.creators ?? []),
          ...title.cast,
          ...title.genres,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      if (title.imdb < minImdb) return false;
      if (selectedGenres.length && !selectedGenres.some((genre) => title.genres.includes(genre))) {
        return false;
      }
      return true;
    });
    return result.sort((a: Title, b: Title) => {
      if (sort === "imdb") return b.imdb - a.imdb;
      if (sort === "az") return a.title.localeCompare(b.title);
      if (sort === "year") return b.year - a.year;
      return +new Date(b.addedAt) - +new Date(a.addedAt);
    });
  }, [base, query, minImdb, selectedGenres, sort]);

  const hasFilters = Boolean(query || selectedGenres.length || minImdb > 0);
  const total = base.length;

  function toggleGenre(genre: string) {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((entry) => entry !== genre) : [...prev, genre],
    );
  }

  function reset() {
    setQuery("");
    setSelectedGenres([]);
    setMinImdb(0);
    setSort("added");
  }

  return (
    <div>
      <PageHeader
        eyebrow={kind === "movie" ? "Film library" : "Series library"}
        title={
          kind === "movie" ? (
            <>
              Every frame on <span className="editorial text-accent">the shelf.</span>
            </>
          ) : (
            <>
              The long-form <span className="editorial text-accent">shelf.</span>
            </>
          )
        }
        description={
          kind === "movie"
            ? `${total} films, one shared canon. Ratings come from IMDb and TMDB; the last number is yours and the group's.`
            : `${total} series with season and episode tracking. Mark episodes individually — the shelf keeps the count for you.`
        }
        actions={
          <Link
            href="/watchlist"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            Watchlist
          </Link>
        }
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:max-w-[280px]">
          <SakugaInput
            value={query}
            onValueChange={setQuery}
            label={`Search ${kind === "movie" ? "films" : "series"}`}
            placeholder={kind === "movie" ? "Search films, directors, cast…" : "Search series, creators, cast…"}
            type="search"
            className="sk-input"
          />
        </div>
        <div className="flex items-center gap-2 sm:ml-auto">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            className={cn(
              "grid size-9 place-items-center rounded-lg border text-muted transition-colors hover:text-ink lg:hidden",
              filtersOpen ? "border-accent/40 text-accent" : "border-line-strong",
            )}
            aria-label="Toggle filters"
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal className="size-4" />
          </button>
          <SakugaTabs
            label="Library view"
            items={[
              { value: "grid", label: "Posters" },
              { value: "list", label: "List" },
            ]}
            selected={view === "grid" ? 0 : 1}
            onSelect={(_, value) => setView(value)}
          />
        </div>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-[208px_minmax(0,1fr)]">
        <aside className={cn(filtersOpen ? "block" : "hidden lg:block")}>
          <div className="mb-4 flex items-center gap-2 border-b border-line pb-3">
            <ListFilter className="size-3.5 text-faint" />
            <span className="text-[11px] font-medium">Filters</span>
            {hasFilters && <span className="size-1.5 rounded-full bg-accent" />}
          </div>
          <FilterPanel
            genres={genres}
            selectedGenres={selectedGenres}
            onToggleGenre={toggleGenre}
            minImdb={minImdb}
            onMinImdb={setMinImdb}
            onReset={reset}
          />
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3">
            <p className="text-[10.5px] text-faint">
              <span className="text-muted">{filtered.length}</span> of {base.length} titles
              {selectedGenres.length > 0 && <span> · {selectedGenres.join(", ")}</span>}
            </p>
            <label className="flex items-center gap-2 text-[10px] text-faint">
              <span className="hidden sm:inline">Sort</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="rounded-lg border border-line-strong bg-panel px-2 py-1.5 text-[10.5px] text-muted"
              >
                {sorts.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {base.length === 0 ? (
            <EmptyState
              icon={<SlidersHorizontal className="size-4" />}
              title={kind === "movie" ? "No movies added yet" : "No series added yet"}
              description={
                kind === "movie"
                  ? "Search TMDB and add the first film. It becomes visible to every member of the group."
                  : "Search TMDB and add the first series. Episodes and progress are tracked per member."
              }
              action={
                <Link href="/discover" className="text-[11.5px] font-medium text-accent">
                  {kind === "movie" ? "Add your first movie" : "Add your first series"}
                </Link>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<SlidersHorizontal className="size-4" />}
              title="Nothing matches those filters"
              description="Loosen the rating floor or clear a genre and the shelf will fill again."
              action={
                <button type="button" onClick={reset} className="text-[11.5px] font-medium text-accent">
                  Reset filters
                </button>
              }
            />
          ) : view === "grid" ? (
            <MediaGrid items={filtered} />
          ) : (
            <div className="space-y-2">
              {filtered.map((title) => (
                <MediaRow key={title.id} title={title} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
