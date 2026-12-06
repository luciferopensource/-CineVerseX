"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { memberById } from "@/lib/fixtures";
import { formatDate } from "@/lib/format";
import { useDemo } from "@/components/demo-provider";
import { Brand } from "@/components/brand";
import { CurrentAvatar } from "@/components/current-avatar";
import { NavList } from "./sidebar";

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { currentMemberId } = useDemo();
  const member = memberById[currentMemberId];
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        tabIndex={-1}
        className="absolute inset-0 h-full w-full bg-black/70"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="relative flex h-full w-[302px] flex-col border-r border-line bg-panel"
      >
        <div className="flex items-center justify-between px-5 pb-5 pt-5">
          <Brand />
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="grid size-8 place-items-center rounded-lg border border-line-strong text-muted hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2.5 pb-5">
          <NavList onNavigate={onClose} />
        </div>
        <div className="border-t border-line p-3">
          <Link
            href="/profile"
            onClick={onClose}
            className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-panel-2"
          >
            <CurrentAvatar size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium">{member.name}</span>
              <span className="block truncate text-[10px] text-faint">
                {member.role === "owner" ? "Owner" : "Member"} · joined {formatDate(member.joinedAt)}
              </span>
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
