"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, MessageSquare, Quote } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { ProviderPublicReview, ProviderPublicReviewsPage } from "@/lib/server/providers";
import { SakugaButton } from "@/components/sakuga/controls";
import { EmptyState, Stars } from "@/components/ui-kit";

function ReviewAvatar({ review }: { review: ProviderPublicReview }) {
  const initials = review.author
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (review.avatarUrl) {
    return (
      <span className="relative size-9 shrink-0 overflow-hidden rounded-full border border-line bg-panel-2">
        <Image src={review.avatarUrl} alt={`${review.author} avatar`} fill sizes="36px" loading="eager" className="object-cover" />
      </span>
    );
  }
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-panel-2 text-[10px] font-semibold text-faint">
      {initials}
    </span>
  );
}

function PublicReviewCard({ review }: { review: ProviderPublicReview }) {
  const [expanded, setExpanded] = useState(false);
  const long = review.content.length > 700;

  return (
    <article className="rounded-xl border border-line bg-panel p-4">
      <div className="flex items-start gap-3">
        <ReviewAvatar review={review} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11.5px] font-medium">{review.author}</p>
            <span className="rounded-full border border-line px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-faint">
              {review.source}
            </span>
          </div>
          <p className="mt-0.5 text-[9.5px] text-faint">
            {review.createdAt ? formatDate(review.createdAt) : "Date unavailable"}
          </p>
        </div>
        {review.rating ? <Stars value={review.rating} size={11} /> : null}
      </div>

      <p className={`mt-3 whitespace-pre-line text-[12px] leading-relaxed text-muted ${!expanded && long ? "line-clamp-6" : ""}`}>
        {review.content}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-2.5">
        {long ? (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="text-[10px] font-medium text-accent hover:underline"
          >
            {expanded ? "Show less" : "Read full review"}
          </button>
        ) : null}
        {review.url ? (
          <a
            href={review.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] text-faint transition-colors hover:text-accent"
          >
            Original on TMDB
            <ArrowUpRight className="size-3" />
          </a>
        ) : null}
      </div>
    </article>
  );
}

export function PublicReviews({
  kind,
  tmdbId,
  initial,
}: {
  kind: "movie" | "series";
  tmdbId: number | null;
  initial: ProviderPublicReviewsPage | null;
}) {
  const [reviews, setReviews] = useState<ProviderPublicReview[]>(initial?.results ?? []);
  const [page, setPage] = useState(initial?.page ?? 1);
  const [totalPages, setTotalPages] = useState(initial?.totalPages ?? 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    if (!tmdbId || loading || page >= totalPages) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/metadata/reviews?kind=${kind}&id=${tmdbId}&page=${page + 1}`,
      );
      const body = (await response.json()) as ProviderPublicReviewsPage & { error?: string };
      if (!response.ok) throw new Error(body.error ?? "Reviews are unavailable.");
      setReviews((current) => [...current, ...(body.results ?? [])]);
      setPage(body.page);
      setTotalPages(body.totalPages);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Reviews are unavailable.");
    } finally {
      setLoading(false);
    }
  }

  if (!initial || (!reviews.length && initial.totalResults === 0)) {
    return (
      <EmptyState
        icon={<MessageSquare className="size-4" />}
        title="No public reviews yet"
        description="TMDB has no community reviews for this title. Friends' reviews are kept separately."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="eyebrow">Public reviews</p>
          <p className="mt-1 text-[11px] text-faint">
            <span className="text-muted">{initial.totalResults}</span> TMDB Community Review
            {initial.totalResults === 1 ? "" : "s"} · independent from CineVerseX friends
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[9.5px] text-faint">
          <Quote className="size-3" />
          Source: TMDB
        </span>
      </div>

      <div className="space-y-3">
        {reviews.map((review) => (
          <PublicReviewCard key={review.id} review={review} />
        ))}
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger">
          {error}
        </p>
      ) : null}

      {page < totalPages ? (
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-[10px] text-faint">
            Page {page} of {totalPages}
          </span>
          <SakugaButton className="sk-btn sk-btn--sm" disabled={loading} onPress={loadMore}>
            {loading ? "Loading…" : "Load more reviews"}
          </SakugaButton>
        </div>
      ) : null}
    </div>
  );
}
