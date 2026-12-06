"use client";

import { useEffect, useState } from "react";
import { HelpCircle, Plus, Sparkles, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/format";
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

export function TriviaFaq({ slug }: { slug: string }) {
  const [entries, setEntries] = useState<TriviaEntry[]>([]);
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setEntries(loadTrivia(slug));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [slug]);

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
    saveTrivia(slug, next);
    setDraft("");
  }

  function removeEntry(id: string) {
    const next = entries.filter((entry) => entry.id !== id);
    setEntries(next);
    saveTrivia(slug, next);
  }

  return (
    <div className="space-y-7">
      <section>
        <div className="flex items-center gap-2">
          <Sparkles className="size-3.5 text-accent" />
          <p className="eyebrow">Verified trivia</p>
        </div>
        <div className="mt-3">
          <EmptyState
            icon={<Sparkles className="size-4" />}
            title="No verified trivia yet"
            description="CineVerseX does not scrape IMDb trivia or invent production facts. Add a member note below, or connect a licensed trivia source."
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-panel p-4">
        <div className="flex items-center gap-2">
          <Plus className="size-3.5 text-accent" />
          <p className="eyebrow">Contribute a member note</p>
        </div>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-faint">
          Member notes are stored in this browser only and are labelled as unverified. They are not
          presented as official trivia.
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

      <section>
        <div className="flex items-center gap-2">
          <HelpCircle className="size-3.5 text-accent" />
          <p className="eyebrow">Frequently asked</p>
        </div>
        <div className="mt-3 space-y-2">
          {[
            {
              question: "Where do these ratings come from?",
              answer:
                "IMDb rating and votes come from OMDb, TMDB rating, votes and popularity come from TMDB, and the CineVerseX score is calculated only from group member ratings.",
            },
            {
              question: "Are public reviews the same as friends' reviews?",
              answer:
                "No. Public reviews are TMDB Community Reviews. Friends' reviews are written by CineVerseX members and stay private to the group.",
            },
            {
              question: "Does CineVerseX show an IMDb popularity rank?",
              answer:
                "No. IMDb Meter rank requires a licensed source. CineVerseX shows TMDB Popularity and group activity instead and never invents rank movement.",
            },
          ].map((item) => (
            <details key={item.question} className="rounded-lg border border-line bg-panel px-3 py-2.5">
              <summary className="cursor-pointer text-[11.5px] font-medium">{item.question}</summary>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
