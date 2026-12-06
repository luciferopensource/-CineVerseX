"use client";

import { useRef, useState } from "react";
import { PenLine } from "lucide-react";
import { memberTitleState } from "@/lib/selectors";
import type { Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import {
  SakugaButton,
  SakugaCheckbox,
  SakugaRating,
  SakugaSecondaryButton,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";

export function ReviewComposer({ title }: { title: Title }) {
  const { state, currentMemberId, addReview } = useDemo();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const personal = memberTitleState(state, currentMemberId, title.id);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(personal.rating);
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openComposer() {
    setRating(personal.rating);
    setOpen(true);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating < 1) {
      setError("Give it at least one star before publishing.");
      return;
    }
    if (body.trim().length < 20) {
      setError("A review needs at least 20 characters. Give the group something to argue with.");
      return;
    }
    setError(null);
    addReview({ titleId: title.id, rating, body, title: headline, spoiler });
    button.current?.done();
    toast("Review published to the group.");
    setHeadline("");
    setBody("");
    setSpoiler(false);
    setOpen(false);
  }

  if (!open) {
    return (
      <SakugaButton className="sk-btn sk-btn--sm" onPress={openComposer}>
        <span className="inline-flex items-center gap-1.5">
          <PenLine className="size-3.5" />
          Write a review
        </span>
      </SakugaButton>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-panel-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11.5px] font-medium">Your review</p>
          <p className="mt-0.5 text-[10px] text-faint">Published to Lucifer, Arpan and Kingsuk.</p>
        </div>
        <SakugaRating
          value={rating}
          onRate={setRating}
          label={`Rate ${title.title} for your review`}
          name={`review-rating-${title.id}`}
        />
      </div>

      <input
        value={headline}
        onChange={(event) => setHeadline(event.target.value)}
        placeholder="Review headline (optional)"
        className="field mt-4"
        aria-label="Review headline"
        maxLength={90}
      />
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="What worked, what did not, and which scene you will still be thinking about next week…"
        className="field mt-2 min-h-[118px] resize-y"
        aria-label="Review text"
        maxLength={1200}
      />
      <div className="mt-2 flex items-center justify-between text-[9.5px] text-faint">
        <SakugaCheckbox checked={spoiler} onChange={setSpoiler} className="sk-check--sm">
          Contains spoilers
        </SakugaCheckbox>
        <span className="tabular">{body.length}/1200</span>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--sm">
          Publish review
        </SakugaButton>
        <SakugaSecondaryButton
          className="sk-btn sk-btn--sm"
          onPress={() => {
            setOpen(false);
            setError(null);
          }}
        >
          Cancel
        </SakugaSecondaryButton>
      </div>
    </form>
  );
}
