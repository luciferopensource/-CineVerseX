"use client";

import Link from "next/link";
import { ArrowUpRight, Layers, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/components/demo-provider";
import type { Title } from "@/lib/types";
import { TitleActions } from "./title-actions";

export function TitleSidebar({ title, className }: { title: Title; className?: string }) {
  const { state } = useDemo();
  const collections = state.collections.filter((collection) => collection.titleIds.includes(title.id));

  return (
    <aside className={cn("space-y-4", className)}>
      <TitleActions title={title} />

      <div className="card hidden p-4 lg:block">
        <p className="eyebrow">In collections</p>
        {collections.length ? (
          <ul className="mt-3 space-y-2">
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link
                  href="/collections"
                  className="flex items-center gap-2 text-[11.5px] text-muted transition-colors hover:text-ink"
                >
                  <Layers className="size-3.5 text-faint" />
                  <span className="truncate">{collection.name}</span>
                  <ArrowUpRight className="ml-auto size-3 text-faint" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[11px] leading-relaxed text-faint">
            Not in a collection yet. Collections are a good place for a themed run.
          </p>
        )}
        <Link href="/collections" className="mt-3 inline-block text-[10.5px] font-medium text-accent">
          Manage collections
        </Link>
      </div>

      <div className="card hidden p-4 lg:block">
        <p className="flex items-center gap-1.5 text-[11px] font-medium">
          <Sparkles className="size-3.5 text-accent" />
          Recommend it
        </p>
        <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
          Send this title to Arpan or Kingsuk with a note about why it is worth their evening.
        </p>
        <Link
          href={`/recommendations?title=${title.id}`}
          className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-medium text-accent"
        >
          Recommend to a friend
          <ArrowUpRight className="size-3" />
        </Link>
      </div>
    </aside>
  );
}
