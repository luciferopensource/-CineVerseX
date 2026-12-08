"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ClipboardList, X } from "lucide-react";
import { currentMemberId, memberById } from "@/lib/fixtures";
import { formatDate } from "@/lib/format";
import { SakugaButton } from "@/components/sakuga/controls";
import { EmptyState } from "@/components/ui-kit";

type ContributionStatus = "pending" | "approved" | "rejected";

interface Contribution {
  id: string;
  field: string;
  proposed: string;
  source: string;
  status: ContributionStatus;
  contributorId: string;
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

const STORAGE_KEY = "cineversex:contributions:v1";

const FIELDS = [
  "Title information",
  "Cast member",
  "Crew credit",
  "Character name",
  "Trivia",
  "Content advisory",
  "Image source",
  "Other correction",
];

function loadContributions(slug: string): Contribution[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Contribution[]>) : {};
    return Array.isArray(parsed[slug]) ? parsed[slug] : [];
  } catch {
    return [];
  }
}

function saveContributions(slug: string, items: Contribution[]) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Contribution[]>) : {};
    parsed[slug] = items;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Private-mode storage failures must never break the page.
  }
}

export function Contributions({ slug }: { slug: string }) {
  const [items, setItems] = useState<Contribution[]>([]);
  const [field, setField] = useState(FIELDS[0]);
  const [proposed, setProposed] = useState("");
  const [source, setSource] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItems(loadContributions(slug));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [slug]);

  const isOwner = currentMemberId === "lucifer";
  const pendingCount = useMemo(() => items.filter((item) => item.status === "pending").length, [items]);

  function submit() {
    if (!proposed.trim() || !source.trim()) return;
    const next = [
      {
        id: `contribution-${Date.now()}`,
        field,
        proposed: proposed.trim(),
        source: source.trim(),
        status: "pending" as const,
        contributorId: currentMemberId,
        createdAt: new Date().toISOString(),
      },
      ...items,
    ];
    setItems(next);
    saveContributions(slug, next);
    setProposed("");
    setSource("");
  }

  function review(id: string, status: "approved" | "rejected") {
    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            reviewedBy: currentMemberId,
            reviewedAt: new Date().toISOString(),
          }
        : item,
    );
    setItems(next);
    saveContributions(slug, next);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="eyebrow">Contribute a correction</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
              Suggestions are stored separately and never overwrite provider metadata. The owner can
              review them as owner.
            </p>
          </div>
          <span className="rounded-full border border-line px-2 py-1 text-[9px] text-faint">
            {pendingCount} pending
          </span>
        </div>

        <div className="mt-3 grid gap-2 md:grid-cols-[170px_1fr]">
          <select
            value={field}
            onChange={(event) => setField(event.target.value)}
            className="rounded-lg border border-line bg-panel-2 px-2.5 py-2 text-[10px] text-ink outline-none focus:border-accent"
            aria-label="Correction field"
          >
            {FIELDS.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
          <input
            value={source}
            onChange={(event) => setSource(event.target.value)}
            className="field"
            placeholder="Evidence URL or source (required)"
            aria-label="Correction evidence source"
          />
        </div>
        <textarea
          value={proposed}
          onChange={(event) => setProposed(event.target.value)}
          className="field mt-2 min-h-[74px] resize-y"
          placeholder="Proposed correction or missing data…"
          aria-label="Proposed correction"
          maxLength={600}
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-[9px] text-faint">Requires a source before submission.</p>
          <SakugaButton
            className="sk-btn sk-btn--sm"
            disabled={!proposed.trim() || !source.trim()}
            onPress={submit}
          >
            Submit for review
          </SakugaButton>
        </div>
      </div>

      {!ready || !items.length ? (
        <EmptyState
          icon={<ClipboardList className="size-4" />}
          title="No contributions yet"
          description="Suggestions will appear here with their pending or reviewed status. Provider metadata stays untouched."
        />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="rounded-xl border border-line bg-panel p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">{item.field}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.08em] ${
                    item.status === "approved"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : item.status === "rejected"
                        ? "border-danger/30 bg-danger/10 text-danger"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                  }`}
                >
                  {item.status}
                </span>
                <span className="text-[9px] text-faint">
                  {memberById[item.contributorId as keyof typeof memberById]?.name ?? item.contributorId} ·{" "}
                  {formatDate(item.createdAt)}
                </span>
                {isOwner && item.status === "pending" ? (
                  <span className="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => review(item.id, "approved")}
                      className="inline-flex items-center gap-1 text-[9px] text-emerald-300 hover:underline"
                    >
                      <Check className="size-3" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => review(item.id, "rejected")}
                      className="inline-flex items-center gap-1 text-[9px] text-danger hover:underline"
                    >
                      <X className="size-3" /> Reject
                    </button>
                  </span>
                ) : null}
              </div>
              <p className="mt-2 whitespace-pre-line text-[11px] leading-relaxed text-muted">{item.proposed}</p>
              <p className="mt-1.5 break-all text-[9px] text-faint">Source: {item.source}</p>
              {item.reviewedBy ? (
                <p className="mt-1 text-[9px] text-faint">
                  Reviewed by {memberById[item.reviewedBy as keyof typeof memberById]?.name ?? item.reviewedBy}
                  {item.reviewedAt ? ` · ${formatDate(item.reviewedAt)}` : ""}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
