"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, Menu, Search, Vote } from "lucide-react";
import { unreadCount } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { Brand } from "@/components/brand";
import { CurrentAvatar } from "@/components/current-avatar";
import { SakugaInput } from "@/components/sakuga/controls";
import { pageLabel } from "./nav";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { state } = useDemo();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const unread = unreadCount(state);

  function submit(event?: React.FormEvent) {
    event?.preventDefault();
    const trimmed = query.trim();
    const target = trimmed ? `/discover?q=${encodeURIComponent(trimmed)}` : "/discover";
    if (pathname === "/discover") {
      window.dispatchEvent(new CustomEvent("cineverse:search", { detail: trimmed }));
      router.replace(target, { scroll: false });
    } else {
      router.push(target);
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-canvas px-4 md:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open navigation"
        className="grid size-11 place-items-center rounded-lg border border-line-strong text-muted transition-colors hover:text-ink md:size-10 lg:hidden"
      >
        <Menu className="size-4" />
      </button>

      <div className="lg:hidden">
        <Brand compact />
      </div>

      <div className="hidden items-center gap-2 lg:flex">
        <span className="eyebrow">CineVerseX</span>
        <span className="text-[11px] text-faint/60">/</span>
        <span className="text-[12px] font-medium text-muted">{pageLabel(pathname)}</span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <form onSubmit={submit} className="hidden items-center gap-1.5 md:flex" role="search">
          <div className="w-[210px] lg:w-[250px]">
            <SakugaInput
              value={query}
              onValueChange={setQuery}
              onEnter={() => submit()}
              label="Search the library"
              placeholder="Search films, series…"
              className="sk-input sk-input--sm"
            />
          </div>
          <button
            type="submit"
            aria-label="Search"
            className="grid size-8 place-items-center rounded-lg border border-line-strong text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <Search className="size-3.5" />
          </button>
        </form>

        <Link
          href="/discover"
          aria-label="Search the library"
          className="grid size-11 place-items-center rounded-lg border border-line-strong text-muted transition-colors hover:text-ink md:hidden"
        >
          <Search className="size-4" />
        </Link>

        <Link
          href="/polls"
          className="hidden items-center gap-1.5 rounded-lg border border-line-strong px-2.5 py-2 text-[10.5px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink xl:inline-flex"
        >
          <Vote className="size-3.5 text-accent" />
          Movie night
          <span className="size-1.5 rounded-full bg-accent" />
        </Link>

        <Link
          href="/notifications"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          className="relative grid size-11 place-items-center rounded-lg border border-line-strong text-muted transition-colors hover:text-ink md:size-9"
        >
          <Bell className="size-4" />
          {unread > 0 && (
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-accent ring-2 ring-canvas" />
          )}
        </Link>

        <Link href="/profile" aria-label="Your profile" className="ml-0.5">
          <CurrentAvatar size="md" />
        </Link>
      </div>
    </header>
  );
}
