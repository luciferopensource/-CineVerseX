"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Cigarette,
  Eye,
  MessageSquareWarning,
  ShieldAlert,
  Skull,
} from "lucide-react";
import type { Title } from "@/lib/types";
import type { ProviderCertification, ProviderKeyword } from "@/lib/server/providers";
import type { TmdbTitleDetail } from "@/lib/server/metadata";
import { memberById, currentMemberId } from "@/lib/fixtures";
import { formatDate } from "@/lib/format";
import { SakugaButton, SakugaCheckbox, SakugaTooltip } from "@/components/sakuga/controls";
import { EmptyState } from "@/components/ui-kit";
import { tmdbTitleUrl } from "./title-scoreboard";

type Severity = "None" | "Mild" | "Moderate" | "Severe";

interface GuideEntry {
  id: string;
  category: string;
  severity: Severity;
  description: string;
  spoiler: boolean;
  memberId: string;
  createdAt: string;
}

const CATEGORIES = [
  { id: "sex", label: "Sex & Nudity", icon: Eye },
  { id: "violence", label: "Violence & Gore", icon: ShieldAlert },
  { id: "profanity", label: "Profanity", icon: MessageSquareWarning },
  { id: "drugs", label: "Alcohol, Drugs & Smoking", icon: Cigarette },
  { id: "frightening", label: "Frightening & Intense Scenes", icon: AlertTriangle },
] as const;

const SEVERITIES: Severity[] = ["None", "Mild", "Moderate", "Severe"];

const STORAGE_KEY = "cineversex:content-guide:v1";

function severityClasses(severity: Severity): string {
  if (severity === "Mild") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  if (severity === "Moderate") return "border-amber-500/30 bg-amber-500/10 text-amber-300";
  if (severity === "Severe") return "border-danger/40 bg-danger/10 text-danger";
  return "border-line bg-panel-2 text-faint";
}

function loadGuide(slug: string): GuideEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, GuideEntry[]>) : {};
    return Array.isArray(parsed[slug]) ? parsed[slug] : [];
  } catch {
    return [];
  }
}

function saveGuide(slug: string, entries: GuideEntry[]) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, GuideEntry[]>) : {};
    parsed[slug] = entries;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Storage is optional; never break the title page.
  }
}

function adultOnly(certification: string): boolean {
  return ["A", "18", "R18+", "NC-17", "X"].includes(certification.trim().toUpperCase());
}

