"use client";

import { Award, BarChart3, Clapperboard, ExternalLink, Globe2, Tv2, Trophy } from "lucide-react";
import type { Title } from "@/lib/types";
import type { OmdbRatings, TmdbTitleDetail } from "@/lib/server/metadata";
import { formatDate } from "@/lib/format";
import { imdbAwardsUrl, imdbTitleUrl } from "./title-scoreboard";
import { EmptyState } from "@/components/ui-kit";

function money(value: number | null | undefined): string | null {
  if (!value || value <= 0) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function ExternalTextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-[9.5px] font-medium text-faint transition-colors hover:text-accent"
    >
      {children}
      <ExternalLink className="size-2.5" aria-hidden="true" />
    </a>
  );
}

export function AwardsBoxOffice({
  title,
  omdb,
  tmdb,
}: {
  title: Title;
  omdb: OmdbRatings | null;
  tmdb: TmdbTitleDetail | null;
}) {
  const budget = money(tmdb?.budget);
  const revenue = money(tmdb?.revenue);
  const hasBoxOffice = Boolean(omdb?.boxOffice || budget || revenue);
  const awardsUrl = imdbAwardsUrl(title.imdbId);
  const imdbUrl = imdbTitleUrl(title.imdbId);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Awards &amp; accolades</p>
            <p className="mt-1 text-[11px] text-faint">
              Provider-supplied summary only. CineVerseX does not invent Oscar or festival records.
            </p>
          </div>
          {awardsUrl ? <ExternalTextLink href={awardsUrl}>IMDb awards page</ExternalTextLink> : null}
        </div>

        {omdb?.awards ? (
          <div className="mt-3 flex items-start gap-3 rounded-lg border border-gold/25 bg-gold/[0.06] px-3 py-3">
            <Trophy className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <p className="text-[11.5px] leading-relaxed text-ink">{omdb.awards}</p>
              <p className="mt-1 text-[9px] text-faint">OMDb Awards summary · free-text provider field</p>
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <EmptyState
              icon={<Award className="size-4" />}
              title="No awards summary returned"
              description="OMDb did not return an awards value for this title. Structured award records require a separately licensed source."
            />
          </div>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">Critic score</p>
            <BarChart3 className="size-3.5 text-accent" aria-hidden="true" />
          </div>
          {omdb?.metascore !== null && omdb?.metascore !== undefined ? (
            <div className="mt-3 flex items-end gap-2">
              <span className="tabular text-[34px] leading-none text-ink">{omdb.metascore}</span>
              <span className="mb-1 text-[11px] text-faint">/ 100 · Metascore</span>
            </div>
          ) : (
            <p className="mt-3 text-[11.5px] text-faint">Metascore N/A</p>
          )}
          <p className="mt-2 text-[9.5px] leading-relaxed text-faint">
            Metascore is a Metacritic value returned by OMDb, not a TMDB user review.
          </p>
          <div className="mt-3 border-t border-line pt-2.5">
            <p className="text-[10px] text-faint">
              No licensed critic-review feed is connected. Metascore alone is not presented as
              individual critic reviews.
            </p>
          </div>
        </article>

        <article className="rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">{title.kind === "movie" ? "Box office" : "Release & network"}</p>
            {title.kind === "movie" ? (
              <Clapperboard className="size-3.5 text-accent" aria-hidden="true" />
            ) : (
              <Tv2 className="size-3.5 text-accent" aria-hidden="true" />
            )}
          </div>

          {title.kind === "movie" ? (
            hasBoxOffice ? (
              <dl className="mt-3 space-y-2 text-[11px]">
                {budget ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-faint">TMDB budget</dt>
                    <dd className="tabular text-muted">{budget}</dd>
                  </div>
                ) : null}
                {revenue ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-faint">TMDB revenue</dt>
                    <dd className="tabular text-muted">{revenue}</dd>
                  </div>
                ) : null}
                {omdb?.boxOffice ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-faint">OMDb box office</dt>
                    <dd className="text-right text-muted">{omdb.boxOffice}</dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <p className="mt-3 text-[11.5px] text-faint">
                No box-office values were returned by TMDB or OMDb.
              </p>
            )
          ) : (
            <dl className="mt-3 space-y-2 text-[11px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-faint">Networks</dt>
                <dd className="text-right text-muted">{tmdb?.networks.join(", ") || "N/A"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-faint">Status</dt>
                <dd className="text-muted">{tmdb?.status ?? "N/A"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-faint">First air date</dt>
                <dd className="text-muted">{tmdb?.firstAirDate ? formatDate(tmdb.firstAirDate) : "N/A"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-faint">Last air date</dt>
                <dd className="text-muted">{tmdb?.lastAirDate ? formatDate(tmdb.lastAirDate) : "N/A"}</dd>
              </div>
            </dl>
          )}

          <p className="mt-3 border-t border-line pt-2.5 text-[9px] leading-relaxed text-faint">
            {title.kind === "movie"
              ? "TMDB amounts are not relabelled as domestic or worldwide gross. OMDb's BoxOffice field does not specify a territory."
              : "Theatrical box office is not shown for television series."}
          </p>
        </article>
      </section>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[9.5px] text-faint">
        <span className="inline-flex items-center gap-1">
          <Globe2 className="size-3" /> Provider data
        </span>
        {imdbUrl ? <ExternalTextLink href={imdbUrl}>IMDb title</ExternalTextLink> : null}
        <span>TMDB does not supply a complete award history.</span>
      </div>
    </div>
  );
}
