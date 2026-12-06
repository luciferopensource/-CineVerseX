"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Compass, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { allGenres, titles } from "@/lib/fixtures";
import { genreAffinity, memberTitleState } from "@/lib/selectors";
import type { MediaKind } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { FilterPanel } from "@/components/library/filter-panel";
import { MediaGrid } from "@/components/media-grid";
import { LiveSearchPanel } from "@/components/discover/live-search";
import { SakugaInput, SakugaRadio } from "@/components/sakuga/controls";
import { EmptyState, PageHeader, SectionHeader } from "@/components/ui-kit";

export function DiscoverView() {
  const { state, currentMemberId } = useDemo();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<MediaKind | "all">("all");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [minImdb, setMinImdb] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q") ?? "";
    if (initial) {
      // The query string is the only thing we need from the URL; reading it after
      // mount keeps this page a normal static route.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery(initial);
    }
    const onSearch = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setQuery(detail ?? "");
    };
    window.addEventListener("cineverse:search", onSearch);
    return () => window.removeEventListener("cineverse:search", onSearch);
  }, []);

  const affinity = genreAffinity(state, currentMemberId).slice(0, 2).map((entry) => entry.genre);
  const knownTmdbIds = useMemo(
    () =>
      [...titles, ...Object.values(state.importedTitles ?? {})]
        .map((title) => title.tmdbId)
        .filter((id): id is number => typeof id === "number"),
    [state.importedTitles],
  );

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return titles.filter((title) => {
      if (kind !== "all" && title.kind !== kind) return false;
      if (title.imdb < minImdb) return false;
      if (selectedGenres.length && !selectedGenres.some((genre) => title.genres.includes(genre))) {
        return false;
      }
      if (!term) return true;
      const haystack = [
        title.title,
        title.overview,
        title.director ?? "",
        ...(title.creators ?? []),
        ...title.cast,
        ...title.genres,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [query, kind, minImdb, selectedGenres]);

  const active = Boolean(query.trim() || selectedGenres.length || minImdb > 0 || kind !== "all");
  const trending = titles.filter((title) => title.trending).slice(0, 4);
  const picked = titles
    .filter(
      (title) =>
        title.genres.some((genre) => affinity.includes(genre)) &&
        memberTitleState(state, currentMemberId, title.id).status === "none",
    )
    .slice(0, 4);

  function toggleGenre(genre: string) {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((entry) => entry !== genre) : [...prev, genre],
    );
  }

  function reset() {
    setQuery("");
    setSelectedGenres([]);
    setMinImdb(0);
    setKind("all");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Discover"
        title={
          <>
            Find the next <span className="editorial text-accent">obsession.</span>
          </>
        }
        description="Search the shared catalogue by title, director, cast or mood. Add it to the watchlist and let the group weigh in."
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:max-w-[420px]">
          <SakugaInput
            value={query}
            onValueChange={setQuery}
            label="Search the catalogue"
            placeholder="Try “Villeneuve”, “animation”, “Aftersun”…"
            type="search"
            className="sk-input"
          />
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          className={cn(
            "inline-flex items-center gap-2 self-start rounded-lg border px-3 py-2 text-[11px] font-medium transition-colors sm:ml-auto lg:hidden",
            filtersOpen ? "border-accent/40 text-accent" : "border-line-strong text-muted",
          )}
          aria-expanded={filtersOpen}
        >
          <SlidersHorizontal className="size-3.5" />
          Filters
        </button>
        {active && (
          <button
            type="button"
            onClick={reset}
            className="text-[10.5px] text-faint transition-colors hover:text-ink sm:ml-auto"
          >
            Reset filters
          </button>
        )}
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-[208px_minmax(0,1fr)]">
        <aside className={cn("space-y-6", filtersOpen ? "block" : "hidden lg:block")}>
          <div>
            <p className="eyebrow mb-3.5">Type</p>
            <SakugaRadio
              label="Media type"
              value={kind}
              onChange={(value) => setKind(value as MediaKind | "all")}
              options={[
                { value: "all", label: "Everything" },
                { value: "movie", label: "Films" },
                { value: "series", label: "TV series" },
              ]}
            />
          </div>
          <div className="border-t border-line pt-5">
            <FilterPanel
              genres={allGenres}
              selectedGenres={selectedGenres}
              onToggleGenre={toggleGenre}
              minImdb={minImdb}
              onMinImdb={setMinImdb}
              onReset={reset}
            />
          </div>
        </aside>

        <div className="min-w-0">
          {active ? (
            <>
              {results.length ? (
                <>
                  <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                    <p className="text-[10.5px] text-faint">
                      <span className="text-muted">{results.length}</span> matches
                      {kind !== "all" && <span> · {kind === "movie" ? "films" : "series"}</span>}
                      {selectedGenres.length > 0 && <span> · {selectedGenres.join(", ")}</span>}
                    </p>
                    <span className="text-[10px] text-faint">IMDb ≥ {minImdb.toFixed(1)}</span>
                  </div>
                  <MediaGrid items={results} />
                </>
              ) : query.trim().length < 2 ? (
                <EmptyState
                  icon={<Search className="size-4" />}
                  title="No matches in this universe"
                  description="Try a shorter search, a different genre, or lower the rating floor."
                  action={
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        reset();
                      }}
                      className="text-[11.5px] font-medium text-accent"
                    >
                      Clear everything
                    </button>
                  }
                />
              ) : null}

              <LiveSearchPanel query={query} kind={kind} excludeTmdbIds={knownTmdbIds} />
            </>
          ) : (
            <div className="space-y-10">
              <section>
                <SectionHeader
                  title="Trending this week"
                  description="What the group is circling right now."
                  href="/movies"
                  linkLabel="Open library"
                />
                {trending.length ? (
                  <MediaGrid items={trending} />
                ) : (
                  <p className="text-[11px] text-faint">Nothing is trending yet.</p>
                )}
              </section>

              {picked.length > 0 && (
                <section>
                  <SectionHeader
                    title={`Picked for you${affinity.length ? ` · ${affinity.join(" / ")}` : ""}`}
                    description="Because of what you have been watching."
                  />
                  <MediaGrid items={picked} />
                </section>
              )}

              <section className="rounded-2xl border border-dashed border-line-strong bg-panel/40 p-6">
                <div className="flex items-start gap-3">
                  <Compass className="mt-0.5 size-4 shrink-0 text-accent" />
                  <div>
                    <h3 className="text-[13px] font-medium tracking-[-0.02em]">Search the whole canon</h3>
                    <p className="mt-1.5 max-w-lg text-[11.5px] leading-relaxed text-muted">
                      The search field looks through titles, directors, creators, cast and
                      genres. <Link href="/recommendations" className="text-accent hover:underline">Recommendations</Link>{" "}
                      are a separate shelf: things a friend thinks you specifically should watch.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
