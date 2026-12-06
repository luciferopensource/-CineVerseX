import Link from "next/link";
import { ArrowLeft, Clapperboard } from "lucide-react";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line" />
        <div className="absolute left-1/2 top-1/2 size-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line" />
        <div className="absolute left-1/2 top-1/2 size-[200px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/20" />
      </div>
      <div className="relative w-full max-w-md text-center">
        <div className="mb-8 flex justify-center">
          <Brand href="/dashboard" />
        </div>
        <p className="eyebrow">404 · Not in this cut</p>
        <h1 className="display mt-4 text-[64px] leading-[0.88] md:text-[84px]">
          Scene
          <br />
          missing.
        </h1>
        <p className="mt-4 text-[12.5px] leading-relaxed text-muted">
          That title is not on the shelf, or the reel was misfiled. The rest of the
          library is exactly where you left it.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 text-[11px] font-semibold text-canvas"
          >
            <ArrowLeft className="size-3.5" />
            Back to the dashboard
          </Link>
          <Link
            href="/movies"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-4 py-2.5 text-[11px] font-medium text-muted hover:text-ink"
          >
            <Clapperboard className="size-3.5" />
            Open the film shelf
          </Link>
        </div>
      </div>
    </main>
  );
}
