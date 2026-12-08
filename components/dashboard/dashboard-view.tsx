"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Eye,
  Layers,
  MessageSquare,
  Plus,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Vote,
} from "lucide-react";
import { formatDate, hoursLabel, minutesLabel, plural } from "@/lib/format";
import { demoNow } from "@/lib/demo-state";
import { memberById, titleById, titles } from "@/lib/fixtures";
import {
  continueWatching,
  groupStats,
  groupTopRated,
  memberStats,
  memberTitleState,
} from "@/lib/selectors";
import type { ActivityEvent, Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { MembershipStrip } from "@/components/membership-strip";
import { PosterArt } from "@/components/poster-art";
import { PollVoteCard } from "@/components/polls/poll-vote-card";
import { RelativeTime } from "@/components/relative-time";
import {
  EmptyState,
  MemberAvatar,
  Meter,
  PageHeader,
  RatingTriplet,
  SectionHeader,
  SourceLegend,
  StatCard,
} from "@/components/ui-kit";
import { MediaGrid } from "@/components/media-grid";

const eventIcons = {
  watched: Eye,
  rated: Star,
  reviewed: MessageSquare,
  recommended: Sparkles,
  added: Plus,
  poll: Vote,
  joined: Users,
  collection: Layers,
} as const;

function ActivityRow({ event }: { event: ActivityEvent }) {
  const member = memberById[event.memberId];
  const Icon = eventIcons[event.kind];
  const title = event.titleId ? titleById[event.titleId] : undefined;
  const href = title ? (title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`) : undefined;

  return (
    <li className="flex items-start gap-3">
      <MemberAvatar member={member} size="sm" className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-[12px] leading-snug">
          <span className="font-medium">{member.name}</span>{" "}
          <span className="text-muted">{event.detail}</span>
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[9.5px] text-faint">
          <RelativeTime iso={event.createdAt} />
          {title && href && (
            <>
              <span className="text-faint/50">·</span>
              <Link href={href} className="truncate transition-colors hover:text-muted">
                {title.title}
              </Link>
            </>
          )}
        </p>
      </div>
      <Icon className="mt-1 size-3.5 shrink-0 text-faint/60" strokeWidth={1.7} />
    </li>
  );
}

function ContinueCard({
  title,
  upNext,
  progress,
}: {
  title: Title;
  upNext: { season: number; number: number; name: string } | null;
  progress: { watched: number; total: number; percent: number };
}) {
  return (
    <Link
      href={`/series/${title.id}`}
      className="group flex gap-3 rounded-2xl border border-line bg-panel p-3 transition-colors hover:border-line-strong hover:bg-panel-2"
    >
      <div className="aspect-[2/3] w-[56px] shrink-0 overflow-hidden rounded-lg border border-line">
        <PosterArt title={title} showMeta={false} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <p className="text-[9px] uppercase tracking-[0.16em] text-faint">Continue watching</p>
        <h3 className="mt-1 truncate text-[12.5px] font-medium tracking-[-0.01em] group-hover:text-accent">
          {title.title}
        </h3>
        <p className="mt-0.5 truncate text-[10px] text-muted">
          {upNext
            ? `S${String(upNext.season).padStart(2, "0")} E${String(upNext.number).padStart(2, "0")} · ${upNext.name}`
            : "Everything watched"}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-3">
          <Meter value={progress.watched} max={progress.total} className="h-1" />
          <span className="tabular shrink-0 text-[9px] text-faint">{progress.percent}%</span>
        </div>
      </div>
    </Link>
  );
}

export function DashboardView() {
  const { state, currentMemberId, hydrated, members } = useDemo();
  const member = memberById[currentMemberId];
  const groupMembers = members.length ? members : [member];
  const personal = memberStats(state, currentMemberId);
  const groupAll = groupStats(state, members);
  const watching = continueWatching(state, currentMemberId).slice(0, 3);
  const poll = state.polls[0];
  const fresh = [...titles]
    .sort((a, b) => +new Date(b.addedAt) - +new Date(a.addedAt))
    .slice(0, 5);
  const watchlist = titles
    .filter((title) => memberTitleState(state, currentMemberId, title.id).status === "watchlist")
    .slice(0, 4);
  const top = groupTopRated(state, 1)[0];
  const topHref = top
    ? top.title.kind === "movie"
      ? `/movies/${top.title.id}`
      : `/series/${top.title.id}`
    : "#";
  const pollOpen = poll ? new Date(poll.closesAt).getTime() > demoNow.getTime() : false;
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl border border-line bg-panel" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-36 animate-pulse rounded-2xl border border-line bg-panel" />
          ))}
        </div>
      </div>
    );
  }

  if (titles.length === 0) {
    return (
      <div>
        <PageHeader
          eyebrow="Dashboard"
          title={
            <>
              The shelf is <span className="editorial text-accent">waiting.</span>
            </>
          }
          description={`Welcome, ${member.name}. Nothing has been added to the shared library yet. Add the first film or series and the group can start rating, reviewing and arguing.`}
        />
        <div className="mt-7 grid gap-4 lg:grid-cols-2">
          <Link
            href="/discover?kind=movie"
            className="card flex min-h-[180px] flex-col justify-between p-6 transition-colors hover:border-line-strong"
          >
            <div>
              <p className="eyebrow">First film</p>
              <h2 className="mt-3 text-[24px] font-medium tracking-[-0.04em]">Add a movie</h2>
              <p className="mt-2 max-w-sm text-[11.5px] leading-relaxed text-muted">
                Search TMDB, choose the exact release and add it to the shared library.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-medium text-accent">
              <Plus className="size-3.5" /> Search films
            </span>
          </Link>
          <Link
            href="/discover?kind=series"
            className="card flex min-h-[180px] flex-col justify-between p-6 transition-colors hover:border-line-strong"
          >
            <div>
              <p className="eyebrow">First series</p>
              <h2 className="mt-3 text-[24px] font-medium tracking-[-0.04em]">Add a series</h2>
              <p className="mt-2 max-w-sm text-[11.5px] leading-relaxed text-muted">
                Bring in a show and every member can track their own seasons and episodes.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-medium text-accent">
              <Plus className="size-3.5" /> Search series
            </span>
          </Link>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <StatCard label="Films" value={0} />
          <StatCard label="Series" value={0} />
          <StatCard label="Reviews" value={0} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">
            {today}
            <span className="hidden sm:inline">
              {" "}· {pollOpen ? "movie night poll is open" : "the library in motion"}
            </span>
          </p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.02] tracking-[-0.05em] md:text-[48px]">
            Good evening, <span className="editorial text-accent">{member.name}.</span>
          </h1>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted">
            {watching.length
              ? `${watching.length} series are mid-season and ${groupAll.titles} titles sit in the shared library.`
              : `${groupAll.titles} titles sit in the shared library. Add something worth arguing about.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/watchlist"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            <Bookmark className="size-3.5" />
            {plural(personal.watchlist, "queued title", "queued titles")}
          </Link>
          <Link
            href="/stats"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            <TrendingUp className="size-3.5" />
            Your year in film
          </Link>
        </div>
      </div>

      <section className="mt-7 grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="relative overflow-hidden rounded-[22px] border border-line bg-panel p-6 md:p-8">
          <div className="pointer-events-none absolute right-0 top-0 hidden h-full w-1/3 md:block">
            <div className="absolute -right-16 top-8 size-64 rounded-full border border-line-strong opacity-30" />
            <div className="absolute -right-4 top-24 size-40 rounded-full border border-accent/30 opacity-60" />
          </div>
          <div className="relative max-w-[560px]">
            <p className="eyebrow">This week in the verse</p>
            <h2 className="mt-4 text-[26px] font-semibold leading-[1.06] tracking-[-0.045em] text-balance md:text-[32px]">
              The canon is <span className="text-muted">taking shape.</span>
            </h2>
            <p className="mt-3 max-w-[470px] text-[12.5px] leading-relaxed text-muted">
              {groupAll.titles === 1
                ? "One title is on the shared shelf. Rate it, review it, and let the group find its next obsession."
                : `${plural(groupAll.titles, "title")} on the shared shelf and ${plural(groupAll.reviews, "member review")} on record. The next argument is one recommendation away.`}
            </p>
            <div className="mt-7 grid max-w-[440px] grid-cols-3 gap-4 border-t border-line pt-5">
              <div>
                <p className="tabular text-[23px] font-medium leading-none">{personal.films}</p>
                <p className="eyebrow mt-2">Films<span className="hidden sm:inline"> watched</span></p>
              </div>
              <div>
                <p className="tabular text-[23px] font-medium leading-none">{personal.episodes}</p>
                <p className="eyebrow mt-2">Episodes</p>
              </div>
              <div>
                <p className="tabular text-[23px] font-medium leading-none">{hoursLabel(personal.minutes)}</p>
                <p className="eyebrow mt-2">Hours<span className="hidden sm:inline"> logged</span></p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-faint">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-success" />
                {groupMembers.length} {groupMembers.length === 1 ? "member" : "members"} active
              </span>
              <span>{plural(groupAll.reviews, "review")} on record</span>
              <span>{minutesLabel(personal.minutes)} of screen time</span>
            </div>
          </div>
        </div>

        {top && (
          <div className="overflow-hidden rounded-[22px] border border-line bg-panel-2">
            <div className="flex h-full flex-col gap-4 p-4 sm:flex-row">
              <Link
                href={topHref}
                className="aspect-[2/3] w-full shrink-0 overflow-hidden rounded-xl border border-line sm:w-[124px]"
              >
                <PosterArt title={top.title} />
              </Link>
              <div className="flex min-w-0 flex-col py-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="eyebrow">Group #1</span>
                  <Star className="size-3.5 fill-accent text-accent" />
                </div>
                <Link href={topHref} className="group mt-2">
                  <h3 className="text-[19px] font-medium leading-tight tracking-[-0.03em] group-hover:text-accent">
                    {top.title.title}
                  </h3>
                </Link>
                <p className="mt-1 text-[10.5px] text-faint">
                  {top.title.year} · {top.title.director ?? top.title.creators?.join(", ")}
                </p>
                <RatingTriplet imdb={top.title.imdb} tmdb={top.title.tmdb} cvx={top.avg} count={top.count} className="mt-3" />
                <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
                  {top.count} member{top.count === 1 ? "" : "s"} rated it. The group score is calculated only from member ratings.
                </p>
                <Link
                  href={topHref}
                  className="mt-auto inline-flex items-center gap-1 pt-3 text-[11px] font-medium text-accent"
                >
                  Open title
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="mt-9">
        <SectionHeader
          title="Continue watching"
          description="Pick up where the group left off."
          href="/series"
          linkLabel="All series"
        />
        {watching.length ? (
          <div className="grid gap-3 md:grid-cols-3">
            {watching.map(({ title, upNext, progress }) => (
              <ContinueCard key={title.id} title={title} upNext={upNext} progress={progress} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Bookmark className="size-4" />}
            title="Nothing in progress"
            description="Mark a series as watching and it will appear here with the next episode ready."
            action={
              <Link href="/series" className="text-[11.5px] font-medium text-accent">
                Browse series
              </Link>
            }
          />
        )}
      </section>

      <section className="mt-9 grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="card p-5 md:p-6">
          <SectionHeader
            title="Group activity"
            description="Everything the group has been watching and arguing about."
            href="/friends"
            linkLabel="The group"
          />
          <ol className="space-y-4">
            {state.activity.slice(0, 7).map((event) => (
              <ActivityRow key={event.id} event={event} />
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-4">
          {poll && (
            <div className="card p-5">
              <PollVoteCard poll={poll} compact />
            </div>
          )}

          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] font-medium tracking-[-0.02em]">On your watchlist</h2>
              <Link href="/watchlist" className="text-[10.5px] text-faint hover:text-ink">
                Open
              </Link>
            </div>
            {watchlist.length ? (
              <div className="flex gap-2">
                {watchlist.map((title) => (
                  <Link
                    key={title.id}
                    href={title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`}
                    className="aspect-[2/3] min-w-0 flex-1 overflow-hidden rounded-lg border border-line transition-opacity hover:opacity-85"
                  >
                    <PosterArt title={title} showMeta={false} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-faint">Your queue is empty.</p>
            )}
            <Link href="/discover" className="mt-3 inline-flex items-center gap-1 text-[10.5px] text-accent">
              <Plus className="size-3" />
              Add something new
            </Link>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-medium tracking-[-0.02em]">The group</h2>
              <span className="chip">
                <span className="pill-dot" />
                {groupMembers.length} {groupMembers.length === 1 ? "member" : "members"}
              </span>
            </div>
            <div className="mt-4">
              <MembershipStrip compact />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-9">
        <SectionHeader
          title="Fresh in the library"
          description="The newest additions to the shared shelf."
          href="/movies"
          linkLabel="Browse films"
        />
        <MediaGrid items={fresh} />
      </section>

      <div className="mt-8 flex flex-col gap-3 border-t border-line pt-5 md:flex-row md:items-center md:justify-between">
        <SourceLegend />
        <p className="text-[10px] text-faint">
          Group numbers update from Cloudflare D1 · {formatDate(new Date().toISOString())}
        </p>
      </div>
    </div>
  );
}