export function ParentsGuide({
  title,
  certifications,
  tmdb,
  keywords,
}: {
  title: Title;
  certifications: ProviderCertification[];
  tmdb: TmdbTitleDetail | null;
  keywords: ProviderKeyword[];
}) {
  const [region, setRegion] = useState("IN");
  const [entries, setEntries] = useState<GuideEntry[]>([]);
  const [category, setCategory] = useState<string>("sex");
  const [severity, setSeverity] = useState<Severity>("None");
  const [description, setDescription] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [revealed, setRevealed] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => setEntries(loadGuide(title.id)), 0);
    return () => window.clearTimeout(timer);
  }, [title.id]);

  const available = useMemo(() => {
    if (certifications.length) return certifications;
    if (title.certification && title.certification !== "NR") {
      return [
        {
          region: "—",
          certification: title.certification,
          releaseDate: title.releaseDate ?? null,
          type: null,
          note: "Provider default; region not supplied",
          source: "TMDB" as const,
        },
      ];
    }
    return [];
  }, [certifications, title.certification, title.releaseDate]);

  const selectedRegion = region;
  const selected =
    available.find((entry) => entry.region === selectedRegion) ?? null;
  const regionalLabel = selected ? `${selected.region} · ${selected.certification}` : "Not available for this region";

  function submitEntry() {
    const entry: GuideEntry = {
      id: `guide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      severity,
      description: description.trim(),
      spoiler,
      memberId: currentMemberId,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...entries];
    setEntries(next);
    saveGuide(title.id, next);
    setDescription("");
    setSpoiler(false);
  }

  function removeEntry(id: string) {
    const next = entries.filter((entry) => entry.id !== id);
    setEntries(next);
    saveGuide(title.id, next);
  }

  const categoryCounts = CATEGORIES.map((item) => ({
    ...item,
    count: entries.filter((entry) => entry.category === item.id).length,
  }));

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">
              <SakugaTooltip text="Regional certificates come from TMDB release dates or TV content ratings. CineVerseX does not convert ratings between countries." label="Official certification source">
                Official age certification
              </SakugaTooltip>
            </p>
            <p className="mt-1 text-[11px] text-faint">
              Actual TMDB regional release/content certification. No universal conversion is applied.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="guide-region" className="text-[9px] uppercase tracking-[0.12em] text-faint">
              Region
            </label>
            <select
              id="guide-region"
              value={selectedRegion}
              onChange={(event) => setRegion(event.target.value)}
              className="rounded-lg border border-line bg-panel-2 px-2.5 py-1.5 text-[10px] text-ink outline-none focus:border-accent"
            >
              {!available.some((entry) => entry.region === "IN") ? (
                <option value="IN">IN — not available</option>
              ) : null}
              {available.length ? (
                available.map((entry) => (
                  <option key={`${entry.region}-${entry.certification}`} value={entry.region}>
                    {entry.region} — {entry.certification}
                  </option>
                ))
              ) : (
                <option value="IN">IN — not available</option>
              )}
            </select>
          </div>
        </div>

        {selected ? (
          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-lg border border-line bg-panel-2 px-4 py-3">
            <div className="grid min-w-[74px] place-items-center rounded-lg border border-line-strong bg-panel px-3 py-2">
              <span className="text-[9px] uppercase tracking-[0.12em] text-faint">{selected.region}</span>
              <span className="mt-0.5 text-[20px] font-semibold tabular text-ink">{selected.certification}</span>
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium">{regionalLabel}</p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-faint">
                Source: {selected.source} · {selected.note?.trim() || "Official regional certificate"}
                {selected.releaseDate ? ` · release ${formatDate(selected.releaseDate)}` : ""}
              </p>
              {adultOnly(selected.certification) ? (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-danger/40 bg-danger/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-danger">
                  <Skull className="size-3" /> Adult content
                </span>
              ) : null}
            </div>
            {tmdb ? (
              <a
                href={tmdbTitleUrl(title) ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto text-[9.5px] text-faint hover:text-accent"
              >
                TMDB source ↗
              </a>
            ) : null}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={<ShieldAlert className="size-4" />}
              title="No regional certification returned"
              description="TMDB did not supply a certificate for the selected region. CineVerseX will not guess a legal age rating."
            />
          </div>
        )}
        <p className="mt-3 text-[9px] text-faint">
          {tmdb?.certifications.length
            ? `${tmdb.certifications.length} regional certificate${tmdb.certifications.length === 1 ? "" : "s"} available from TMDB.`
            : "No regional certification list was returned."}
        </p>
      </section>

      <section className="rounded-xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="eyebrow">CineVerseX community content guide</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
              Member observations, not official IMDb Parents Guide data. These are explicitly
              unverified and do not replace the regional certificate.
            </p>
          </div>
          <span className="rounded-full border border-line px-2 py-1 text-[9px] text-faint">
            {entries.length} contribution{entries.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {categoryCounts.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="rounded-lg border border-line bg-panel-2 px-2.5 py-2">
                <Icon className="size-3.5 text-accent" aria-hidden="true" />
                <p className="mt-1.5 text-[9px] leading-snug text-muted">{item.label}</p>
                <p className="mt-0.5 text-[8.5px] text-faint">{item.count} notes</p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-[160px_130px_1fr]">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-lg border border-line bg-panel-2 px-2.5 py-2 text-[10px] text-ink outline-none focus:border-accent"
            aria-label="Content advisory category"
          >
            {CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <select
            value={severity}
            onChange={(event) => setSeverity(event.target.value as Severity)}
            className="rounded-lg border border-line bg-panel-2 px-2.5 py-2 text-[10px] text-ink outline-none focus:border-accent"
            aria-label="Content advisory severity"
          >
            {SEVERITIES.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Optional note about the scene or content…"
            className="field min-h-[62px] resize-y"
            aria-label="Content advisory description"
            maxLength={280}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <SakugaCheckbox checked={spoiler} onChange={setSpoiler} className="sk-check--sm">
            Contains spoilers
          </SakugaCheckbox>
          <SakugaButton className="sk-btn sk-btn--sm" onPress={submitEntry}>
            Add community note
          </SakugaButton>
        </div>

        {entries.length ? (
          <ul className="mt-4 space-y-2">
            {entries.map((entry) => {
              const label = CATEGORIES.find((item) => item.id === entry.category)?.label ?? entry.category;
              const isRevealed = revealed.includes(entry.id);
              return (
                <li key={entry.id} className="rounded-lg border border-line bg-panel-2 px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[8.5px] font-semibold ${severityClasses(entry.severity)}`}>
                      {entry.severity}
                    </span>
                    <span className="text-[10px] font-medium text-muted">{label}</span>
                    <span className="text-[9px] text-faint">
                      {memberById[entry.memberId as keyof typeof memberById]?.name ?? "Member"} ·{" "}
                      {formatDate(entry.createdAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEntry(entry.id)}
                      className="ml-auto text-[9px] text-faint hover:text-danger"
                    >
                      Remove
                    </button>
                  </div>
                  {entry.description ? (
                    entry.spoiler && !isRevealed ? (
                      <button
                        type="button"
                        onClick={() => setRevealed((current) => [...current, entry.id])}
                        className="mt-2 text-[9.5px] text-accent hover:underline"
                      >
                        Spoiler note — reveal
                      </button>
                    ) : (
                      <p className="mt-2 text-[10.5px] leading-relaxed text-muted">{entry.description}</p>
                    )
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3">
            <EmptyState
              icon={<Eye className="size-4" />}
              title="No community content notes yet"
              description="No severity values are invented here. Add a clearly labelled group observation above if you want one."
            />
          </div>
        )}
      </section>

      <p className="text-[9px] leading-relaxed text-faint">
        IMDb Parents Guide is a separately licensed dataset and is not included in OMDb. CineVerseX
        does not scrape or copy it. Related keywords: {keywords.slice(0, 8).map((keyword) => keyword.name).join(", ") || "none returned"}.
      </p>
    </div>
  );
}
