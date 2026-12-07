"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProviderGallery, ProviderGalleryImage } from "@/lib/server/providers";
import { EmptyState } from "@/components/ui-kit";

type Filter = "all" | ProviderGalleryImage["type"];

export function PhotoGallery({ gallery }: { gallery: ProviderGallery | null }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<number | null>(null);

  const images = useMemo(
    () => (filter === "all" ? gallery?.images ?? [] : (gallery?.images ?? []).filter((image) => image.type === filter)),
    [filter, gallery],
  );
  const shownCounts = useMemo(
    () => ({
      poster: (gallery?.images ?? []).filter((image) => image.type === "poster").length,
      backdrop: (gallery?.images ?? []).filter((image) => image.type === "backdrop").length,
      logo: (gallery?.images ?? []).filter((image) => image.type === "logo").length,
    }),
    [gallery],
  );

  useEffect(() => {
    if (active === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((current) => (current === null ? null : (current + 1) % images.length));
      if (event.key === "ArrowLeft") setActive((current) => (current === null ? null : (current - 1 + images.length) % images.length));
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [active, images.length]);

  if (!gallery || !gallery.images.length) {
    return (
      <EmptyState
        icon={<ImageOff className="size-4" />}
        title="No photos available"
        description="TMDB has no posters, backdrops or logos for this title right now."
      />
    );
  }

  const current = active !== null ? images[active] : null;
  const counts = gallery.counts;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="eyebrow">Photos</p>
          <p className="mt-1 text-[11px] text-faint">
            {counts.posters} posters · {counts.backdrops} backdrops · {counts.logos} logos from TMDB
          </p>
          <p className="mt-0.5 text-[9px] text-faint/70">
            Showing the top {gallery.images.length} provider images.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            ["all", `All ${gallery.images.length}`],
            ["poster", `Posters ${shownCounts.poster}`],
            ["backdrop", `Backdrops ${shownCounts.backdrop}`],
            ["logo", `Logos ${shownCounts.logo}`],
          ] as [Filter, string][]).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[9px] font-medium transition-colors",
                filter === value
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-line text-faint hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActive(index)}
            className={cn(
              "group relative overflow-hidden rounded-lg border border-line bg-panel-2",
              image.type === "backdrop" ? "aspect-video" : image.type === "logo" ? "aspect-[2/1]" : "aspect-[2/3]",
            )}
            aria-label={`Open ${image.type} ${index + 1}`}
          >
            <Image
              src={image.url}
              alt=""
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
              className={cn("transition-transform duration-500 group-hover:scale-[1.02]", image.type === "logo" ? "object-contain p-4" : "object-cover")}
            />
            <span className="absolute left-1.5 top-1.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[7.5px] uppercase tracking-[0.1em] text-white/80">
              {image.type}
            </span>
          </button>
        ))}
      </div>

      {current ? (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-black/90 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 rounded-full border border-white/20 p-2 text-white/70 hover:text-white"
          >
            <X className="size-4" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setActive((value) => (value === null ? null : (value - 1 + images.length) % images.length));
            }}
            aria-label="Previous photo"
            className="absolute left-3 rounded-full border border-white/20 bg-black/40 p-2 text-white/70 hover:text-white"
          >
            <ChevronLeft className="size-5" />
          </button>
          <div className="max-h-[85vh] max-w-[92vw]" onClick={(event) => event.stopPropagation()}>
            <Image
              src={current.url}
              alt=""
              width={Math.max(1, current.width)}
              height={Math.max(1, current.height)}
              sizes="92vw"
              className="max-h-[85vh] w-auto rounded-lg object-contain"
            />
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setActive((value) => (value === null ? null : (value + 1) % images.length));
            }}
            aria-label="Next photo"
            className="absolute right-3 rounded-full border border-white/20 bg-black/40 p-2 text-white/70 hover:text-white"
          >
            <ChevronRight className="size-5" />
          </button>
          <p className="absolute bottom-4 text-[10px] text-white/50">
            {(active ?? 0) + 1} / {images.length} · {current.type}
            {current.language ? ` · ${current.language}` : ""}
            {current.width && current.height ? ` · ${current.width}×${current.height}` : ""}
          </p>
        </div>
      ) : null}
    </div>
  );
}
