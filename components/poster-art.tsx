import Image from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { Artwork, Title } from "@/lib/types";

function luminance(hex: string): number {
  const value = hex.replace("#", "");
  if (value.length !== 6) return 0;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000;
}

function MotifShape({ artwork }: { artwork: Artwork }) {
  const { motif, fg, accent } = artwork;

  switch (motif) {
    case "sun":
      return (
        <g>
          <circle cx="196" cy="152" r="84" fill={accent} opacity="0.95" />
          <circle cx="196" cy="152" r="104" fill="none" stroke={fg} strokeWidth="1" opacity="0.2" />
          <rect x="0" y="292" width="300" height="2" fill={fg} opacity="0.34" />
          <rect x="0" y="318" width="300" height="1" fill={fg} opacity="0.16" />
          <rect x="0" y="352" width="300" height="1" fill={fg} opacity="0.12" />
          <circle cx="74" cy="372" r="118" fill="none" stroke={fg} strokeWidth="1" opacity="0.1" />
        </g>
      );
    case "rings":
      return (
        <g fill="none">
          <circle cx="150" cy="206" r="128" stroke={fg} strokeWidth="1" opacity="0.14" />
          <circle cx="150" cy="206" r="98" stroke={fg} strokeWidth="1.5" opacity="0.24" />
          <circle cx="150" cy="206" r="66" stroke={accent} strokeWidth="2" opacity="0.85" />
          <circle cx="150" cy="206" r="34" fill={accent} opacity="0.9" stroke="none" />
          <rect x="150" y="40" width="1" height="330" fill={fg} opacity="0.18" />
          <rect x="20" y="206" width="260" height="1" fill={fg} opacity="0.18" />
        </g>
      );
    case "grid":
      return (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={`v${i}`} x={i * 34} y="0" width="1" height="450" fill={fg} opacity="0.13" />
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={`h${i}`} x="0" y={i * 34} width="300" height="1" fill={fg} opacity="0.13" />
          ))}
          <rect x="102" y="204" width="136" height="136" fill={accent} opacity="0.9" />
          <circle cx="170" cy="272" r="30" fill={artwork.bg} />
        </g>
      );
    case "slash":
      return (
        <g>
          <path d="M-20 360 L220 -20 L286 -20 L46 360 Z" fill={fg} opacity="0.12" />
          <path d="M40 470 L300 40 L330 40 L70 470 Z" fill={accent} opacity="0.92" />
          <path d="M-50 300 L120 -30 L150 -30 L-20 300 Z" fill={fg} opacity="0.22" />
          <rect x="0" y="386" width="300" height="1" fill={fg} opacity="0.24" />
        </g>
      );
    case "orbit":
      return (
        <g fill="none">
          <ellipse cx="150" cy="210" rx="122" ry="58" stroke={fg} strokeWidth="1.4" opacity="0.4" transform="rotate(-18 150 210)" />
          <ellipse cx="150" cy="210" rx="122" ry="58" stroke={accent} strokeWidth="1.4" opacity="0.8" transform="rotate(28 150 210)" />
          <circle cx="108" cy="188" r="44" fill={accent} opacity="0.95" stroke="none" />
          <circle cx="214" cy="240" r="16" fill={fg} opacity="0.7" stroke="none" />
          <circle cx="150" cy="210" r="4" fill={fg} stroke="none" />
        </g>
      );
    case "stairs":
      return (
        <g>
          <path d="M0 420 H78 V356 H132 V296 H192 V232 H246 V164 H300" fill="none" stroke={accent} strokeWidth="10" />
          <path d="M0 450 H78 V386 H132 V326 H192 V262 H246 V194 H300" fill="none" stroke={fg} strokeWidth="1" opacity="0.28" />
          <rect x="0" y="0" width="300" height="450" fill="none" />
          <circle cx="246" cy="130" r="26" fill={accent} opacity="0.28" />
        </g>
      );
    case "flame":
      return (
        <g>
          <path d="M150 96 C196 162 218 196 218 244 C218 300 188 336 150 336 C112 336 82 300 82 244 C82 196 104 162 150 96 Z" fill={accent} opacity="0.92" />
          <path d="M150 172 C172 210 182 228 182 254 C182 282 168 300 150 300 C132 300 118 282 118 254 C118 228 128 210 150 172 Z" fill={artwork.bg} opacity="0.72" />
          <circle cx="150" cy="382" r="70" fill="none" stroke={fg} strokeWidth="1" opacity="0.16" />
        </g>
      );
    case "road":
      return (
        <g>
          <path d="M150 120 L10 450 M150 120 L290 450" stroke={fg} strokeWidth="1.2" opacity="0.35" />
          <path d="M150 120 L66 450 M150 120 L234 450" stroke={fg} strokeWidth="1" opacity="0.18" />
          <rect x="0" y="118" width="300" height="2" fill={accent} opacity="0.9" />
          <circle cx="150" cy="118" r="10" fill={accent} />
          <rect x="146" y="300" width="8" height="150" fill={fg} opacity="0.07" />
          <rect x="0" y="404" width="300" height="1" fill={fg} opacity="0.2" />
        </g>
      );
    case "eye":
      return (
        <g>
          <ellipse cx="150" cy="220" rx="116" ry="66" fill="none" stroke={fg} strokeWidth="2" opacity="0.55" />
          <circle cx="150" cy="220" r="46" fill={accent} />
          <circle cx="150" cy="220" r="18" fill={artwork.bg} />
          <circle cx="166" cy="206" r="5" fill={fg} opacity="0.85" />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={30 + i * 40} y="318" width="1" height="26" fill={fg} opacity="0.2" />
          ))}
        </g>
      );
    case "wave":
      return (
        <g fill="none">
          {Array.from({ length: 5 }, (_, i) => (
            <path
              key={i}
              d={`M-20 ${286 + i * 28} Q 60 ${258 + i * 28} 120 ${284 + i * 28} T 250 ${284 + i * 28} T 330 ${278 + i * 28}`}
              stroke={i === 1 ? accent : fg}
              strokeWidth={i === 1 ? 2.4 : 1}
              opacity={i === 1 ? 0.9 : 0.26}
            />
          ))}
          <circle cx="232" cy="132" r="40" fill={accent} opacity="0.28" stroke="none" />
        </g>
      );
    case "arch":
      return (
        <g fill="none">
          <path d="M52 392 V236 C52 168 96 124 150 124 C204 124 248 168 248 236 V392" stroke={fg} strokeWidth="2" opacity="0.55" />
          <path d="M86 392 V244 C86 196 114 162 150 162 C186 162 214 196 214 244 V392" stroke={accent} strokeWidth="8" />
          <rect x="0" y="392" width="300" height="1" fill={fg} opacity="0.3" />
          <circle cx="150" cy="80" r="18" fill={accent} opacity="0.45" />
        </g>
      );
    case "blocks":
      return (
        <g>
          {Array.from({ length: 18 }, (_, i) => {
            const col = i % 6;
            const row = Math.floor(i / 6);
            const on = (row + col) % 4 === 0;
            return (
              <rect
                key={i}
                x={22 + col * 44}
                y={156 + row * 44}
                width="36"
                height="36"
                fill={on ? accent : fg}
                opacity={on ? 0.9 : 0.14}
              />
            );
          })}
          <rect x="0" y="136" width="300" height="1" fill={fg} opacity="0.3" />
        </g>
      );
    case "tunnel":
      return (
        <g fill="none">
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={22 + i * 20}
              y={94 + i * 26}
              width={256 - i * 40}
              height={330 - i * 52}
              rx={12 + i * 6}
              stroke={i === 4 ? accent : fg}
              strokeWidth={i === 4 ? 2 : 1}
              opacity={i === 4 ? 0.9 : 0.26 - i * 0.03}
            />
          ))}
          <circle cx="150" cy="222" r="6" fill={accent} />
          <rect x="0" y="420" width="300" height="1" fill={fg} opacity="0.2" />
        </g>
      );
    case "horizon":
      return (
        <g>
          <circle cx="150" cy="318" r="150" fill={accent} opacity="0.85" />
          <circle cx="150" cy="318" r="190" fill="none" stroke={fg} strokeWidth="1" opacity="0.24" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="0" y={318 - i * 22} width="300" height="1" fill={fg} opacity={0.3 - i * 0.05} />
          ))}
          <rect x="0" y="318" width="300" height="2" fill={artwork.bg} opacity="0.5" />
        </g>
      );
    case "split":
      return (
        <g>
          <rect x="176" y="0" width="124" height="450" fill={accent} opacity="0.9" />
          <circle cx="176" cy="210" r="74" fill={fg} opacity="0.92" />
          <circle cx="176" cy="210" r="74" fill="none" stroke={artwork.bg} strokeWidth="2" opacity="0.35" />
          <circle cx="176" cy="210" r="30" fill={artwork.bg} />
          <rect x="48" y="88" width="1" height="274" fill={fg} opacity="0.35" />
          <rect x="30" y="88" width="52" height="1" fill={fg} opacity="0.35" />
        </g>
      );
    case "dots":
      return (
        <g>
          {Array.from({ length: 8 }, (_, col) =>
            Array.from({ length: 12 }, (_, row) => {
              const dist = Math.hypot(col - 5, row - 6);
              const r = Math.max(1, 10 - dist * 0.9);
              return (
                <circle
                  key={`${col}-${row}`}
                  cx={38 + col * 32}
                  cy={56 + row * 32}
                  r={r}
                  fill={dist < 3.5 ? accent : fg}
                  opacity={dist < 3.5 ? 0.92 : 0.22}
                />
              );
            }),
          )}
        </g>
      );
    case "halo":
      return (
        <g fill="none">
          <circle cx="150" cy="196" r="92" stroke={accent} strokeWidth="9" opacity="0.9" />
          <circle cx="150" cy="196" r="118" stroke={fg} strokeWidth="1" opacity="0.24" />
          <rect x="150" y="322" width="1" height="88" fill={fg} opacity="0.35" />
          <circle cx="150" cy="196" r="16" fill={fg} opacity="0.7" stroke="none" />
        </g>
      );
    case "bars":
      return (
        <g>
          {Array.from({ length: 11 }, (_, i) => {
            const height = 58 + ((i * 47) % 210);
            return (
              <rect
                key={i}
                x={18 + i * 25}
                y={400 - height}
                width="13"
                height={height}
                fill={i === 4 || i === 8 ? accent : fg}
                opacity={i === 4 || i === 8 ? 0.92 : 0.2}
              />
            );
          })}
          <rect x="0" y="400" width="300" height="2" fill={fg} opacity="0.45" />
        </g>
      );
    default:
      return null;
  }
}

