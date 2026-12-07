"use client";

import { useEffect, useState } from "react";
import { groupRatings, reviewsForTitle } from "@/lib/selectors";
import type { Title } from "@/lib/types";
import type { TitleExperience } from "@/lib/server/title-experience";
import { useDemo } from "@/components/demo-provider";
import { SakugaTabs } from "@/components/sakuga/controls";
import { SectionHeader } from "@/components/ui-kit";
import { recordRecentView } from "@/lib/recent-views";
import { EpisodeTracker } from "./episode-tracker";
import { PhotoGallery } from "./photo-gallery";
import { ProviderTabs } from "./provider-tabs";
import { ReviewCard } from "./review-card";
import { ReviewsExperience } from "./reviews-experience";
import { RelatedTitles } from "./related-titles";
import { ProductionCompanies } from "./production-companies";
import {
  BackLink,
  CastAndCrew,
  SimilarTitles,
  TitleDetails,
  TitleHero,
} from "./title-sections";
import { TitleExtras } from "./title-extras";
import { TitleSidebar } from "./title-sidebar";
import { VideosSection } from "./videos-section";

function StoryPanel({ title, experience }: { title: Title; experience: TitleExperience }) {
  const { state } = useDemo();
  const reviews = reviewsForTitle(state, title.id);
  const fullPlot = experience.omdb?.plot;
  const plotDiffers = fullPlot && fullPlot.length > title.overview.length + 40;
  const keywords = experience.keywords;

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-3">The story</p>
        <p className="max-w-[700px] text-[13.5px] leading-[1.85] text-muted">{title.overview}</p>
      </div>

      {plotDiffers ? (
        <details className="rounded-xl border border-line bg-panel px-4 py-3">
          <summary className="cursor-pointer text-[11px] font-medium text-muted">
            Full synopsis · OMDb <span className="text-faint">(may contain spoilers)</span>
          </summary>
          <p className="mt-3 whitespace-pre-line text-[12.5px] leading-[1.8] text-muted">
            {fullPlot}
          </p>
          <p className="mt-2 text-[9px] text-faint">Provider synopsis, not AI-generated copy.</p>
        </details>
      ) : null}

      <div className="border-l-2 border-accent/70 pl-5">
        <p className="editorial text-[21px] leading-snug text-ink md:text-[24px]">
          “{title.tagline}”
        </p>
      </div>

      {keywords.length ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow mr-1">Themes</span>
          {keywords.map((keyword) => (
            <span key={keyword.id} className="chip">{keyword.name}</span>
          ))}
        </div>
      ) : null}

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
        <TitleDetails title={title} experience={experience} />
      </div>

      <ProductionCompanies
        companies={experience.tmdb?.productionCompanyDetails ?? []}
        fallbackNames={title.productionCompanies ?? []}
      />
    </div>
  );
}

const MOVIE_TABS = [
  { value: "overview", label: "Overview" },
  { value: "cast", label: "Cast & Crew" },
  { value: "reviews", label: "Reviews" },
  { value: "videos", label: "Videos" },
  { value: "photos", label: "Photos" },
  { value: "more", label: "More" },
];

const SERIES_TABS = [
  { value: "overview", label: "Overview" },
  { value: "episodes", label: "Episodes" },
  { value: "cast", label: "Cast & Crew" },
  { value: "reviews", label: "Reviews" },
  { value: "videos", label: "Videos" },
  { value: "photos", label: "Photos" },
  { value: "more", label: "More" },
];

function DetailTabs({
  title,
  experience,
  series = false,
}: {
  title: Title;
  experience: TitleExperience;
  series?: boolean;
}) {
  const [tab, setTab] = useState(0);
  const items = series ? SERIES_TABS : MOVIE_TABS;
  const offset = series ? 1 : 0;

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <span className="eyebrow">Title sections</span>
        <ProviderTabs title={title} />
      </div>
      <SakugaTabs
        label="Title sections"
        selected={tab}
        onSelect={(index) => setTab(index)}
        items={items}
      />
      <p className="mt-1 text-[9px] text-faint sm:hidden">Swipe the tabs to reach every section →</p>
      <div className="mt-5">
        {tab === 0 && <StoryPanel title={title} experience={experience} />}
        {series && tab === 1 && <EpisodeTracker title={title} />}
        {tab === 1 + offset && <CastAndCrew title={title} credits={experience.credits} />}
        {tab === 2 + offset && (
          <ReviewsExperience title={title} publicReviews={experience.publicReviews} />
        )}
        {tab === 3 + offset && <VideosSection videos={experience.videos} />}
        {tab === 4 + offset && <PhotoGallery gallery={experience.gallery} />}
        {tab === 5 + offset && <TitleExtras title={title} experience={experience} />}
      </div>
    </div>
  );
}

export function MovieDetailView({
  title,
  experience,
}: {
  title: Title;
  experience: TitleExperience;
}) {
  const { state, currentMemberId } = useDemo();
  const group = groupRatings(state, title.id);

  useEffect(() => {
    recordRecentView(title, currentMemberId);
  }, [title, currentMemberId]);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <BackLink kind="movie" />
        <span className="text-[10px] uppercase tracking-[0.16em] text-faint">Film</span>
      </div>

      <TitleHero title={title} group={group} experience={experience} />

      <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_310px]">
        <DetailTabs title={title} experience={experience} />
        <TitleSidebar title={title} className="order-first lg:order-none" />
      </div>

      {experience.recommendations.length ? (
        <RelatedTitles
          titleId={title.id}
          recommendations={experience.recommendations}
          keywords={experience.keywords}
        />
      ) : (
        <SimilarTitles title={title} />
      )}
    </div>
  );
}

export function SeriesDetailView({
  title,
  experience,
}: {
  title: Title;
  experience: TitleExperience;
}) {
  const { state, currentMemberId } = useDemo();
  const group = groupRatings(state, title.id);
  const episodeCount = title.seasons?.reduce((sum, season) => sum + season.episodes.length, 0) ?? 0;

  useEffect(() => {
    recordRecentView(title, currentMemberId);
  }, [title, currentMemberId]);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <BackLink kind="series" />
        <span className="text-[10px] uppercase tracking-[0.16em] text-faint">
          Series · {episodeCount} episodes
        </span>
      </div>

      <TitleHero title={title} group={group} experience={experience} />

      <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_310px]">
        <DetailTabs title={title} experience={experience} series />
        <TitleSidebar title={title} className="order-first lg:order-none" />
      </div>

      {experience.recommendations.length ? (
        <RelatedTitles
          titleId={title.id}
          recommendations={experience.recommendations}
          keywords={experience.keywords}
        />
      ) : (
        <SimilarTitles title={title} />
      )}
    </div>
  );
}
