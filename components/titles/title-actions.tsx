"use client";

import { useRef } from "react";
import { Bookmark, Check, Eye, Star } from "lucide-react";
import { groupRatings, memberTitleState } from "@/lib/selectors";
import type { Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import {
  SakugaButton,
  SakugaRating,
  SakugaSecondaryButton,
  SakugaToggle,
  SakugaTooltip,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import { Stars } from "@/components/ui-kit";

export function TitleActions({ title }: { title: Title }) {
  const { state, currentMemberId, importTitle, setWatched, toggleWatchlist, setRating } = useDemo();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const personal = memberTitleState(state, currentMemberId, title.id);
  const group = groupRatings(state, title.id);
  const onWatchlist = personal.status === "watchlist";
  const watched = personal.status === "watched";
  const inProgress = personal.status === "watching";

  function handleWatchlist() {
    if (watched || inProgress) return;
    importTitle(title);
    toggleWatchlist(title.id);
    if (!onWatchlist) {
      button.current?.done();
      toast(`${title.title} added to your watchlist.`);
    } else {
      toast(`${title.title} removed from your watchlist.`);
    }
  }

  function handleWatched(checked: boolean) {
    importTitle(title);
    setWatched(title.id, checked);
    toast(checked ? `${title.title} marked as watched.` : `${title.title} moved off the watched shelf.`);
  }

  function handleRating(value: number) {
    importTitle(title);
    setRating(title.id, value);
    toast(
      value > 0
        ? `You rated ${title.title} ${value} star${value === 1 ? "" : "s"}.`
        : `Rating cleared for ${title.title}.`,
    );
  }

  return (
    <div className="card p-5">
      <p className="eyebrow">Your shelf</p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[12px] font-medium">
            <Eye className="size-3.5 text-muted" />
            Watched
          </p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-faint">
            {title.kind === "series" ? "Marks every episode of every season." : "Adds it to your watched shelf."}
          </p>
        </div>
        <SakugaToggle
          checked={watched}
          onChange={handleWatched}
          label={`Mark ${title.title} as watched`}
          name={`watched-${title.id}`}
          value="watched"
        />
      </div>

      <div className="my-4 h-px bg-line" />

      {watched || inProgress ? (
        inProgress ? (
          <div className="rounded-lg border border-line bg-panel-2 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[10.5px] text-muted">
              <Check className="size-3 text-lilac" />
              Currently in progress
            </p>
          </div>
        ) : null
      ) : (
        <>
          {onWatchlist ? (
            <SakugaSecondaryButton className="sk-btn sk-btn--wide" onPress={handleWatchlist}>
              Remove from watchlist
            </SakugaSecondaryButton>
          ) : (
            <SakugaButton ref={button} className="sk-btn sk-btn--wide" onPress={handleWatchlist}>
              <span className="inline-flex items-center gap-2">
                <Bookmark className="size-4" />
                Add to watchlist
              </span>
            </SakugaButton>
          )}
        </>
      )}

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
        <p className="flex items-center gap-1.5 text-[11px] font-medium">
          <Star className="size-3.5 text-accent" />
          Your rating
        </p>
        <SakugaTooltip
          text="Personal ratings are whole stars from 1 to 5. Click the lit star again to clear it."
          label="About personal ratings"
        />
      </div>
      <div className="mt-2">
        <SakugaRating
          value={personal.rating}
          onRate={handleRating}
          label={`Rate ${title.title}`}
          name={`rating-${title.id}`}
        />
        <p className="mt-1 text-[10px] text-faint">
          {personal.rating > 0
            ? `${personal.rating} of 5 stars`
            : "Not rated yet — tap a star to rate it."}
        </p>
      </div>

      <div className="mt-5 rounded-xl border border-line bg-panel-2 px-3 py-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.16em] text-faint">Group score</span>
          <span className="tabular text-[16px] font-medium">{group.avg ? group.avg.toFixed(1) : "—"}</span>
        </div>
        <Stars value={group.avg} className="mt-1.5" />
        <p className="mt-1.5 text-[9.5px] text-faint">
          {group.count ? `${group.count} of 3 members rated this title` : "No ratings from the group yet"}
        </p>
      </div>
    </div>
  );
}
