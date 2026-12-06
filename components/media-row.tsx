"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Title } from "@/lib/types";
import { groupRatings, memberTitleState } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { PosterArt } from "@/components/poster-art";
import { SakugaCheckbox } from "@/components/sakuga/controls";
import { RatingTriplet, StatusPill } from "@/components/ui-kit";

export function MediaRow({
  title,
  showCheckbox = true,
  right,
}: {
  title: Title;
  showCheckbox?: boolean;
  right?: ReactNode;
}) {
  const { state, currentMemberId, setWatched } = useDemo();
  const personal = memberTitleState(state, currentMemberId, title.id);
  const group = groupRatings(state, title.id);
  const href = title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`;
  const meta =
    title.kind === "movie"
      ? `${title.runtime ?? 0} min`
      : `${title.seasons?.length ?? 0} season${(title.seasons?.length ?? 0) === 1 ? "" : "s"}`;

  return (
    <article className="group flex items-center gap-3 rounded-xl border border-line bg-panel p-2.5 pr-3 transition-colors hover:border-line-strong">
      <Link
        href={href}
        className="aspect-[2/3] w-[42px] shrink-0 overflow-hidden rounded-md border border-line"
      >
        <PosterArt title={title} showMeta={false} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <Link href={href} className="min-w-0">
            <h3 className="truncate text-[12.5px] font-medium tracking-[-0.01em] transition-colors group-hover:text-accent">
              {title.title}
            </h3>
          </Link>
          <StatusPill status={personal.status} className="hidden shrink-0 sm:inline-flex" />
        </div>
        <p className="mt-0.5 truncate text-[10px] text-faint">
          {title.year} · {meta} · {title.genres.slice(0, 2).join(", ")}
        </p>
        <RatingTriplet
          imdb={title.imdb}
          tmdb={title.tmdb}
          cvx={group.avg || undefined}
          count={group.count}
          className="mt-1.5"
        />
      </div>
      <div className="hidden shrink-0 flex-col items-end gap-1 md:flex">
        {personal.rating > 0 && (
          <span className="tabular text-[9.5px] text-faint">You ★ {personal.rating}</span>
        )}
        {personal.watchedAt && (
          <span className="text-[9px] text-faint/70">watched {formatShort(personal.watchedAt)}</span>
        )}
      </div>
      {right}
      {showCheckbox && (
        <SakugaCheckbox
          checked={personal.status === "watched"}
          onChange={(checked) => setWatched(title.id, checked)}
          className="sk-check--sm shrink-0"
        >
          Watched
        </SakugaCheckbox>
      )}
    </article>
  );
}

function formatShort(iso: string): string {
  return new Date(`${iso}T12:00:00+05:30`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  });
}
