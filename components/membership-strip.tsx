"use client";

import Link from "next/link";
import { members } from "@/lib/fixtures";
import { memberStats, tasteMatch } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { MemberAvatar } from "@/components/ui-kit";

export function MembershipStrip({ compact = false }: { compact?: boolean }) {
  const { state, currentMemberId } = useDemo();

  return (
    <ul className={compact ? "space-y-3" : "grid gap-3 md:grid-cols-3"}>
      {members.map((member) => {
        const stats = memberStats(state, member.id);
        const match =
          member.id === currentMemberId ? null : tasteMatch(state, currentMemberId, member.id);
        return (
          <li
            key={member.id}
            className={
              compact
                ? "flex items-center gap-2.5"
                : "flex items-center gap-3 rounded-xl border border-line bg-panel p-3"
            }
          >
            <MemberAvatar member={member} size={compact ? "sm" : "md"} />
            <div className="min-w-0 flex-1">
              <Link
                href={member.id === currentMemberId ? "/profile" : `/profile/${member.id}`}
                className="block truncate text-[12px] font-medium hover:text-accent"
              >
                {member.name}
                {member.id === currentMemberId ? " (you)" : ""}
              </Link>
              <p className="truncate text-[10px] text-faint">
                {member.role === "owner" ? "Owner" : "Member"} · {stats.films + stats.episodes} logged
              </p>
            </div>
            {match !== null && (
              <span className="tabular shrink-0 rounded-full border border-line-strong px-2 py-0.5 text-[9px] text-muted">
                {match}%
              </span>
            )}
            {member.id === currentMemberId && (
              <span className="chip shrink-0">You</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
