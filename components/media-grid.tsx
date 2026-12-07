"use client";

import { cn } from "@/lib/utils";
import type { Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { MediaCard } from "@/components/media-card";

const densityClasses: Record<number, string> = {
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",
};

export function MediaGrid({
  items,
  className,
  density,
  showStatus = true,
  newTab = false,
}: {
  items: Title[];
  className?: string;
  density?: number;
  showStatus?: boolean;
  newTab?: boolean;
}) {
  const { state } = useDemo();
  const columns = density ?? state.settings.density ?? 5;
  return (
    <div className={cn("grid gap-x-4 gap-y-7 sm:gap-x-5", densityClasses[columns] ?? densityClasses[5], className)}>
      {items.map((title) => (
        <MediaCard key={title.id} title={title} showStatus={showStatus} newTab={newTab} />
      ))}
    </div>
  );
}
