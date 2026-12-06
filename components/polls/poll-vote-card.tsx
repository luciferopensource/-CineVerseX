"use client";

import { useRef, useState } from "react";
import { Check, Clock, Vote } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { memberById, titleById } from "@/lib/fixtures";
import { isPollOpen, pollCounts } from "@/lib/selectors";
import type { Poll } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import { SakugaButton, SakugaRadio, type SakugaButtonHandle } from "@/components/sakuga/controls";
import { MemberAvatar, Meter, StatusPill } from "@/components/ui-kit";

export function PollVoteCard({ poll, compact = false }: { poll: Poll; compact?: boolean }) {
  const { currentMemberId, votePoll } = useDemo();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const myVote = poll.votes[currentMemberId];
  const [selected, setSelected] = useState<string | null>(null);
  const choice = selected ?? myVote ?? "";
  const counts = pollCounts(poll);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const open = isPollOpen(poll);
  const winner = [...poll.options].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0))[0];

  function submit() {
    if (!choice) {
      toast("Pick one title before voting.");
      return;
    }
    if (!open) return;
    votePoll(poll.id, choice);
    button.current?.done();
    toast("Vote locked in.");
  }

  return (
    <div className={cn("flex flex-col", compact ? "gap-3" : "gap-4")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Vote className="size-3.5 text-accent" />
            <span className="eyebrow">Movie night poll</span>
          </div>
          <h3 className={cn("mt-2 font-medium tracking-[-0.02em]", compact ? "text-[14px]" : "text-[17px]")}>
            {poll.question}
          </h3>
        </div>
        <StatusPill
          status={open ? "watchlist" : "watched"}
          label={open ? "Open" : "Closed"}
          className="shrink-0"
        />
      </div>

      <div className="flex items-center gap-2 text-[10.5px] text-faint">
        <Clock className="size-3" />
        {open ? "Closes" : "Closed"} {formatDate(poll.closesAt)}
        <span className="text-faint/50">·</span>
        {total} vote{total === 1 ? "" : "s"} cast
      </div>

      <SakugaRadio
        label={poll.question}
        name={`poll-${poll.id}`}
        value={choice}
        onChange={(value) => setSelected(value)}
        disabled={!open}
        options={poll.options.map((option) => {
          const title = titleById[option.titleId];
          return {
            value: option.id,
            label: `${title?.title ?? "Unknown"} · ${title?.year ?? ""}`,
          };
        })}
      />

      {myVote && (
        <p className="flex items-center gap-1.5 text-[10.5px] text-success">
          <Check className="size-3" />
          You voted for {titleById[poll.options.find((o) => o.id === myVote)?.titleId ?? ""]?.title}
        </p>
      )}

      <div className="mt-1 space-y-2.5">
        {poll.options.map((option) => {
          const title = titleById[option.titleId];
          const count = counts[option.id] ?? 0;
          const percent = total ? Math.round((count / total) * 100) : 0;
          return (
            <div key={option.id}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-[11px]">
                <span className={cn("truncate", winner?.id === option.id && open ? "font-medium text-ink" : "text-muted")}>
                  {title?.title}
                </span>
                <span className="tabular shrink-0 text-faint">{count}</span>
              </div>
              <Meter value={percent} tone={winner?.id === option.id ? "accent" : "lilac"} className="h-1" />
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1.5">
          {Object.entries(poll.votes).map(([member, vote]) => {
            if (!vote) return null;
            const person = memberById[member as keyof typeof memberById];
            return <MemberAvatar key={member} member={person} size="xs" />;
          })}
          {total === 0 && <span className="text-[10px] text-faint">No votes yet</span>}
        </div>
        {open && (
          <SakugaButton ref={button} onPress={submit} className="sk-btn sk-btn--sm">
            {myVote ? "Update vote" : "Cast vote"}
          </SakugaButton>
        )}
      </div>
    </div>
  );
}
