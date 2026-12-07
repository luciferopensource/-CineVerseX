"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Play, X } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { ProviderVideo } from "@/lib/server/providers";
import { EmptyState } from "@/components/ui-kit";

function youtubeThumbnail(video: ProviderVideo): string | null {
  return video.site.toLowerCase() === "youtube"
    ? `https://i.ytimg.com/vi/${video.key}/hqdefault.jpg`
    : null;
}

export function VideosSection({ videos }: { videos: ProviderVideo[] }) {
  const [playing, setPlaying] = useState<ProviderVideo | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [playing]);

  if (!videos.length) {
    return (
      <EmptyState
        icon={<Play className="size-4" />}
        title="No videos available"
        description="TMDB has no trailers, teasers or featurettes for this title right now."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="eyebrow">Videos &amp; trailers</p>
          <p className="mt-1 text-[11px] text-faint">
            {videos.length} provider video{videos.length === 1 ? "" : "s"} from TMDB
          </p>
        </div>
        <span className="text-[9.5px] text-faint">Official trailers are listed first</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {(showAll ? videos : videos.slice(0, 8)).map((video) => {
          const thumbnail = youtubeThumbnail(video);
          const embeddable = video.site.toLowerCase() === "youtube";
          return (
            <article key={video.id} className="overflow-hidden rounded-xl border border-line bg-panel">
              <button
                type="button"
                onClick={() => {
                  if (embeddable) setPlaying(video);
                }}
                disabled={!embeddable}
                className="group relative block aspect-video w-full overflow-hidden bg-panel-2 disabled:cursor-default"
                aria-label={embeddable ? `Play ${video.name}` : `${video.name} is hosted on ${video.site}`}
              >
                {thumbnail ? (
                  <Image
                    src={thumbnail}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 420px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <span className="grid h-full place-items-center text-[10px] text-faint">
                    {video.site} video
                  </span>
                )}
                <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/15" />
                <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-sm">
                  <Play className="ml-0.5 size-5 fill-current" />
                </span>
                <span className="absolute bottom-2 left-2 rounded-full border border-white/15 bg-black/60 px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-white">
                  {video.type}
                </span>
              </button>
              <div className="p-3.5">
                <p className="line-clamp-2 text-[12px] font-medium">{video.name}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-[9.5px] text-faint">
                  <span>{video.site}</span>
                  {video.publishedAt ? <span>· {formatDate(video.publishedAt)}</span> : null}
                  {video.official ? <span>· Official</span> : null}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {videos.length > 8 ? (
        <div className="flex justify-center border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            className="rounded-full border border-line px-3 py-1.5 text-[10px] font-medium text-muted transition-colors hover:text-accent"
          >
            {showAll ? "Show fewer videos" : `See all ${videos.length} videos`}
          </button>
        </div>
      ) : null}

      {playing ? (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={playing.name}
          onClick={() => setPlaying(null)}
        >
          <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-line bg-black" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white">
              <p className="truncate text-[12px] font-medium">{playing.name}</p>
              <button
                type="button"
                onClick={() => setPlaying(null)}
                aria-label="Close video"
                className="rounded-full border border-white/20 p-1.5 text-white/70 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${playing.key}`}
                title={playing.name}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[9.5px] text-white/50">
              <span>{playing.site} · {playing.type}</span>
              <a
                href={`https://www.youtube.com/watch?v=${playing.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                Player blocked? Open on YouTube
                <ArrowUpRight className="size-3" />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
