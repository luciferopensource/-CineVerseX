"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { reviewsForTitle } from "@/lib/selectors";
import type { Review, Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import {
  SakugaButton,
  SakugaCheckbox,
  SakugaRating,
  SakugaSecondaryButton,
} from "@/components/sakuga/controls";
import { EmptyState } from "@/components/ui-kit";
import { ReviewCard } from "./review-card";
import { ReviewComposer } from "./review-composer";

export function FriendsReviews({ title }: { title: Title }) {
  const { state, updateReview, deleteReview } = useDemo();
  const toast = useToast();
  const reviews = reviewsForTitle(state, title.id);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(1);
  const [editHeadline, setEditHeadline] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editSpoiler, setEditSpoiler] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editing = editingId ? reviews.find((review) => review.id === editingId) ?? null : null;

  function beginEdit(review: Review) {
    setEditingId(review.id);
    setEditRating(review.rating);
    setEditHeadline(review.title ?? "");
    setEditBody(review.body);
    setEditSpoiler(Boolean(review.spoiler));
    setError(null);
  }

  function saveEdit() {
    if (!editing) return;
    if (editRating < 1) {
      setError("A review needs a star rating.");
      return;
    }
    if (editBody.trim().length < 20) {
      setError("Keep at least 20 characters in the review.");
      return;
    }
    updateReview(editing.id, {
      rating: editRating,
      body: editBody,
      title: editHeadline,
      spoiler: editSpoiler,
    });
    setEditingId(null);
    setError(null);
    toast("Review updated.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="eyebrow">Friends&apos; reviews</p>
          <p className="mt-1 text-[11px] text-faint">
            {reviews.length
              ? `${reviews.length} member review${reviews.length === 1 ? "" : "s"} · private to the group`
              : "No friends' reviews yet · private to the group"}
          </p>
        </div>
        <ReviewComposer title={title} />
      </div>

      {editing ? (
        <div className="rounded-xl border border-accent/30 bg-accent/[0.04] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11.5px] font-medium">Editing your review</p>
            <SakugaRating
              value={editRating}
              onRate={setEditRating}
              label={`Edit your rating for ${title.title}`}
              name={`edit-rating-${editing.id}`}
            />
          </div>
          <input
            value={editHeadline}
            onChange={(event) => setEditHeadline(event.target.value)}
            placeholder="Review headline (optional)"
            className="field mt-3"
            aria-label="Edit review headline"
            maxLength={90}
          />
          <textarea
            value={editBody}
            onChange={(event) => setEditBody(event.target.value)}
            className="field mt-2 min-h-[110px] resize-y"
            aria-label="Edit review text"
            maxLength={1200}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <SakugaCheckbox checked={editSpoiler} onChange={setEditSpoiler} className="sk-check--sm">
              Contains spoilers
            </SakugaCheckbox>
            <span className="tabular text-[9.5px] text-faint">{editBody.length}/1200</span>
          </div>
          {error ? (
            <p role="alert" className="mt-2 text-[10.5px] text-danger">
              {error}
            </p>
          ) : null}
          <div className="mt-3 flex gap-2">
            <SakugaButton className="sk-btn sk-btn--sm" onPress={saveEdit}>
              Save changes
            </SakugaButton>
            <SakugaSecondaryButton className="sk-btn sk-btn--sm" onPress={() => setEditingId(null)}>
              Cancel
            </SakugaSecondaryButton>
          </div>
        </div>
      ) : null}

      {reviews.length ? (
        <div className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onEdit={beginEdit}
              onDelete={(entry) => {
                deleteReview(entry.id);
                toast("Review deleted.");
              }}
            />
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
