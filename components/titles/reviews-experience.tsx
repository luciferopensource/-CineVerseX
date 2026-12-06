"use client";

import { useState } from "react";
import { reviewsForTitle } from "@/lib/selectors";
import type { Title } from "@/lib/types";
import type { ProviderPublicReviewsPage } from "@/lib/server/providers";
import { useDemo } from "@/components/demo-provider";
import { SakugaTabs } from "@/components/sakuga/controls";
import { FriendsReviews } from "./friends-reviews";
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
        members and never merged into the public list or rating average.
      </p>
    </div>
  );
}
