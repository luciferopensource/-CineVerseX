"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Sparkles, X } from "lucide-react";
import { memberById, members, titleById, titles } from "@/lib/fixtures";
import type { MemberId, Recommendation, Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import { PosterArt } from "@/components/poster-art";
import { RelativeTime } from "@/components/relative-time";
import {
  SakugaButton,
  SakugaInput,
  SakugaRadio,
  SakugaSecondaryButton,
  SakugaTabs,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import { EmptyState, MemberAvatar, PageHeader, StatusPill } from "@/components/ui-kit";

function RecommendationCard({ recommendation }: { recommendation: Recommendation }) {
  const { currentMemberId, respondRecommendation } = useDemo();
  const toast = useToast();
  const accept = useRef<SakugaButtonHandle>(null);
  const member = memberById[recommendation.from];
  const title = titleById[recommendation.titleId];
  const incoming = recommendation.to === currentMemberId;

  if (!title) return null;
  const href = title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`;

  return (
    <article className="rounded-xl border border-line bg-panel p-4">
      <div className="flex gap-3">
        <Link href={href} className="aspect-[2/3] w-[54px] shrink-0 overflow-hidden rounded-md border border-line">
          <PosterArt title={title} showMeta={false} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <MemberAvatar member={member} size="xs" />
            <p className="text-[10.5px] text-faint">
              {incoming ? `${member.name} recommends` : `To ${memberById[recommendation.to].name}`}
              {" · "}
              <RelativeTime iso={recommendation.createdAt} />
            </p>
          </div>
          <Link href={href} className="mt-1.5 block truncate text-[13px] font-medium hover:text-accent">
            {title.title}
          </Link>
          {recommendation.note && (
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">“{recommendation.note}”</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {incoming && recommendation.status === "pending" ? (
              <>
                <SakugaButton
                  ref={accept}
                  className="sk-btn sk-btn--sm"
                  onPress={() => {
                    respondRecommendation(recommendation.id, "accepted");
                    accept.current?.done();
                    toast(`${title.title} moved to your watchlist.`);
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5" />
                    Accept
                  </span>
                </SakugaButton>
                <SakugaSecondaryButton
                  className="sk-btn sk-btn--sm"
                  onPress={() => {
                    respondRecommendation(recommendation.id, "seen");
                    toast("Recommendation dismissed.");
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <X className="size-3.5" />
                    Dismiss
                  </span>
                </SakugaSecondaryButton>
              </>
            ) : (
              <StatusPill
                status={recommendation.status === "accepted" ? "watched" : "none"}
                label={
                  recommendation.status === "accepted"
                    ? "Accepted"
                    : recommendation.status === "seen"
                      ? "Seen"
                      : "Waiting"
                }
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function RecommendationsView() {
  const { state, currentMemberId, addRecommendation } = useDemo();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [tab, setTab] = useState("received");
  const [titleQuery, setTitleQuery] = useState("");
  const [titleId, setTitleId] = useState("");
  const [to, setTo] = useState<MemberId>(
    members.find((member) => member.id !== currentMemberId)?.id ?? "arpan",
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get("title");
    if (preset && titleById[preset]) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setTitleId(preset);
      setTitleQuery(titleById[preset].title);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  const others = members.filter((member) => member.id !== currentMemberId);
  const received = state.recommendations
    .filter((recommendation) => recommendation.to === currentMemberId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const sent = state.recommendations
    .filter((recommendation) => recommendation.from === currentMemberId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const list = tab === "received" ? received : sent;

  const matches: Title[] = titleQuery.trim()
    ? titles
        .filter((title) =>
          [title.title, title.director ?? "", ...(title.creators ?? [])]
            .join(" ")
            .toLowerCase()
            .includes(titleQuery.trim().toLowerCase()),
        )
        .slice(0, 4)
    : [];

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!titleId) {
      setError("Search for a title and pick one from the list first.");
      return;
    }
    if (note.trim().length < 5) {
      setError("Add a short note — why should they watch it?");
      return;
    }
    const title = titleById[titleId];
    setError(null);
    addRecommendation({ to, titleId, note });
    button.current?.done();
    toast(`Recommended ${title?.title ?? "title"} to ${memberById[to].name}.`);
    setTitleQuery("");
    setTitleId("");
    setNote("");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Recommendations"
        title={
          <>
            Things a friend <span className="editorial text-accent">insists on.</span>
          </>
        }
        description="Not the shared shelf — a direct note from one member to another. Accepting adds the title to your watchlist."
      />

      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <SakugaTabs
            label="Recommendation lists"
            items={[
              { value: "received", label: `Received ${received.length}` },
              { value: "sent", label: `Sent ${sent.length}` },
            ]}
            selected={tab === "received" ? 0 : 1}
            onSelect={(_, value) => setTab(value)}
          />
          <div className="mt-5 space-y-3">
            {list.length ? (
              list.map((recommendation) => (
                <RecommendationCard key={recommendation.id} recommendation={recommendation} />
              ))
            ) : (
              <EmptyState
                icon={<Sparkles className="size-4" />}
                title={tab === "received" ? "No notes from the group" : "You have not sent one yet"}
                description={
                  tab === "received"
                    ? "When a friend sends a title your way, it will be waiting here."
                    : "Use the form to send something specific to Arpan or Kingsuk."
                }
              />
            )}
          </div>
        </div>

        <aside>
          <form onSubmit={send} className="card p-5">
            <p className="eyebrow">Recommend a title</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              Pick a title, choose who should see it, and add the reason.
            </p>

            <div className="mt-4">
              <span className="mb-2 block text-[10.5px] font-medium text-muted">Title</span>
              <SakugaInput
                value={titleQuery}
                onValueChange={(value) => {
                  setTitleQuery(value);
                  setTitleId("");
                }}
                label="Search for a title to recommend"
                placeholder="Search the catalogue…"
                type="search"
                className="sk-input"
              />
              {matches.length > 0 && !titleId && (
                <ul className="mt-2 space-y-1 rounded-lg border border-line bg-panel-2 p-1.5">
                  {matches.map((title) => (
                    <li key={title.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setTitleId(title.id);
                          setTitleQuery(title.title);
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-panel-3"
                      >
                        <span className="grid size-7 shrink-0 place-items-center rounded bg-canvas text-[9px]">
                          {title.year}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[11px]">{title.title}</span>
                        <span className="text-[9px] text-faint">{title.kind}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {titleId && (
                <p className="mt-2 text-[10px] text-success">
                  Selected: {titleById[titleId]?.title}
                </p>
              )}
            </div>

            <div className="mt-5">
              <span className="mb-2 block text-[10.5px] font-medium text-muted">Send to</span>
              <SakugaRadio
                label="Send recommendation to"
                value={to}
                onChange={(value) => setTo(value as MemberId)}
                options={others.map((member) => ({ value: member.id, label: member.name }))}
              />
            </div>

            <div className="mt-5">
              <label className="flex flex-col gap-2">
                <span className="text-[10.5px] font-medium text-muted">Why this one?</span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="A sentence about why it is their kind of film…"
                  className="field min-h-[92px] resize-y"
                  maxLength={320}
                />
              </label>
            </div>

            {error && (
              <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger">
                {error}
              </p>
            )}

            <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--wide mt-4">
              Send recommendation
            </SakugaButton>
          </form>
        </aside>
      </div>
    </div>
  );
}
