"use client";

import Link from "next/link";
import { useState } from "react";
import { ThumbsUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { titleById, memberById } from "@/lib/fixtures";
import type { Review } from "@/lib/types";
import { MemberAvatar, Stars } from "@/components/ui-kit";
import { RelativeTime } from "@/components/relative-time";

export function ReviewCard({
  review,
  showTitle = false,
  className,
}: {
  review: Review;
  showTitle?: boolean;
  className?: string;
}) {
  const [liked, setLiked] = useState(false);
  const member = memberById[review.memberId];
  const title = titleById[review.titleId];
  const href = title ? (title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`) : "#";

  return (
    <article className={cn("rounded-xl border border-line bg-panel p-4", className)}>
      <div className="flex items-center gap-2.5">
        <MemberAvatar member={member} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-medium">{member.name}</p>
          <p className="text-[9.5px] text-faint">
            <RelativeTime iso={review.createdAt} />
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

      <p className="mt-3 text-[12px] leading-relaxed text-muted">{review.body}</p>

      <div className="mt-3 flex items-center gap-3 border-t border-line pt-2.5">
        <button
          type="button"
          onClick={() => setLiked((value) => !value)}
          aria-pressed={liked}
          className={cn(
            "inline-flex items-center gap-1.5 text-[10px] transition-colors",
            liked ? "text-accent" : "text-faint hover:text-muted",
          )}
        >
          <ThumbsUp className={cn("size-3", liked && "fill-accent/20")} />
          {review.likes + (liked ? 1 : 0)}
        </button>
        <span className="text-[10px] text-faint/60">·</span>
        <span className="text-[10px] text-faint">Member review</span>
        {review.spoiler && <span className="chip ml-auto">Spoilers</span>}
      </div>
    </article>
  );
}
