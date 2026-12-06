"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Layers, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { memberById, titleById, titles } from "@/lib/fixtures";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import { MediaGrid } from "@/components/media-grid";
import { PosterArt } from "@/components/poster-art";
import {
  SakugaButton,
  SakugaCheckbox,
  SakugaInput,
  SakugaSecondaryButton,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import { MemberAvatar, PageHeader, SectionHeader } from "@/components/ui-kit";

export function CollectionsView() {
  const { state, createCollection } = useDemo();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const open = state.collections.find((collection) => collection.id === openId);
  const openTitles = open?.titleIds.map((id) => titleById[id]).filter(Boolean) ?? [];

  function togglePick(id: string) {
    setPicked((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Give the collection a name.");
      return;
    }
    if (picked.length < 2) {
      setError("Pick at least two titles — a collection needs a point of view.");
      return;
    }
    setError(null);
    createCollection({ name, description, titleIds: picked });
    button.current?.done();
    toast(`Collection “${name.trim()}” created.`);
    setName("");
    setDescription("");
    setPicked([]);
    setCreating(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Collections"
        title={
          <>
            Shelves within <span className="editorial text-accent">shelves.</span>
          </>
        }
        description="Group titles by mood, era or argument. Collections are shared with the whole group; anyone can start one."
        actions={
          <SakugaButton
            className="sk-btn"
            onPress={() => {
              setCreating((value) => !value);
              setOpenId(null);
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus className="size-4" />
              New collection
            </span>
          </SakugaButton>
        }
      />

      {creating && (
        <form onSubmit={submit} className="mt-6 rounded-2xl border border-line bg-panel p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">New collection</p>
              <p className="mt-1 text-[11px] text-faint">Shared with Lucifer, Arpan and Kingsuk.</p>
            </div>
            <button
              type="button"
              onClick={() => setCreating(false)}
              aria-label="Close new collection form"
              className="grid size-7 place-items-center rounded-md border border-line-strong text-faint hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <span className="mb-2 block text-[10.5px] font-medium text-muted">Name</span>
              <SakugaInput
                value={name}
                onValueChange={setName}
                label="Collection name"
                placeholder="e.g. Rainy Sunday films"
                className="sk-input"
              />
            </div>
            <label className="block">
              <span className="mb-2 block text-[10.5px] font-medium text-muted">Description</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What is the through-line?"
                className="field min-h-[44px] resize-y"
                rows={2}
                maxLength={200}
              />
            </label>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-[10.5px] font-medium text-muted">
              Pick titles <span className="text-faint">({picked.length} selected)</span>
            </p>
            <div className="grid max-h-[220px] gap-2 overflow-y-auto rounded-lg border border-line bg-panel-2 p-3 sm:grid-cols-2">
              {titles.map((title) => (
                <SakugaCheckbox
                  key={title.id}
                  checked={picked.includes(title.id)}
                  onChange={() => togglePick(title.id)}
                  className={cn("sk-check--sm", picked.includes(title.id) && "text-ink")}
                >
                  {title.title}
                </SakugaCheckbox>
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger">
              {error}
            </p>
          )}

          <div className="mt-4 flex items-center gap-2">
            <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--sm">
              Create collection
            </SakugaButton>
            <SakugaSecondaryButton className="sk-btn sk-btn--sm" onPress={() => setCreating(false)}>
              Cancel
            </SakugaSecondaryButton>
          </div>
        </form>
      )}

      {open && (
        <section className="mt-6 rounded-2xl border border-line bg-panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="eyebrow">{open.titleIds.length} titles · {memberById[open.ownerId].name}</p>
              <h2 className="mt-1.5 text-[20px] font-medium tracking-[-0.03em]">{open.name}</h2>
              {open.description && <p className="mt-1 text-[11.5px] text-muted">{open.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => setOpenId(null)}
              className="inline-flex items-center gap-1 rounded-md border border-line-strong px-2.5 py-1.5 text-[10px] text-muted hover:text-ink"
            >
              <X className="size-3" />
              Close
            </button>
          </div>
          <div className="mt-5">
            <MediaGrid items={openTitles} />
          </div>
        </section>
      )}

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {state.collections.map((collection) => {
          const collectionTitles = collection.titleIds
            .map((id) => titleById[id])
            .filter(Boolean)
            .slice(0, 3);
          return (
            <button
              key={collection.id}
              type="button"
              onClick={() => setOpenId(collection.id === openId ? null : collection.id)}
              className={cn(
                "group rounded-2xl border bg-panel p-4 text-left transition-colors",
                openId === collection.id ? "border-accent/40" : "border-line hover:border-line-strong",
              )}
            >
              <div className="relative h-[132px] overflow-hidden rounded-xl bg-panel-2">
                {collectionTitles.map((title, index) => (
                  <div
                    key={title.id}
                    className="absolute top-3 aspect-[2/3] w-[74px] overflow-hidden rounded-lg border border-line shadow-[0_10px_24px_rgba(0,0,0,0.35)] transition-transform group-hover:-translate-y-1"
                    style={{
                      left: `${18 + index * 26}%`,
                      transform: `rotate(${(index - 1) * 4}deg)`,
                      zIndex: index,
                    }}
                  >
                    <PosterArt title={title} showMeta={false} />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[14px] font-medium tracking-[-0.02em]">{collection.name}</h3>
                  <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-faint">
                    {collection.description}
                  </p>
                </div>
                <Layers className="mt-0.5 size-3.5 shrink-0 text-faint" />
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                <MemberAvatar member={memberById[collection.ownerId]} size="xs" />
                <span className="text-[9.5px] text-faint">
                  {collection.titleIds.length} titles · {memberById[collection.ownerId].name}
                </span>
                <span className="ml-auto text-[9.5px] text-accent">
                  {openId === collection.id ? "Open" : "View"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-9 flex items-center justify-between border-t border-line pt-5">
        <SectionHeader
          title="Need a starting point?"
          description="Any detail page can add a title to a collection later."
          className="mb-0"
        />
        <Link href="/discover" className="text-[10.5px] font-medium text-accent">
          Browse the catalogue
        </Link>
      </div>

      <p className="mt-4 text-[10px] text-faint">
        Collections you create in this preview live in this browser only.
      </p>
    </div>
  );
}
