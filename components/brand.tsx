import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logomark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-9 shrink-0 place-items-center rounded-[10px] bg-ink text-canvas",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none">
        <path d="M8 5.5v13l10-6.5-10-6.5Z" fill="currentColor" />
      </svg>
      <span className="absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-canvas bg-accent" />
    </span>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-baseline gap-[2px] text-[19px] font-semibold tracking-[-0.045em]", className)}>
      CineVerse
      <span className="text-accent">X</span>
    </span>
  );
}

export function Brand({ href = "/dashboard", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="CineVerseX home">
      <Logomark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <Wordmark />
          <span className="mt-1 text-[8.5px] font-medium uppercase tracking-[0.24em] text-faint">
            A private film club
          </span>
        </span>
      )}
    </Link>
  );
}
