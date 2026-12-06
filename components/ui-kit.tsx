import Link from "next/link";
import { ArrowUpRight, Info, Star } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { initials, ratingLabel } from "@/lib/format";
import type { Member, WatchStatus } from "@/lib/types";
import { MotifMark } from "./poster-art";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-6 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-[33px] font-semibold leading-[1.02] tracking-[-0.045em] text-balance md:text-[46px]">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-muted">{description}</p>
        )}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
}

export function SectionHeader({
  title,
  description,
  href,
  linkLabel = "View all",
  className,
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex items-end justify-between gap-4", className)}>
      <div>
        <h2 className="text-[17px] font-semibold tracking-[-0.025em]">{title}</h2>
        {description && <p className="mt-1 text-[12px] text-faint">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-muted transition-colors hover:text-ink"
        >
          {linkLabel}
          <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  suffix,
  hint,
  icon,
  className,
}: {
  label: string;
  value: ReactNode;
  suffix?: string;
  hint?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("card p-4 md:p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="eyebrow">{label}</span>
        {icon && <span className="text-faint">{icon}</span>}
      </div>
      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="tabular text-[28px] font-medium leading-none tracking-[-0.04em] md:text-[32px]">
          {value}
        </span>
        {suffix && <span className="text-[12px] text-faint">{suffix}</span>}
      </div>
      {hint && <p className="mt-2 text-[11px] text-faint">{hint}</p>}
    </div>
  );
}

const sourceStyles = {
  imdb: { label: "IMDb", color: "var(--gold)" },
  tmdb: { label: "TMDB", color: "var(--tmdb)" },
  cvx: { label: "CineVerseX", color: "var(--accent)" },
};

export function RatingTriplet({
  imdb,
  tmdb,
  cvx,
  count,
  variant = "compact",
  className,
}: {
  imdb: number;
  tmdb: number;
  cvx?: number;
  count?: number;
  variant?: "compact" | "full";
  className?: string;
}) {
  const rows: Array<{ key: keyof typeof sourceStyles; value: number }> = [
    { key: "imdb", value: imdb },
    { key: "tmdb", value: tmdb },
    ...(cvx !== undefined ? [{ key: "cvx" as const, value: cvx }] : []),
  ];

  if (variant === "full") {
    return (
      <div className={cn("grid grid-cols-3 gap-2", className)}>
        {rows.map((row) => {
          const source = sourceStyles[row.key];
          return (
            <div key={row.key} className="rounded-xl border border-line bg-panel-2 px-3 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full" style={{ background: source.color }} />
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-faint">
                  {source.label}
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-1">
                {row.value > 0 ? (
                  <>
                    <span className="tabular text-[19px] font-medium leading-none">
                      {ratingLabel(row.value)}
                    </span>
                    <span className="text-[9px] text-faint">
                      /{row.key === "cvx" ? "5" : "10"}
                    </span>
                  </>
                ) : (
                  <span className="text-[13px] font-medium text-faint">N/A</span>
                )}
              </div>
              {row.key === "cvx" && count ? (
                <p className="mt-1 text-[9px] uppercase tracking-[0.1em] text-faint">
                  {count} rater{count === 1 ? "" : "s"}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)}>
      {rows.map((row) => {
        const source = sourceStyles[row.key];
        return (
          <span
            key={row.key}
            className="inline-flex items-center gap-1.5 text-[11px]"
            title={`${source.label} rating`}
          >
            <span className="size-1.5 rounded-full" style={{ background: source.color }} />
            <span className="tabular font-medium">{ratingLabel(row.value)}</span>
            <span className="text-[9px] uppercase tracking-[0.1em] text-faint">
              {row.key === "cvx" ? "CVX" : source.label}
            </span>
          </span>
        );
      })}
    </div>
  );
}

const avatarSizes = {
  xs: "size-6 text-[8px]",
  sm: "size-8 text-[9px]",
  md: "size-10 text-[11px]",
  lg: "size-14 text-sm",
  xl: "size-24 text-2xl",
} as const;

export function MemberAvatar({
  member,
  size = "md",
  src,
  className,
}: {
  member: Member;
  size?: keyof typeof avatarSizes;
  src?: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border border-white/15",
        avatarSizes[size],
        className,
      )}
      style={
        {
          backgroundColor: member.avatar.bg,
          color: member.avatar.fg,
        } as CSSProperties
      }
      title={member.name}
    >
      <MotifMark artwork={member.avatar} className="opacity-[0.28]" />
      <span className="relative font-semibold tracking-[-0.02em]">{initials(member.name)}</span>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
    </span>
  );
}

const statusStyles: Record<WatchStatus, { label: string; className: string; dot: string }> = {
  watched: {
    label: "Watched",
    className: "border-success/25 bg-success/10 text-success",
    dot: "bg-success",
  },
  watching: {
    label: "Watching",
    className: "border-lilac/25 bg-lilac/10 text-lilac",
    dot: "bg-lilac",
  },
  watchlist: {
    label: "Watchlist",
    className: "border-accent/30 bg-accent/10 text-accent",
    dot: "bg-accent",
  },
  none: {
    label: "Not watched",
    className: "border-line-strong bg-panel-2 text-faint",
    dot: "bg-faint",
  },
};

export function StatusPill({
  status,
  className,
  label,
}: {
  status: WatchStatus;
  className?: string;
  label?: string;
}) {
  const style = statusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[9px] font-semibold uppercase tracking-[0.12em]",
        style.className,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {label ?? style.label}
    </span>
  );
}

export function Stars({
  value,
  size = 13,
  className,
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={cn(
            i < Math.round(value) ? "fill-accent text-accent" : "fill-transparent text-faint/60",
          )}
          strokeWidth={1.6}
        />
      ))}
    </span>
  );
}

export function Meter({
  value,
  max = 100,
  tone = "accent",
  className,
}: {
  value: number;
  max?: number;
  tone?: "accent" | "lilac" | "success" | "gold";
  className?: string;
}) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const tones = {
    accent: "bg-accent",
    lilac: "bg-lilac",
    success: "bg-success",
    gold: "bg-gold",
  } as const;
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-panel-3", className)}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", tones[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-panel/40 px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 grid size-11 place-items-center rounded-full border border-line-strong bg-panel-2 text-muted">
          {icon}
        </div>
      )}
      <h3 className="text-[15px] font-medium tracking-[-0.02em]">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-faint">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-[10.5px] leading-relaxed text-faint">
      <Info className="mt-px size-3 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function GenreChips({ genres, limit }: { genres: string[]; limit?: number }) {
  const list = limit ? genres.slice(0, limit) : genres;
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map((genre) => (
        <span key={genre} className="chip">
          {genre}
        </span>
      ))}
    </div>
  );
}

export function SourceLegend({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-4 text-[9.5px] text-faint", className)}>
      {(Object.keys(sourceStyles) as Array<keyof typeof sourceStyles>).map((key) => (
        <span key={key} className="inline-flex items-center gap-1.5">
          <span className="size-1.5 rounded-full" style={{ background: sourceStyles[key].color }} />
          {sourceStyles[key].label}
        </span>
      ))}
    </div>
  );
}
