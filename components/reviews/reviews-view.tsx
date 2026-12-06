"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MessageSquare, PenLine, Star } from "lucide-react";
import { memberById, titleById } from "@/lib/fixtures";
import { groupTopRated } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { MediaGrid } from "@/components/media-grid";
import { SakugaTabs } from "@/components/sakuga/controls";
import { ReviewCard } from "@/components/titles/review-card";
import { EmptyState, PageHeader, SectionHeader, Stars } from "@/components/ui-kit";

export function ReviewsView() {
  const { state, currentMemberId } = useDemo();
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    const sorted = [...state.reviews].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    );
    if (filter === "mine") return sorted.filter((review) => review.memberId === currentMemberId);
    if (filter === "friends") return sorted.filter((review) => review.memberId !== currentMemberId);
    return sorted;
  }, [state.reviews, filter, currentMemberId]);

  const top = groupTopRated(state, 4);
  const mostReviewed = Object.entries(
    state.reviews.reduce<Record<string, number>>((acc, review) => {
      acc[review.titleId] = (acc[review.titleId] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <div>
      <PageHeader
        eyebrow="Reviews"
        title={
          <>
            The argument, <span className="editorial text-accent">archived.</span>
          </>
        }
        description="Every take the three of you have committed to. Ratings are personal; the group score is just the average of your stubbornness."
        actions={
          <Link
            href="/movies"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            <PenLine className="size-3.5" />
            Write about a film
          </Link>
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <SakugaTabs
          label="Filter reviews"
          items={[
            { value: "all", label: `All ${state.reviews.length}` },
            { value: "mine", label: "Mine" },
            { value: "friends", label: "The others" },
          ]}
          selected={filter === "all" ? 0 : filter === "mine" ? 1 : 2}
          onSelect={(_, value) => setFilter(value)}
        />
        <p className="text-[10.5px] text-faint">
          {filtered.length} review{filtered.length === 1 ? "" : "s"} in view
        </p>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0 space-y-3">
          {filtered.length ? (
            filtered.map((review) => <ReviewCard key={review.id} review={review} showTitle />)
          ) : (
            <EmptyState
              icon={<MessageSquare className="size-4" />}
              title="No reviews here"
              description="Open a title and write the first take. Twenty characters is enough to start a fight."
              action={
                <Link href="/movies" className="text-[11.5px] font-medium text-accent">
                  Browse films
                </Link>
              }
            />
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-4">
            <SectionHeader title="Group top rated" className="mb-3" />
            <ul className="space-y-3">
              {top.map((entry, index) => (
                <li key={entry.title.id} className="flex items-center gap-2.5">
                  <span className="tabular w-3 text-[9px] text-faint">{index + 1}</span>
                  <Link
                    href={
                      entry.title.kind === "movie"
                        ? `/movies/${entry.title.id}`
                        : `/series/${entry.title.id}`
                    }
                    className="min-w-0 flex-1 truncate text-[11px] hover:text-accent"
                  >
                    {entry.title.title}
                  </Link>
                  <span className="tabular shrink-0 text-[10px] text-muted">
                    {entry.avg.toFixed(1)}
                  </span>
                  <Star className="size-3 shrink-0 fill-accent text-accent" />
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-4">
            <SectionHeader title="Most discussed" className="mb-3" />
            <ul className="space-y-2.5">
              {mostReviewed.map(([titleId, count]) => {
                const title = titleById[titleId];
                if (!title) return null;
                const href = title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`;
                return (
                  <li key={titleId} className="flex items-center justify-between gap-2">
                    <Link href={href} className="truncate text-[11px] text-muted hover:text-ink">
                      {title.title}
                    </Link>
                    <span className="shrink-0 text-[9.5px] text-faint">{count} reviews</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card p-4">
            <p className="eyebrow">Your review record</p>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <p className="tabular text-[28px] font-medium leading-none">
                  {state.reviews.filter((review) => review.memberId === currentMemberId).length}
                </p>
                <p className="mt-1.5 text-[10px] text-faint">published</p>
              </div>
              <Stars
                value={
                  state.reviews
                    .filter((review) => review.memberId === currentMemberId)
                    .reduce((sum, review) => sum + review.rating, 0) /
                  Math.max(
                    1,
                    state.reviews.filter((review) => review.memberId === currentMemberId).length,
                  )
                }
              />
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-faint">
              {memberById[currentMemberId].name}, your reviews are visible to the group only.
            </p>
          </div>
        </aside>
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-panel p-5">
        <SectionHeader
          title="What everyone is watching"
          description="A shelf, not a scoreboard."
          href="/stats"
          linkLabel="Open the numbers"
        />
        <MediaGrid items={state.reviews.slice(0, 5).map((review) => titleById[review.titleId]).filter(Boolean)} density={5} />
      </section>
    </div>
  );
}
