import { ArrowUpRight } from "lucide-react";
import {
  imdbReviewsUrl,
  imdbTitleUrl,
  tmdbReviewsUrl,
  tmdbTitleUrl,
} from "@/components/titles/title-scoreboard";
import type { Title } from "@/lib/types";

type ProviderTabsProps = {
  title: Title;
  reviews?: boolean;
  className?: string;
};

/**
 * Two external provider tabs that sit beside the title navigation. They are
 * links, not Sakuga tab state, so they open the real provider page in a new tab
 * and never pretend to be a local CineVerseX section.
 */
export function ProviderTabs({ title, reviews = false, className = "" }: ProviderTabsProps) {
  const imdb = reviews ? imdbReviewsUrl(title.imdbId) : imdbTitleUrl(title.imdbId);
  const tmdb = reviews ? tmdbReviewsUrl(title) : tmdbTitleUrl(title);

  if (!imdb && !tmdb) return null;

  return (
    <div className={`flex shrink-0 items-center gap-1 ${className}`} aria-label="Open this title on an external provider">
      {imdb ? (
        <a
          href={imdb}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-line bg-panel-2 px-2.5 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-gold transition-colors hover:bg-panel hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {reviews ? "IMDb Reviews" : "IMDb"}
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </a>
      ) : null}
      {tmdb ? (
        <a
          href={tmdb}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-line bg-panel-2 px-2.5 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-tmdb transition-colors hover:bg-panel hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {reviews ? "TMDB Reviews" : "TMDB"}
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
