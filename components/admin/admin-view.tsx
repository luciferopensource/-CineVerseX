"use client";

import Link from "next/link";
import { useState } from "react";
import { Crown, Database, KeyRound, Shield, Users } from "lucide-react";
import { formatDate } from "@/lib/format";
import { useDemo } from "@/components/demo-provider";
import { InvitePanel } from "@/components/admin/invite-panel";
import {
  MemberAvatar,
  PageHeader,
  SectionHeader,
  StatCard,
} from "@/components/ui-kit";

export function AdminView() {
  const { state, currentMemberId, members } = useDemo();
  const member = members.find((entry) => entry.id === currentMemberId);
  const libraryCount = Object.keys(state.importedTitles).length;
  const [activeInvites, setActiveInvites] = useState<number | null>(null);
  const activePolls = state.polls.filter((poll) => new Date(poll.closesAt) > new Date()).length;

  if (!member || member.role !== "owner") {
    return (
      <div>
        <PageHeader eyebrow="Administration" title="Owner only." description="This room belongs to the group owner." />
        <div className="mt-7 rounded-2xl border border-dashed border-line-strong bg-panel/40 p-8 text-center">
          <Shield className="mx-auto size-6 text-faint" />
          <p className="mt-3 text-[13px] font-medium">You do not have access to administration</p>
          <p className="mx-auto mt-1.5 max-w-sm text-[11px] leading-relaxed text-faint">
            Only the group owner can manage invitations, members and backend settings.
          </p>
          <Link href="/dashboard" className="mt-4 inline-block text-[11px] font-medium text-accent">
            Back to the dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title={
          <>
            The owner&apos;s <span className="editorial text-accent">desk.</span>
          </>
        }
        description="Invitations, members and the real status of the CineVerseX backend."
        actions={
          <span className="chip">
            <Crown className="size-3 text-gold" />
            Owner · {member.name}
          </span>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Members" value={members.length} icon={<Users className="size-4" />} />
        <StatCard
          label="Active invites"
          value={activeInvites ?? "—"}
          icon={<KeyRound className="size-4" />}
        />
        <StatCard label="Titles in library" value={libraryCount} icon={<Database className="size-4" />} />
        <StatCard label="Open polls" value={activePolls} hint="Movie-night votes" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="card p-5">
          <InvitePanel onCountChange={setActiveInvites} />
        </div>

        <div className="card p-5">
          <SectionHeader title="Backend status" description="What is actually connected." className="mb-3" />
          <ul className="space-y-2.5">
            {[
              ["Cloudflare D1 database", "Connected"],
              ["Better Auth sessions", "Connected"],
              ["Server-side TMDB / TVDB / OMDb", "Connected"],
              ["Cloudflare R2 avatar uploads", "Pending"],
              ["Web Push subscriptions", "Pending"],
              ["Scheduled metadata refresh", "Pending"],
            ].map(([label, status]) => (
              <li key={label} className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-muted">{label}</span>
                <span
                  className={
                    status === "Connected"
                      ? "text-[9px] font-medium uppercase tracking-[0.1em] text-success"
                      : "text-[9px] font-medium uppercase tracking-[0.1em] text-faint"
                  }
                >
                  {status}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-[9.5px] leading-relaxed text-faint">
            R2 is not enabled on this Cloudflare account yet. Preset avatars work; custom uploads
            stay disabled rather than pretending to save.
          </p>
        </div>
      </div>

      <div className="mt-4 card p-5">
        <SectionHeader title="Members" description="Roles and automatic joining dates from D1." className="mb-3" />
        <div className="divide-y divide-line">
          {members.map((entry) => (
            <div key={entry.id} className="flex items-center gap-3 py-3">
              <MemberAvatar member={entry} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-[11.5px] font-medium">
                  {entry.name}
                  {entry.role === "owner" && <Crown className="size-3 text-gold" />}
                </p>
                <p className="text-[9px] text-faint">
                  {entry.handle} · joined {formatDate(entry.joinedAt)}
                </p>
              </div>
              <span className="chip">{entry.role === "owner" ? "Owner" : "Member"}</span>
              <Link
                href={entry.id === currentMemberId ? "/profile" : `/profile/${entry.id}`}
                className="text-[9.5px] text-accent hover:underline"
              >
                View
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-3 border-t border-line pt-3 text-[9.5px] text-faint">
          Removing members and transferring ownership require a separate audited flow.
        </p>
      </div>
    </div>
  );
}
