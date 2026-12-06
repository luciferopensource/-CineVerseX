"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { groupRatings, reviewsForTitle } from "@/lib/selectors";
import type { Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { SakugaTabs } from "@/components/sakuga/controls";
import { EmptyState, SectionHeader } from "@/components/ui-kit";
import { EpisodeTracker } from "./episode-tracker";
import { ReviewCard } from "./review-card";
import { ReviewComposer } from "./review-composer";
import {
  BackLink,
  CastAndCrew,
  SimilarTitles,
  TitleDetails,
  TitleHero,
} from "./title-sections";
import { TitleSidebar } from "./title-sidebar";

function ReviewsPanel({ title }: { title: Title }) {
  const { state } = useDemo();
  const reviews = reviewsForTitle(state, title.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">The group&apos;s reviews</p>
          <p className="mt-1 text-[11px] text-faint">
            {reviews.length ? `${reviews.length} review${reviews.length === 1 ? "" : "s"} on record` : "No reviews yet"}
          </p>
        </div>
        <ReviewComposer title={title} />
      </div>

      {reviews.length ? (
        <div className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<MessageSquare className="size-4" />}
          title="Nobody has written about this one"
          description="Be the first. A short review is enough — the group just wants the argument."
        />
      )}
    </div>
  );
}

function StoryPanel({ title }: { title: Title }) {
  const { state } = useDemo();
  const reviews = reviewsForTitle(state, title.id);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-3">The story</p>
        <p className="max-w-[700px] text-[13.5px] leading-[1.85] text-muted">{title.overview}</p>
      </div>

      <div className="border-l-2 border-accent/70 pl-5">
        <p className="editorial text-[21px] leading-snug text-ink md:text-[24px]">
          “{title.tagline}”
        </p>
      </div>

      {reviews.length > 0 && (
        <div>
          <SectionHeader title="In the group's words" description="Two takes from the private shelf." />
          <div className="grid gap-3 md:grid-cols-2">
            {reviews.slice(0, 2).map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="eyebrow mb-3">Title details</p>
        <TitleDetails title={title} />
      </div>
    </div>
  );
}

export function MovieDetailView({ title }: { title: Title }) {
  const { state } = useDemo();
  const group = groupRatings(state, title.id);
  const [tab, setTab] = useState(0);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <BackLink kind="movie" />
        <span className="text-[10px] uppercase tracking-[0.16em] text-faint">Film</span>
      </div>

      <TitleHero title={title} group={group} />

      <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_310px]">
        <div className="min-w-0">
          <SakugaTabs
            label="Title sections"
            selected={tab}
            onSelect={(index) => setTab(index)}
            items={[
              { value: "overview", label: "Overview" },
              { value: "cast", label: "Cast & crew" },
              { value: "reviews", label: "Reviews" },
            ]}
          />
          <div className="mt-6">
            {tab === 0 && <StoryPanel title={title} />}
            {tab === 1 && <CastAndCrew title={title} />}
            {tab === 2 && <ReviewsPanel title={title} />}
          </div>
        </div>
        <TitleSidebar title={title} className="order-first lg:order-none" />
      </div>

      <SimilarTitles title={title} />
    </div>
  );
}

export function SeriesDetailView({ title }: { title: Title }) {
  const { state } = useDemo();
  const group = groupRatings(state, title.id);
  const [tab, setTab] = useState(0);
  const episodeCount = title.seasons?.reduce((sum, season) => sum + season.episodes.length, 0) ?? 0;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <BackLink kind="series" />
        <span className="text-[10px] uppercase tracking-[0.16em] text-faint">
          Series · {episodeCount} episodes
        </span>
      </div>

      <TitleHero title={title} group={group} />

      <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_310px]">
        <div className="min-w-0">
          <SakugaTabs
            label="Title sections"
            selected={tab}
            onSelect={(index) => setTab(index)}
            items={[
              { value: "overview", label: "Overview" },
              { value: "episodes", label: "Episodes" },
              { value: "cast", label: "Cast & crew" },
              { value: "reviews", label: "Reviews" },
            ]}
          />
          <div className="mt-6">
            {tab === 0 && <StoryPanel title={title} />}
            {tab === 1 && <EpisodeTracker title={title} />}
            {tab === 2 && <CastAndCrew title={title} />}
            {tab === 3 && <ReviewsPanel title={title} />}
          </div>
        </div>
        <TitleSidebar title={title} className="order-first lg:order-none" />
      </div>

      <SimilarTitles title={title} />
    </div>
  );
}
