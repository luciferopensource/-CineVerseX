"use client";

import Link from "next/link";
import { useState } from "react";
import { ChartColumn, Clock, Film, Star, Tv } from "lucide-react";
import { formatDate, hoursLabel, plural, ratingLabel } from "@/lib/format";
import { memberById, titleById } from "@/lib/fixtures";
import {
  genreAffinity,
  groupStats,
  groupTopRated,
  memberStats,
  monthlyWatches,
  ratingDistribution,
  tasteMatch,
} from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { SakugaTabs } from "@/components/sakuga/controls";
import {
  EmptyState,
  MemberAvatar,
  PageHeader,
  SectionHeader,
  StatCard,
  Stars,
} from "@/components/ui-kit";

function BarRow({
  label,
  value,
  max,
  display,
}: {
  label: string;
  value: number;
  max: number;
  display?: string;
}) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-[92px] shrink-0 truncate text-[10.5px] text-muted">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-panel-3">
        <div className="h-full rounded-full bg-lilac" style={{ width: `${percent}%` }} />
      </div>
      <span className="tabular w-8 shrink-0 text-right text-[9.5px] text-faint">
        {display ?? value}
      </span>
    </div>
  );
}

export function StatsView() {
  const { state, currentMemberId, members } = useDemo();
  const [tab, setTab] = useState("me");
  const me = memberStats(state, currentMemberId);
  const group = groupStats(state, members);
  const genres = genreAffinity(state, currentMemberId);
  const distribution = ratingDistribution(state, currentMemberId);
  const monthly = monthlyWatches(state, currentMemberId);
  const top = groupTopRated(state, 5);
  const memberTotals = members.map((member) => ({
    member,
    stats: memberStats(state, member.id),
  }));
  const maxGenre = Math.max(1, ...genres.map((entry) => entry.count));
  const maxMonthly = Math.max(1, ...monthly.map((entry) => entry.count));
  const maxDist = Math.max(1, ...distribution.map((entry) => entry.count));
  const pairs = [
    ["lucifer", "arpan"],
    ["lucifer", "kingsuk"],
    ["arpan", "kingsuk"],
  ] as const;

  return (
    <div>
      <PageHeader
        eyebrow="Statistics"
        title={
          <>
            The <span className="editorial text-accent">numbers.</span>
          </>
        }
        description="Personal habits, group totals and the honest arithmetic behind whose taste is actually winning."
        actions={
          <div className="flex items-center gap-2 text-[10.5px] text-faint">
            <ChartColumn className="size-3.5" />
            {formatDate(new Date().toISOString())}
          </div>
        }
      />

      <div className="mt-6">
        <SakugaTabs
          label="Statistics scope"
          items={[
            { value: "me", label: "Me" },
            { value: "group", label: "The group" },
          ]}
          selected={tab === "me" ? 0 : 1}
          onSelect={(_, value) => setTab(value)}
        />
      </div>

      {tab === "me" ? (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Films watched" value={me.films} icon={<Film className="size-4" />} />
            <StatCard label="Episodes" value={me.episodes} icon={<Tv className="size-4" />} />
            <StatCard
              label="Hours logged"
              value={hoursLabel(me.minutes)}
              icon={<Clock className="size-4" />}
              hint={me.minutes ? `${me.minutes} minutes` : undefined}
            />
            <StatCard
              label="Average rating"
              value={me.avgRating ? ratingLabel(me.avgRating) : "—"}
              suffix="/ 5"
              icon={<Star className="size-4" />}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card p-5">
              <SectionHeader title="Genre affinity" description="Where your watching actually goes." className="mb-4" />
              <div className="space-y-3">
                {genres.slice(0, 7).map((entry) => (
                  <BarRow
                    key={entry.genre}
                    label={entry.genre}
                    value={entry.count}
                    max={maxGenre}
                  />
                ))}
                {!genres.length && <p className="text-[11px] text-faint">No watched titles yet.</p>}
              </div>
            </div>

            <div className="card p-5">
              <SectionHeader title="Rating spread" description="How generous you are, star by star." className="mb-4" />
              <div className="space-y-3">
                {distribution.map((bucket) => (
                  <div key={bucket.star} className="flex items-center gap-3">
                    <span className="tabular w-8 shrink-0 text-[10px] text-muted">{bucket.star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-panel-3">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${(bucket.count / maxDist) * 100}%` }}
                      />
                    </div>
                    <span className="tabular w-5 text-right text-[9.5px] text-faint">{bucket.count}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 border-t border-line pt-3 text-[10px] leading-relaxed text-faint">
                Ratings are whole stars. The group score is the average of all three members who have rated a title.
              </p>
            </div>
          </div>

          <div className="card p-5">
            <SectionHeader title="Monthly activity" description="Finished titles per month in the demo year." className="mb-5" />
            <div className="flex h-[150px] items-end gap-3">
              {monthly.map((month) => (
                <div key={month.month} className="flex h-full flex-1 flex-col justify-end gap-2">
                  <div className="relative flex-1">
                    <div
                      className="absolute bottom-0 w-full rounded-t-[4px] bg-lilac/80 transition-[height]"
                      style={{ height: `${(month.count / maxMonthly) * 100}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <p className="tabular text-[10px] text-muted">{month.count}</p>
                    <p className="text-[8.5px] uppercase tracking-[0.1em] text-faint">{month.month}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <SectionHeader title="Your favourites" description="Titles you marked with a full five." className="mb-3" />
              <ul className="space-y-2">
                {Object.entries(state.members[currentMemberId] ?? {})
                  .filter(([, record]) => record.favourite || record.rating === 5)
                  .slice(0, 5)
                  .map(([titleId, record]) => {
                    const title = titleById[titleId];
                    if (!title) return null;
                    const href =
                      title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`;
                    return (
                      <li key={titleId} className="flex items-center justify-between gap-3">
                        <Link
                          href={href}
                          className="truncate text-[11.5px] text-muted hover:text-ink"
                        >
                          {title.title}
                        </Link>
                        <Stars value={record.rating || 5} size={11} />
                      </li>
                    );
                  })}
              </ul>
            </div>
            <div className="card p-5">
              <SectionHeader title="Taste match" description="Overlap with the other two members." className="mb-3" />
              <div className="space-y-4">
                {members
                  .filter((member) => member.id !== currentMemberId)
                  .map((member) => {
                    const match = tasteMatch(state, currentMemberId, member.id);
                    return (
                      <div key={member.id} className="flex items-center gap-3">
                        <MemberAvatar member={member} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[11px]">{member.name}</span>
                            <span className="tabular text-[10px] text-faint">{match}%</span>
                          </div>
                          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-panel-3">
                            <div className="h-full rounded-full bg-accent" style={{ width: `${match}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
              <p className="mt-4 text-[9.5px] text-faint">
                Based on titles all members have rated. A low number is not a problem; it is a personality.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Titles in library" value={group.titles} />
            <StatCard label="Films watched" value={group.films} icon={<Film className="size-4" />} />
            <StatCard label="Episodes" value={group.episodes} icon={<Tv className="size-4" />} />
            <StatCard label="Group hours" value={hoursLabel(group.minutes)} icon={<Clock className="size-4" />} />
          </div>

          <div className="card p-5">
            <SectionHeader title="Member leaderboard" description="Logged titles and hours, side by side." className="mb-4" />
            <div className="space-y-4">
              {memberTotals
                .slice()
                .sort((a, b) => b.stats.films + b.stats.episodes - (a.stats.films + a.stats.episodes))
                .map(({ member, stats }, index) => {
                  const max = Math.max(
                    1,
                    ...memberTotals.map((entry) => entry.stats.films + entry.stats.episodes),
                  );
                  const total = stats.films + stats.episodes;
                  return (
                    <div key={member.id} className="flex items-center gap-3">
                      <span className="tabular w-4 text-[9px] text-faint">{index + 1}</span>
                      <MemberAvatar member={member} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <Link
                            href={member.id === currentMemberId ? "/profile" : `/profile/${member.id}`}
                            className="truncate text-[11.5px] hover:text-accent"
                          >
                            {member.name}
                          </Link>
                          <span className="tabular shrink-0 text-[9.5px] text-faint">
                            {plural(stats.films + stats.episodes, "title")} · {hoursLabel(stats.minutes)}h
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-panel-3">
                          <div
                            className={index === 0 ? "h-full rounded-full bg-accent" : "h-full rounded-full bg-lilac/70"}
                            style={{ width: `${(total / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card p-5">
              <SectionHeader title="Group top rated" description="Minimum two member ratings." className="mb-3" />
              {top.length ? (
                <ol className="space-y-3">
                  {top.map((entry, index) => (
                    <li key={entry.title.id} className="flex items-center gap-2.5">
                      <span className="tabular w-3 text-[9px] text-faint">{index + 1}</span>
                      <Link
                        href={
                          entry.title.kind === "movie"
                            ? `/movies/${entry.title.id}`
                            : `/series/${entry.title.id}`
                        }
                        className="min-w-0 flex-1 truncate text-[11.5px] hover:text-accent"
                      >
                        {entry.title.title}
                      </Link>
                      <Stars value={entry.avg} size={10} />
                      <span className="tabular w-6 text-right text-[10px] text-muted">
                        {entry.avg.toFixed(1)}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState title="Not enough ratings" description="Two members need to rate a title before it enters this list." />
              )}
            </div>

            <div className="card p-5">
              <SectionHeader title="Taste overlap" description="Where the group agrees, and where it does not." className="mb-4" />
              <div className="space-y-4">
                {pairs.map(([a, b]) => {
                  const match = tasteMatch(state, a, b);
                  return (
                    <div key={`${a}-${b}`} className="flex items-center gap-3">
                      <div className="flex -space-x-1.5">
                        <MemberAvatar member={memberById[a]} size="xs" />
                        <MemberAvatar member={memberById[b]} size="xs" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-[10.5px] text-muted">
                            {memberById[a].name} × {memberById[b].name}
                          </span>
                          <span className="tabular text-[9.5px] text-faint">{match}%</span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-panel-3">
                          <div className="h-full rounded-full bg-lilac" style={{ width: `${match}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4 text-center">
                {memberTotals.map(({ member, stats }) => (
                  <div key={member.id}>
                    <p className="tabular text-[15px] font-medium">{hoursLabel(stats.minutes)}</p>
                    <p className="mt-1 text-[8.5px] uppercase tracking-[0.1em] text-faint">
                      {member.name}&apos;s hours
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
