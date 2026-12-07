import type { MemberId, Title } from "@/lib/types";

export interface RecentView {
  id: string;
  title: string;
  kind: "movie" | "series";
  year: number;
  posterUrl: string | null;
  viewedAt: string;
}

const KEY = "cineversex:recently-viewed:v1";

function storageKey(memberId: MemberId): string {
  return `${KEY}:${memberId}`;
}

export function readRecentViews(memberId: MemberId): RecentView[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(memberId));
    const parsed = raw ? (JSON.parse(raw) as RecentView[]) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function recordRecentView(title: Title, memberId: MemberId): void {
  if (typeof window === "undefined") return;
  try {
    const current = readRecentViews(memberId).filter((entry) => entry.id !== title.id);
    const next: RecentView[] = [
      {
        id: title.id,
        title: title.title,
        kind: title.kind,
        year: title.year,
        posterUrl: title.posterUrl ?? null,
        viewedAt: new Date().toISOString(),
      },
      ...current,
    ].slice(0, 10);
    window.localStorage.setItem(storageKey(memberId), JSON.stringify(next));
  } catch {
    // Recently viewed is a convenience, never a page-breaking dependency.
  }
}
