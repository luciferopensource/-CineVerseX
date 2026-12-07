"use client";

import Link from "next/link";
import { Clapperboard, Film, Tv } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { groupRatings, memberTitleState, titleProgress } from "@/lib/selectors";
import type { Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { PosterArt } from "@/components/poster-art";
import { Meter, RatingTriplet, StatusPill } from "@/components/ui-kit";

function PlainPoster({ title }: { title: Title }) {
  return (
    <div
      className="flex h-full w-full [container-type:inline-size] flex-col justify-between p-4"
      style={{ background: title.artwork.bg, color: title.artwork.fg }}
    >
      <span className="text-[8px] uppercase tracking-[0.22em] opacity-70">
        {title.year} · {title.kind === "movie" ? "Film" : "Series"}
      </span>
      <span className="display text-[22cqw] leading-[0.84]">{title.title}</span>
      <span className="text-[8px] uppercase tracking-[0.18em] opacity-60">
        {title.genres.slice(0, 2).join(" · ")}
      </span>
    </div>
  );
}

export function MediaCard({
  title,
  className,
  showStatus = true,
  action,
  newTab = false,
}: {
  title: Title;
  className?: string;
  showStatus?: boolean;
  action?: ReactNode;
  newTab?: boolean;
}) {
  const { state, currentMemberId } = useDemo();
  const personal = memberTitleState(state, currentMemberId, title.id);
  const group = groupRatings(state, title.id);
  const href = title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`;
  const meta =
    title.kind === "movie"
      ? `${title.runtime ?? 0} min`
      : `${title.seasons?.length ?? 0} season${(title.seasons?.length ?? 0) === 1 ? "" : "s"}`;
  const progress = title.kind === "series" ? titleProgress(state, currentMemberId, title) : null;

  return (
    <article className={cn("media-card group min-w-0", className)}>
      <div className="relative overflow-hidden rounded-[13px] border border-line bg-panel">
        <Link
          href={href}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
          className="block aspect-[2/3] overflow-hidden"
          aria-label={`${title.title} details`}
        >
          {state.settings.artwork ? <PosterArt title={title} /> : <PlainPoster title={title} />}
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
          {showStatus && personal.status !== "none" ? (
            <StatusPill status={personal.status} className="border-white/15 bg-black/55 backdrop-blur-[2px]" />
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2 py-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-[2px]">
              {title.kind === "movie" ? <Film className="size-2.5" /> : <Tv className="size-2.5" />}
              {title.kind === "movie" ? "Film" : "Series"}
            </span>
          )}
          {personal.rating > 0 && (
            <span className="rounded-full border border-white/15 bg-black/55 px-2 py-1 text-[9px] font-semibold tabular text-white backdrop-blur-[2px]">
              ★ {personal.rating}
            </span>
          )}
        </div>

        {progress && progress.watched > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 pt-6">
            <Meter value={progress.watched} max={progress.total} tone="accent" className="h-1" />
          </div>
        )}
      </div>

      <div className="mt-2.5 px-0.5">
        <Link
          href={href}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
        >
          <h3 className="truncate text-[12.5px] font-medium tracking-[-0.01em] transition-colors group-hover:text-accent">
            {title.title}
          </h3>
        </Link>
        <p className="mt-1 flex items-center gap-1.5 text-[10px] text-faint">
          <span>{title.year}</span>
          <span className="text-faint/60">·</span>
          <span>{meta}</span>
          {action ? (
            <span className="ml-auto">{action}</span>
          ) : title.kind === "movie" ? (
            <Clapperboard className="ml-auto size-3 opacity-50" />
          ) : null}
        </p>
        <RatingTriplet
          imdb={title.imdb}
          tmdb={title.tmdb}
          cvx={group.avg}
          count={group.count}
          className="mt-1.5 gap-x-2.5"
        />
      </div>
    </article>
  );
}
