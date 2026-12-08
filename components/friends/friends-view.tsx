"use client";

import Link from "next/link";
import { Crown, KeyRound, UserPlus } from "lucide-react";
import { formatDate, hoursLabel, plural } from "@/lib/format";
import { memberStats, tasteMatch } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { InvitePanel } from "@/components/admin/invite-panel";
import {
  MemberAvatar,
  PageHeader,
  SectionHeader,
  Stars,
} from "@/components/ui-kit";

export function FriendsView() {
  const { state, currentMemberId, members } = useDemo();
  const member = members.find((entry) => entry.id === currentMemberId);

  if (!member) return null;

  return (
    <div>
      <PageHeader
        eyebrow="Friends"
        title={
          <>
            One group, one <span className="editorial text-accent">shelf.</span>
          </>
        }
        description="The whole point of CineVerseX is that it is small. Everyone sees the same library, keeps their own ratings, and joins on the day they accept an invite."
        actions={
          <a
            href="#invite"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            <UserPlus className="size-3.5" />
            Invite a friend
          </a>
        }
      />

      <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {members.map((member) => {
          const stats = memberStats(state, member.id);
          const match =
            member.id === currentMemberId ? null : tasteMatch(state, currentMemberId, member.id);
          const latest = state.activity.find((event) => event.memberId === member.id);
          return (
            <article key={member.id} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <MemberAvatar member={member} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-[15px] font-medium tracking-[-0.02em]">
                      {member.name}
                    </h2>
                    {member.role === "owner" && (
                      <Crown className="size-3.5 shrink-0 text-gold" />
                    )}
                  </div>
                  <p className="mt-0.5 text-[10px] text-faint">
                    {member.role === "owner" ? "Owner" : "Member"} · joined{" "}
                    {formatDate(member.joinedAt)}
                  </p>
                  {latest && (
                    <p className="mt-1.5 line-clamp-2 text-[10px] leading-relaxed text-faint">
                      {latest.detail}
                    </p>
                  )}
                </div>
              </div>

              <p className="mt-4 line-clamp-3 text-[11px] leading-relaxed text-muted">
                {member.bio}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-line bg-panel-2 p-2.5 text-center">
                <div>
                  <p className="tabular text-[15px] font-medium">{stats.films}</p>
                  <p className="text-[8px] uppercase tracking-[0.1em] text-faint">films</p>
                </div>
                <div>
                  <p className="tabular text-[15px] font-medium">{stats.episodes}</p>
                  <p className="text-[8px] uppercase tracking-[0.1em] text-faint">episodes</p>
                </div>
                <div>
                  <p className="tabular text-[15px] font-medium">{hoursLabel(stats.minutes)}</p>
                  <p className="text-[8px] uppercase tracking-[0.1em] text-faint">hours</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <Stars value={stats.avgRating} size={11} />
                {match !== null ? (
                  <span className="chip">{match}% taste match</span>
                ) : (
                  <span className="chip">You</span>
                )}
              </div>

              <Link
                href={member.id === currentMemberId ? "/profile" : `/profile/${member.id}`}
                className="mt-4 inline-flex items-center justify-between rounded-lg border border-line-strong px-3 py-2 text-[10.5px] font-medium text-muted transition-colors hover:text-ink"
              >
                Open profile
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          );
        })}
      </div>

      <section id="invite" className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {member.role === "owner" ? (
          <div className="card p-5">
            <InvitePanel />
          </div>
        ) : (
          <div className="card p-5">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-accent" />
              <p className="eyebrow">Invitation-only registration</p>
            </div>
            <h2 className="mt-2 text-[19px] font-medium tracking-[-0.03em]">The owner holds the invites</h2>
            <p className="mt-2 max-w-md text-[11.5px] leading-relaxed text-muted">
              New members join through a private link created by the owner. Ask them for an
              invitation; anyone else is kept outside the group.
            </p>
          </div>
        )}

        <div className="card p-5">
          <SectionHeader title="Group notes" className="mb-3" />
          <ul className="space-y-3 text-[11px] leading-relaxed text-muted">
            <li className="flex gap-2.5">
              <span className="pill-dot mt-1.5" />
              One private group. There is no public profile and no discovery feed.
            </li>
            <li className="flex gap-2.5">
              <span className="pill-dot mt-1.5" />
              Ratings are individual; the CineVerseX score is the group average.
            </li>
            <li className="flex gap-2.5">
              <span className="pill-dot mt-1.5" />
              {plural(members.length, "member")} here, {plural(state.reviews.length, "review")} on
              record.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
