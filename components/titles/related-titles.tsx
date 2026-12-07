"use client";

import Image from "next/image";
import Link from "next/link";
import { Compass, Tags } from "lucide-react";
import type { ProviderKeyword, ProviderRelatedTitle } from "@/lib/server/providers";
import { useDemo } from "@/components/demo-provider";
import { memberById } from "@/lib/fixtures";
import { titleHref, tmdbKeywordUrl } from "./title-scoreboard";
import { EmptyState } from "@/components/ui-kit";

export function RelatedTitles({
  titleId,
  recommendations,
  keywords,
}: {
  titleId: string;
  recommendations: ProviderRelatedTitle[];
  keywords: ProviderKeyword[];
}) {
  const { state } = useDemo();
  const friendPicks = state.recommendations.filter((entry) => entry.titleId === titleId);
  if (!recommendations.length && !keywords.length && !friendPicks.length) return null;

  return (
    <div className="mt-10 space-y-7">
      {recommendations.length ? (
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Top picks &amp; more like this</p>
              <p className="mt-1 text-[11px] text-faint">
                Live TMDB recommendations and similar titles, not a static fixture list.
              </p>
            </div>
            <span className="text-[9.5px] text-faint">{recommendations.length} provider results</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {recommendations.map((item) => (
              <Link
                key={`${item.kind}-${item.tmdbId}`}
                href={titleHref(item.kind, item.tmdbId)}
                target="_blank"
                rel="noopener noreferrer"
                className="group min-w-0 overflow-hidden rounded-xl border border-line bg-panel transition-colors hover:border-line-strong"
              >
                <span className="relative block aspect-[2/3] overflow-hidden bg-panel-2">
                  {item.posterUrl ? (
                    <Image
                      src={item.posterUrl}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 45vw, 180px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="grid h-full place-items-center px-2 text-center text-[9px] text-faint">
                      No artwork
                    </span>
                  )}
                </span>
                <span className="block p-2.5">
                  <span className="line-clamp-2 block text-[10.5px] font-medium">{item.title}</span>
                  <span className="mt-1 block text-[9px] text-faint">
                    {item.year ?? "—"} · {item.kind === "movie" ? "Film" : "Series"}
                  </span>
                  <span className="mt-1 block text-[8.5px] uppercase tracking-[0.08em] text-faint/70">
                    {item.source}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <EmptyState
          icon={<Compass className="size-4" />}
          title="No live related titles returned"
          description="TMDB did not return recommendations or similar titles for this title."
        />
      )}

      {keywords.length ? (
        <section>
          <div className="flex items-center gap-2">
            <Tags className="size-3.5 text-accent" />
            <p className="eyebrow">Related interests</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {keywords.map((keyword) => {
              const href = tmdbKeywordUrl(keyword.id);
              return href ? (
                <a
                  key={keyword.id}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-line bg-panel px-2.5 py-1 text-[9.5px] text-muted transition-colors hover:text-accent"
                >
                  {keyword.name}
                </a>
              ) : null;
            })}
          </div>
        </section>
      ) : null}

      {friendPicks.length ? (
        <section>
          <div className="flex items-center gap-2">
            <Compass className="size-3.5 text-accent" />
            <p className="eyebrow">Friend recommendations</p>
          </div>
          <div className="mt-3 space-y-2">
            {friendPicks.map((entry) => (
              <div key={entry.id} className="rounded-lg border border-line bg-panel px-3 py-2.5">
                <p className="text-[10.5px] text-muted">
                  <span className="font-medium text-ink">{memberById[entry.from].name}</span> →{" "}
                  {memberById[entry.to].name}
                  {entry.note ? ` · “${entry.note}”` : ""}
                </p>
                <p className="mt-1 text-[9px] text-faint">{entry.status}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