export function MotifMark({
  artwork,
  className,
}: {
  artwork: Artwork;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 300 450"
      preserveAspectRatio="xMidYMid slice"
      className={cn("absolute inset-0 h-full w-full", className)}
      aria-hidden="true"
    >
      <rect width="300" height="450" fill={artwork.bg} />
      <MotifShape artwork={artwork} />
    </svg>
  );
}

export function PosterArt({
  title,
  className,
  showMeta = true,
}: {
  title: Title;
  className?: string;
  showMeta?: boolean;
}) {
  const { artwork } = title;

  if (title.posterUrl) {
    return (
      <div className={cn("poster h-full w-full", className)}>
        <Image
          src={title.posterUrl}
          alt={`${title.title} poster`}
          fill
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 24vw, 220px"
          className="object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}
        />
      </div>
    );
  }

  const light = luminance(artwork.bg) > 132;
  const length = title.title.length;
  const size = length > 30 ? 9 : length > 22 ? 11 : length > 14 ? 13 : 15.5;
  const align =
    artwork.align === "top"
      ? "justify-start pt-[9%]"
      : artwork.align === "center"
        ? "justify-center py-[12%]"
        : "justify-end pb-[9%]";

  const style = {
    "--poster-bg": artwork.bg,
    "--poster-fg": artwork.fg,
    "--poster-accent": artwork.accent,
  } as CSSProperties;

  return (
    <div className={cn("poster h-full w-full", className)} style={style}>
      <MotifMark artwork={artwork} />
      {!light && <div className="poster-scrim" />}
      {light && <div className="poster-topscrim opacity-40" />}
      <div className={cn("absolute inset-0 flex flex-col px-[8%]", align)}>
        {showMeta && (
          <div className="flex items-center gap-2 text-[7.5px] font-semibold uppercase tracking-[0.22em] opacity-80">
            <span>{title.year}</span>
            <span className="h-px w-4 bg-current opacity-60" />
            <span>{title.kind === "movie" ? "Film" : "Series"}</span>
          </div>
        )}
        <h3 className="poster-title mt-[5%]" style={{ fontSize: `${size}cqw` }}>
          {title.title.split(":").map((part, index) => (
            <span key={part} className="block">
              {part.trim()}
              {index === 0 && title.title.includes(":") ? "" : ""}
            </span>
          ))}
        </h3>
        {showMeta && (
          <p className="mt-[4%] text-[7px] font-medium uppercase tracking-[0.18em] opacity-70">
            {title.genres.slice(0, 2).join(" · ")}
          </p>
        )}
      </div>
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}
      />
    </div>
  );
}
