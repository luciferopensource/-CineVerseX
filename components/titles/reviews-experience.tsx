"use client";

import { useState } from "react";
import { reviewsForTitle } from "@/lib/selectors";
import type { Title } from "@/lib/types";
import type { ProviderPublicReviewsPage } from "@/lib/server/providers";
import { useDemo } from "@/components/demo-provider";
import { SakugaTabs } from "@/components/sakuga/controls";
import { FriendsReviews } from "./friends-reviews";
import { ProviderTabs } from "./provider-tabs";
import { PublicReviews } from "./public-reviews";

export function ReviewsExperience({
  title,
  publicReviews,
}: {
  title: Title;
  publicReviews: ProviderPublicReviewsPage | null;
}) {
  const { state } = useDemo();
  const friendsCount = reviewsForTitle(state, title.id).length;
  const publicCount = publicReviews?.totalResults ?? 0;
  const [tab, setTab] = useState(0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <span className="eyebrow">User reviews</span>
        <ProviderTabs title={title} reviews />
      </div>
      <SakugaTabs
        label="Review source"
        selected={tab}
        onSelect={(index) => setTab(index)}
        items={[
          { value: "friends", label: `Friends' Reviews (${friendsCount})` },
          { value: "public", label: `Public Reviews (${publicCount})` },
        ]}
      />

      <div className="rounded-xl border border-line/70 bg-panel/40 p-1">
        {tab === 0 ? (
          <FriendsReviews title={title} />
        ) : (
          <PublicReviews kind={title.kind} tmdbId={title.tmdbId ?? null} initial={publicReviews} />
        )}
      </div>

      <p className="text-[9.5px] leading-relaxed text-faint">
        Public reviews are TMDB Community Reviews. Friends&apos; reviews are written by CineVerseX
        members and never merged into the public list or rating average. The IMDb Reviews and TMDB
        Reviews tabs above open the real provider pages in a new tab; no IMDb review feed is copied
        into CineVerseX.
      </p>
    </div>
  );
}
