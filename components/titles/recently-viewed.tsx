"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { formatDate } from "@/lib/format";
import { readRecentViews, type RecentView } from "@/lib/recent-views";
import { EmptyState } from "@/components/ui-kit";

export function RecentlyViewed({ currentTitleId }: { currentTitleId: string }) {
  const { currentMemberId } = useDemo();
  const [items, setItems] = useState<RecentView[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItems(readRecentViews(currentMemberId));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [currentMemberId, currentTitleId]);

  const visible = items.filter((item) => item.id !== currentTitleId).slice(0, 6);

  if (!ready) return null;
  if (!visible.length) {
    return (
      <EmptyState
        icon={<Clock3 className="size-4" />}
        title="Nothing viewed recently"
        description="Recently viewed titles are stored locally for the current member. Open another title to start the list."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {visible.map((item) => {
        const href = item.kind === "movie" ? `/movies/${item.id}` : `/series/${item.id}`;
        return (
          <Link
            key={item.id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="group overflow-hidden rounded-xl border border-line bg-panel transition-colors hover:border-line-strong"
          >
            <span className="relative block aspect-[2/3] overflow-hidden bg-panel-2">
              {item.posterUrl ? (
                <Image
                  src={item.posterUrl}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 45vw, 170px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <span className="grid h-full place-items-center px-2 text-center text-[9px] text-faint">
                  No artwork
                </span>
              )}
            </span>
            <span className="block p-2.5">
              <span className="line-clamp-2 block text-[10.5px] font-medium">{item.title}</span>
              <span className="mt-1 block text-[9px] text-faint">
                {item.year} · viewed {formatDate(item.viewedAt)}
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
