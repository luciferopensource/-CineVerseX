import { ArrowUpRight, BarChart3, Star } from "lucide-react";
import { compactNumber, formatDate, ratingLabel } from "@/lib/format";
import type { Title } from "@/lib/types";
import { SakugaTooltip } from "@/components/sakuga/controls";
import { Stars } from "@/components/ui-kit";

export function imdbTitleUrl(imdbId: string | null | undefined): string | null {
  return imdbId ? `https://www.imdb.com/title/${imdbId}/` : null;
}

export function tmdbTitleUrl(title: Title): string | null {
  if (!title.tmdbId) return null;
  return `https://www.themoviedb.org/${title.kind === "movie" ? "movie" : "tv"}/${title.tmdbId}`;
}

export function tvdbTitleUrl(tvdbId: number | null | undefined): string | null {
  return tvdbId ? `https://thetvdb.com/dereferrer/series/${tvdbId}` : null;
}

export function imdbPersonUrl(imdbId: string | null | undefined): string | null {
  return imdbId ? `https://www.imdb.com/name/${imdbId}/` : null;
}

export function tmdbPersonUrl(tmdbId: number | null | undefined): string | null {
  return tmdbId ? `https://www.themoviedb.org/person/${tmdbId}` : null;
}

export function imdbReviewsUrl(imdbId: string | null | undefined): string | null {
  return imdbId ? `https://www.imdb.com/title/${imdbId}/reviews/` : null;
}

export function imdbAwardsUrl(imdbId: string | null | undefined): string | null {
  return imdbId ? `https://www.imdb.com/title/${imdbId}/awards/` : null;
}

export function tmdbCompanyUrl(companyId: number | null | undefined): string | null {
  return companyId ? `https://www.themoviedb.org/company/${companyId}` : null;
}

export function tmdbKeywordUrl(keywordId: number | null | undefined): string | null {
  return keywordId ? `https://www.themoviedb.org/keyword/${keywordId}` : null;
}

export function tmdbReviewsUrl(title: Title): string | null {
  if (!title.tmdbId) return null;
  return `https://www.themoviedb.org/${title.kind === "movie" ? "movie" : "tv"}/${title.tmdbId}/reviews`;
}

export function titleHref(kind: "movie" | "series", tmdbId: number): string {
  return kind === "movie" ? `/movies/tmdb-${tmdbId}` : `/series/tmdb-${tmdbId}`;
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-[9px] font-medium uppercase tracking-[0.08em] text-faint transition-colors hover:text-accent"
    >
      {children}
      <ArrowUpRight className="size-2.5" />
    </a>
  );
}

export function TitleScoreboard({
  title,
  group,
  metascore,
}: {
  title: Title;
  group: { avg: number; count: number };
  metascore?: number | null;
}) {
  const imdbUrl = imdbTitleUrl(title.imdbId);
  const tmdbUrl = tmdbTitleUrl(title);
  const tvdbUrl = tvdbTitleUrl(title.tvdbId);

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <section className="rounded-xl border border-line bg-panel-2 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-gold">
              <SakugaTooltip text="IMDb rating and vote count supplied by OMDb. Votes are not written reviews." label="IMDb rating source">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-3 fill-current" />
                  IMDb
                </span>
              </SakugaTooltip>
            </span>
            {imdbUrl ? <ExternalLink href={imdbUrl}>Open</ExternalLink> : null}
          </div>
          <p className="mt-1.5 tabular text-[23px] font-medium leading-none">
            {title.imdb > 0 ? `${ratingLabel(title.imdb)}` : "N/A"}
            {title.imdb > 0 ? <span className="ml-1 text-[10px] font-normal text-faint">/10</span> : null}
          </p>
          <p className="mt-1 text-[9.5px] text-faint">
            {compactNumber(title.imdbVotes)} IMDb votes
          </p>
        </section>

        <section className="rounded-xl border border-line bg-panel-2 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-tmdb">
              <SakugaTooltip text="TMDB rating, vote count and popularity. TMDB popularity is not an IMDb rank." label="TMDB rating source">
                <span className="inline-flex items-center gap-1.5">
                  <BarChart3 className="size-3" />
                  TMDB
                </span>
              </SakugaTooltip>
            </span>
            {tmdbUrl ? <ExternalLink href={tmdbUrl}>Open</ExternalLink> : null}
          </div>
          <p className="mt-1.5 tabular text-[23px] font-medium leading-none">
            {title.tmdb > 0 ? ratingLabel(title.tmdb) : "N/A"}
            {title.tmdb > 0 ? <span className="ml-1 text-[10px] font-normal text-faint">/10</span> : null}
          </p>
          <p className="mt-1 text-[9.5px] text-faint">
            {compactNumber(title.tmdbVoteCount ?? title.tmdbVotes)} TMDB votes
          </p>
          <p className="mt-0.5 text-[9px] text-faint">
            Popularity {title.popularity ? title.popularity.toFixed(1) : "N/A"}
          </p>
        </section>

        <section className="rounded-xl border border-accent/25 bg-accent/[0.06] px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-accent">
              <SakugaTooltip text="CineVerseX group score is calculated only from member ratings in this browser's demo state." label="CineVerseX group rating source">
                CineVerseX
              </SakugaTooltip>
            </span>
          </div>
          <p className="mt-1.5 tabular text-[23px] font-medium leading-none">
            {group.avg > 0 ? group.avg.toFixed(1) : "N/A"}
            {group.avg > 0 ? <span className="ml-1 text-[10px] font-normal text-faint">/5</span> : null}
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            <Stars value={group.avg} size={10} />
            <span className="text-[9px] text-faint">
              {group.count ? `${group.count} member rating${group.count === 1 ? "" : "s"}` : "No member ratings"}
            </span>
          </div>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[9.5px] text-faint">
        <span>Ratings are provider values, not written reviews.</span>
        {metascore !== null && metascore !== undefined ? (
          <>
            <span className="text-faint/50">·</span>
            <span>Metascore {metascore}/100</span>
          </>
        ) : null}
        {title.metadataUpdatedAt ? (
          <>
            <span className="text-faint/50">·</span>
            <span>Metadata refreshed {formatDate(title.metadataUpdatedAt)}</span>
          </>
        ) : null}
        {tvdbUrl ? <ExternalLink href={tvdbUrl}>TheTVDB</ExternalLink> : null}
        {title.homepage ? <ExternalLink href={title.homepage}>Official site</ExternalLink> : null}
      </div>
    </div>
  );
}
