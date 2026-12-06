"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, Pencil, ThumbsUp, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { titleById, memberById } from "@/lib/fixtures";
import type { Review } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { MemberAvatar, Stars } from "@/components/ui-kit";
import { RelativeTime } from "@/components/relative-time";

export function ReviewCard({
  review,
  showTitle = false,
  className,
  onEdit,
  onDelete,
}: {
  review: Review;
  showTitle?: boolean;
  className?: string;
  onEdit?: (review: Review) => void;
  onDelete?: (review: Review) => void;
}) {
  const { currentMemberId, toggleReviewLike } = useDemo();
  const [revealed, setRevealed] = useState(!review.spoiler);
  const member = memberById[review.memberId];
  const title = titleById[review.titleId];
  const href = title ? (title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`) : "#";
  const liked = (review.likedBy ?? []).includes(currentMemberId);
  const owner = review.memberId === currentMemberId;

  return (
    <article className={cn("rounded-xl border border-line bg-panel p-4", className)}>
      <div className="flex items-center gap-2.5">
        <MemberAvatar member={member} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-medium">{member.name}</p>
          <p className="text-[9.5px] text-faint">
            <RelativeTime iso={review.createdAt} />
            {review.updatedAt ? " · edited" : ""}
            {showTitle && title && (
              <>
                {" "}·{" "}
                <Link href={href} className="hover:text-muted">
                  {title.title}
                </Link>
              </>
            )}
          </p>
        </div>
        <Stars value={review.rating} size={11} />
      </div>

      {review.title ? (
        <p className="mt-3 text-[12.5px] font-semibold leading-snug">{review.title}</p>
      ) : null}

      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-panel-2 px-3 py-5 text-[11px] text-faint transition-colors hover:text-ink"
        >
          <Eye className="size-3.5" />
          This review contains spoilers — tap to reveal
        </button>
      ) : (
        <p className="mt-3 whitespace-pre-line text-[12px] leading-relaxed text-muted">{review.body}</p>
      )}

      <div className="mt-3 flex items-center gap-3 border-t border-line pt-2.5">
        <button
          type="button"
          onClick={() => toggleReviewLike(review.id)}
          aria-pressed={liked}
          aria-label={liked ? "Remove helpful reaction" : "Mark review helpful"}
          className={cn(
            "inline-flex items-center gap-1.5 text-[10px] transition-colors",
            liked ? "text-accent" : "text-faint hover:text-muted",
          )}
        >
          <ThumbsUp className={cn("size-3", liked && "fill-accent/20")} />
          {review.likes}
        </button>
        <span className="text-[10px] text-faint/60">·</span>
        <span className="text-[10px] text-faint">Member review</span>
        {review.spoiler && <span className="chip">Spoilers</span>}
        {owner && (onEdit || onDelete) ? (
          <span className="ml-auto flex items-center gap-2">
            {onEdit ? (
              <button
                type="button"
                onClick={() => onEdit(review)}
                aria-label="Edit your review"
                className="text-faint transition-colors hover:text-accent"
              >
                <Pencil className="size-3" />
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Delete this review from the group?")) onDelete(review);
                }}
                aria-label="Delete your review"
                className="text-faint transition-colors hover:text-danger"
              >
                <Trash2 className="size-3" />
              </button>
            ) : null}
          </span>
        ) : null}
      </div>
    </article>
  );
}
