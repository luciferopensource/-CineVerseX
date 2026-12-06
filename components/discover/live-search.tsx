"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2, Radio } from "lucide-react";
import type { MediaKind } from "@/lib/types";

interface LiveResult {
  provider: "tmdb";
  tmdbId: number;
  kind: MediaKind;
  title: string;
  year: string | null;
  overview: string;
  posterUrl: string | null;
  tmdbRating: number;
}

interface SearchResponse {
  results?: LiveResult[];
  error?: string;
}

export function LiveSearchPanel({
  query,
  kind,
  excludeTmdbIds,
}: {
  query: string;
  kind: MediaKind | "all";
  excludeTmdbIds: number[];
}) {
  const [results, setResults] = useState<LiveResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const kinds: MediaKind[] = kind === "all" ? ["movie", "series"] : [kind];
        const responses = await Promise.all(
          kinds.map(async (entry) => {
            const params = new URLSearchParams({ q: term, kind: entry });
            const response = await fetch(`/api/metadata/search?${params.toString()}`, {
              signal: controller.signal,
            });
            const body = (await response.json()) as SearchResponse;
            if (!response.ok) throw new Error(body.error ?? "Live search failed.");
            return body.results ?? [];
          }),
        );

        const excluded = new Set(excludeTmdbIds);
        const merged = responses
          .flat()
          .filter((result) => !excluded.has(result.tmdbId))
          .sort((a, b) => b.tmdbRating - a.tmdbRating);

        setResults(merged);
      } catch (cause) {
        if ((cause as Error).name === "AbortError") return;
        const message =
          cause instanceof Error && cause.message && cause.message !== "Failed to fetch"
            ? cause.message
            : "Live search is unavailable. The shared shelf is still usable.";
        setError(message);
        setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 420);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, kind, excludeTmdbIds]);

  if (query.trim().length < 2) return null;

  return (
    <section className="mt-10 border-t border-line pt-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <Radio className="size-3.5 text-tmdb" />
            Live from TMDB
          </p>
          <p className="mt-1 text-[11px] text-faint">
            Titles outside the shared shelf. Open one to see provider metadata and add it to your
            local watchlist.
          </p>
        </div>
        {loading && (
          <span className="inline-flex items-center gap-1.5 text-[10.5px] text-faint">
            <Loader2 className="size-3 animate-spin" />
            Searching providers
          </span>
        )}
      </div>

      {error ? (
        <p className="mt-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger">
          {error}
        </p>
      ) : results.length ? (
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {results.map((result) => (
            <Link
              key={`${result.kind}-${result.tmdbId}`}
              href={`/${result.kind === "movie" ? "movies" : "series"}/tmdb-${result.tmdbId}`}
              className="group min-w-0"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-[13px] border border-line bg-panel">
                {result.posterUrl ? (
                  <Image
                    src={result.posterUrl}
                    alt={`${result.title} poster`}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 24vw, 220px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                ) : (
                  <div className="flex h-full flex-col justify-between bg-panel-2 p-3">
                    <span className="text-[8px] uppercase tracking-[0.18em] text-faint">
                      {result.kind === "movie" ? "Film" : "Series"}
                    </span>
                    <span className="display text-[20px] leading-[0.9]">{result.title}</span>
                    <span className="text-[8px] uppercase tracking-[0.16em] text-faint">
                      Artwork unavailable
                    </span>
                  </div>
                )}
                <span className="absolute left-2 top-2 rounded-full border border-white/15 bg-black/60 px-2 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-[2px]">
                  {result.kind === "movie" ? "Film" : "Series"}
                </span>
                {result.tmdbRating > 0 && (
                  <span className="absolute right-2 top-2 rounded-full border border-white/15 bg-black/60 px-2 py-1 text-[9px] font-semibold tabular text-white backdrop-blur-[2px]">
                    TMDB {result.tmdbRating.toFixed(1)}
                  </span>
                )}
              </div>
              <h3 className="mt-2.5 truncate text-[12.5px] font-medium tracking-[-0.01em] transition-colors group-hover:text-accent">
                {result.title}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-[10px] text-faint">
                <span>{result.year ?? "Year unknown"}</span>
                <span className="text-faint/60">·</span>
                <span>Not in your shelf</span>
              </p>
            </Link>
          ))}
        </div>
      ) : loading ? (
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="animate-pulse">
              <div className="aspect-[2/3] rounded-[13px] border border-line bg-panel-2" />
              <div className="mt-2.5 h-3 w-3/4 rounded bg-panel-2" />
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-[11.5px] text-faint">
          No live TMDB matches for “{query.trim()}”. Try a different spelling or release year.
        </p>
      )}
    </section>
  );
}
