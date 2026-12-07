"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Film,
  HelpCircle,
  Link2,
  Music2,
  Plus,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import type { Title } from "@/lib/types";
import { formatDate, languageLabel } from "@/lib/format";
import { currentMemberId, memberById } from "@/lib/fixtures";
import { SakugaButton } from "@/components/sakuga/controls";
import { EmptyState } from "@/components/ui-kit";

interface TriviaEntry {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

const STORAGE_KEY = "cineversex:trivia:v1";

function loadTrivia(slug: string): TriviaEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, TriviaEntry[]>) : {};
    return Array.isArray(parsed[slug]) ? parsed[slug] : [];
  } catch {
    return [];
  }
}

function saveTrivia(slug: string, entries: TriviaEntry[]) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, TriviaEntry[]>) : {};
    parsed[slug] = entries;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Private-mode storage failures must never break the page.
  }
}

function EmptySection({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
    />
  );
}

export function TriviaFaq({
  title,
  soundtrackComposer,
}: {
  title: Title;
  soundtrackComposer?: string | null;
}) {
  const [entries, setEntries] = useState<TriviaEntry[]>([]);
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setEntries(loadTrivia(title.id));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [title.id]);

  function addEntry() {
    const text = draft.trim();
    if (!text) return;
    const next = [
      {
        id: `${Date.now()}`,
        text,
        author: memberById[currentMemberId].name,
        createdAt: new Date().toISOString(),
      },
      ...entries,
    ];
    setEntries(next);
    saveTrivia(title.id, next);
    setDraft("");
  }

  function removeEntry(id: string) {
    const next = entries.filter((entry) => entry.id !== id);
    setEntries(next);
    saveTrivia(title.id, next);
  }

  const faq = useMemo(() => {
    const items = [
      {
        question: "When was this title released?",
        answer: title.releaseDate
          ? `${title.releaseDate}${title.kind === "series" ? " (first air date)" : ""}.`
          : `${title.year}${title.kind === "series" ? " (first air year)" : ""}.`,
        source: "TMDB",
      },
      {
        question: "Who directed or created it?",
        answer:
          title.kind === "movie"
            ? title.director ?? "A director was not returned by the provider."
            : title.creators?.length
              ? title.creators.join(", ")
              : "Creator information was not returned by the provider.",
        source: "TMDB",
      },
      {
        question: "Who wrote it?",
        answer: title.writers?.length
          ? title.writers.join(", ")
          : "Writer information was not returned by the provider.",
        source: "TMDB",
      },
      {
        question: title.kind === "movie" ? "What is the runtime?" : "How many episodes are listed?",
        answer:
          title.kind === "movie"
            ? title.runtime
              ? `${title.runtime} minutes.`
              : "Runtime was not returned."
            : `${title.seasons?.length ?? 0} season(s), ${title.seasons?.reduce((sum, season) => sum + season.episodes.length, 0) ?? 0} episode(s) in the current provider record.`,
        source: "TMDB",
      },
      {
        question: "What is the official content rating?",
        answer: title.certification && title.certification !== "NR"
          ? `${title.certification}. See the Parents Guide for region-specific certificates.`
          : "No certificate was returned for the default region. See the Parents Guide for available regional data.",
        source: "TMDB",
      },
      {
        question: "Which country and language?",
        answer: `${title.country || "Country not returned"} · ${languageLabel(title.originalLanguage || title.language)}.`,
        source: "TMDB",
      },
      {
        question: "Which genres does it belong to?",
        answer: title.genres.length ? title.genres.join(", ") : "Genres were not returned.",
        source: "TMDB",
      },
    ];
    if (title.kind === "series") {
      items.push({
        question: "How many seasons are available?",
        answer: `${title.seasons?.length ?? 0} season(s) in the current provider record.`,
        source: "TMDB / TVDB",
      });
    }
    return items;
  }, [title]);

  return (
    <div className="space-y-7">
      <section>
        <div className="flex items-center gap-2">
          <Sparkles className="size-3.5 text-accent" />
          <p className="eyebrow">Did you know — verified trivia</p>
        </div>
        <div className="mt-3">
          <EmptySection
            icon={<Sparkles className="size-4" />}
            title="No licensed verified trivia feed"
            description="IMDb Trivia is a separately licensed dataset. CineVerseX does not scrape or invent production facts. Add a member note below, clearly labelled unverified."
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-panel p-4">
        <div className="flex items-center gap-2">
          <Plus className="size-3.5 text-accent" />
          <p className="eyebrow">CineVerseX member note</p>
        </div>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-faint">
          Stored in this browser only. Member notes are not presented as verified trivia or as
          official IMDb data.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            className="field"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") addEntry();
            }}
            placeholder="Add a production note or source-backed fact…"
            aria-label="Member trivia note"
            maxLength={280}
          />
          <SakugaButton className="sk-btn sk-btn--sm shrink-0" disabled={!draft.trim()} onPress={addEntry}>
            Add note
          </SakugaButton>
        </div>

        {ready && entries.length ? (
          <ul className="mt-4 space-y-2">
            {entries.map((entry) => (
              <li key={entry.id} className="rounded-lg border border-line bg-panel-2 px-3 py-2.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11.5px] leading-relaxed text-muted">{entry.text}</p>
                  <button
                    type="button"
                    onClick={() => removeEntry(entry.id)}
                    aria-label="Delete member note"
                    className="shrink-0 text-faint hover:text-danger"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <p className="mt-1.5 text-[9px] text-faint">
                  {entry.author} · {formatDate(entry.createdAt)} · member note, unverified
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center gap-2">
            <TriangleAlert className="size-3.5 text-accent" />
            <p className="eyebrow">Goofs</p>
          </div>
          <div className="mt-3">
            <EmptySection
              icon={<TriangleAlert className="size-4" />}
              title="No verified goofs feed"
              description="IMDb Goofs are separately licensed. No continuity or factual errors are invented here."
            />
          </div>
        </section>

        <section className="rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center gap-2">
            <BookOpen className="size-3.5 text-accent" />
            <p className="eyebrow">Quotes</p>
          </div>
          <div className="mt-3">
            <EmptySection
              icon={<BookOpen className="size-4" />}
              title="No licensed quote records"
              description="CineVerseX does not reproduce substantial copyrighted dialogue. Use the official provider links for source material."
            />
          </div>
        </section>

        <section className="rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center gap-2">
            <Link2 className="size-3.5 text-accent" />
            <p className="eyebrow">Connections</p>
          </div>
          <div className="mt-3">
            <EmptySection
              icon={<Link2 className="size-4" />}
              title="Connections unavailable"
              description="No verified sequel, franchise or cross-media connection dataset is connected."
            />
          </div>
        </section>

        <section className="rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center gap-2">
            <Music2 className="size-3.5 text-accent" />
            <p className="eyebrow">Soundtracks</p>
          </div>
          {soundtrackComposer ? (
            <p className="mt-3 text-[11.5px] text-muted">
              Original music composer from provider crew credits:{" "}
              <span className="text-ink">{soundtrackComposer}</span>. A verified track list is not
              provided by the configured APIs.
            </p>
          ) : (
            <div className="mt-3">
              <EmptySection
                icon={<Music2 className="size-4" />}
                title="No soundtrack metadata"
                description="The configured providers did not return a verified composer or track list."
              />
            </div>
          )}
        </section>
      </div>

      <section>
        <div className="flex items-center gap-2">
          <HelpCircle className="size-3.5 text-accent" />
          <p className="eyebrow">FAQ — sourced answers</p>
        </div>
        <div className="mt-3 space-y-2">
          {faq.map((item) => (
            <details key={item.question} className="rounded-lg border border-line bg-panel px-3 py-2.5">
              <summary className="cursor-pointer text-[11.5px] font-medium">{item.question}</summary>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">{item.answer}</p>
              <p className="mt-1.5 text-[8.5px] uppercase tracking-[0.1em] text-faint">Source: {item.source}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-panel p-4">
        <div className="flex items-center gap-2">
          <Film className="size-3.5 text-accent" />
          <p className="eyebrow">Data policy</p>
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
          IMDb Trivia, Goofs, Quotes, Connections, Parents Guide and upstream review feeds are
          separately licensed data offerings. They are not included in a normal OMDb key and are not
          scraped by CineVerseX. Where a source is unavailable, the section stays empty rather than
          showing generated facts.
        </p>
      </section>
    </div>
  );
}
