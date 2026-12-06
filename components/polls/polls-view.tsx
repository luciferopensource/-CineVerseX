"use client";

import { useRef, useState } from "react";
import { CalendarDays, Check, Trophy, Vote } from "lucide-react";
import { formatDate } from "@/lib/format";
import { memberById, titleById, titles } from "@/lib/fixtures";
import { isPollOpen, pollCounts } from "@/lib/selectors";
import type { Poll } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import { PollVoteCard } from "@/components/polls/poll-vote-card";
import { SakugaButton, SakugaInput, type SakugaButtonHandle } from "@/components/sakuga/controls";
import { MemberAvatar, Meter, PageHeader, SectionHeader, StatusPill } from "@/components/ui-kit";

function PastPollCard({ poll }: { poll: Poll }) {
  const counts = pollCounts(poll);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const sorted = [...poll.options].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0));
  const winner = sorted[0];

  return (
    <article className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[9.5px] text-faint">
            <CalendarDays className="size-3" />
            Closed {formatDate(poll.closesAt)}
          </div>
          <h3 className="mt-2 text-[13.5px] font-medium tracking-[-0.02em]">{poll.question}</h3>
        </div>
        <StatusPill status="none" label="Closed" />
      </div>

      <div className="mt-4 space-y-2.5">
        {sorted.map((option) => {
          const title = titleById[option.titleId];
          const count = counts[option.id] ?? 0;
          const percent = total ? Math.round((count / total) * 100) : 0;
          return (
            <div key={option.id}>
              <div className="mb-1 flex items-baseline justify-between text-[10.5px]">
                <span className={winner?.id === option.id ? "font-medium text-ink" : "text-muted"}>
                  {title?.title}
                </span>
                <span className="tabular text-faint">{count}</span>
              </div>
              <Meter value={percent} tone={winner?.id === option.id ? "accent" : "lilac"} className="h-1" />
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-[10px] text-faint">
        <Trophy className="size-3 text-gold" />
        <span>
          Winner: <span className="text-muted">{titleById[winner?.titleId ?? ""]?.title}</span>
        </span>
        <span className="text-faint/50">·</span>
        <span>{total} votes</span>
        <span className="ml-auto inline-flex items-center gap-1.5">
          <MemberAvatar member={memberById[poll.createdBy]} size="xs" />
          {memberById[poll.createdBy].name}
        </span>
      </div>
    </article>
  );
}

export function PollsView() {
  const { state, createPoll, currentMemberId } = useDemo();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const active = state.polls.filter((poll) => isPollOpen(poll));
  const past = state.polls.filter((poll) => !isPollOpen(poll));

  const [question, setQuestion] = useState("");
  const [optionA, setOptionA] = useState("dune-part-two");
  const [optionB, setOptionB] = useState("past-lives");
  const [optionC, setOptionC] = useState("");
  const [closesAt, setClosesAt] = useState("2026-12-18");
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chosen = [optionA, optionB, optionC].filter(Boolean);
    const unique = Array.from(new Set(chosen));
    if (!question.trim()) {
      setError("Give the poll a question the group can answer.");
      return;
    }
    if (unique.length < 2) {
      setError("Pick at least two different titles.");
      return;
    }
    setError(null);
    createPoll({
      question,
      titleIds: unique,
      closesAt: new Date(`${closesAt}T20:00:00+05:30`).toISOString(),
    });
    button.current?.done();
    toast("Movie night poll started.");
    setQuestion("");
    setOptionC("");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Movie night"
        title={
          <>
            Settle it with a <span className="editorial text-accent">vote.</span>
          </>
        }
        description="One poll, one vote per member, no filibuster. The winner goes straight into the group's evening plans."
        actions={
          <div className="flex items-center gap-2 text-[10.5px] text-faint">
            <Vote className="size-3.5 text-accent" />
            {active.length} open · {past.length} closed
          </div>
        }
      />

      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <SectionHeader
            title="Open now"
            description={active.length ? "Cast your vote before the deadline." : "No open polls right now."}
          />
          <div className="space-y-3">
            {active.length ? (
              active.map((poll) => (
                <div key={poll.id} className="card p-5">
                  <PollVoteCard poll={poll} />
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-line-strong bg-panel/40 p-6 text-[11.5px] text-faint">
                Nothing open. Start one on the right and the group can vote.
              </div>
            )}
          </div>
        </div>

        <aside>
          <form onSubmit={submit} className="card p-5">
            <p className="eyebrow">Start a poll</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              Any member can put three titles on the ballot.
            </p>

            <div className="mt-4">
              <span className="mb-2 block text-[10.5px] font-medium text-muted">Question</span>
              <SakugaInput
                value={question}
                onValueChange={setQuestion}
                label="Poll question"
                placeholder="Friday night: what do we start?"
                className="sk-input"
              />
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                { label: "Option 1", value: optionA, set: setOptionA },
                { label: "Option 2", value: optionB, set: setOptionB },
                { label: "Option 3 (optional)", value: optionC, set: setOptionC },
              ].map((row) => (
                <label key={row.label} className="block">
                  <span className="mb-1.5 block text-[9.5px] uppercase tracking-[0.12em] text-faint">
                    {row.label}
                  </span>
                  <select
                    value={row.value}
                    onChange={(event) => row.set(event.target.value)}
                    className="field"
                  >
                    <option value="">Nothing selected</option>
                    {titles.map((title) => (
                      <option key={title.id} value={title.id}>
                        {title.title} ({title.year})
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-[9.5px] uppercase tracking-[0.12em] text-faint">
                Closes
              </span>
              <input
                type="date"
                value={closesAt}
                onChange={(event) => setClosesAt(event.target.value)}
                className="field"
              />
            </label>

            {error && (
              <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger">
                {error}
              </p>
            )}

            <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--wide mt-4">
              Put it to the group
            </SakugaButton>

            <p className="mt-3 flex items-center gap-1.5 text-[9.5px] text-faint">
              <Check className="size-3 text-success" />
              You are voting as {memberById[currentMemberId].name}
            </p>
          </form>
        </aside>
      </div>

      <section className="mt-10">
        <SectionHeader
          title="Past verdicts"
          description="The record of what the group actually agreed on."
        />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {past.map((poll) => (
            <PastPollCard key={poll.id} poll={poll} />
          ))}
        </div>
      </section>
    </div>
  );
}
