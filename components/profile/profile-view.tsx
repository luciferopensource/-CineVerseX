"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, CalendarDays, Crown, MessageSquare, Settings, Sparkles } from "lucide-react";
import { formatDate, hoursLabel, ratingLabel } from "@/lib/format";
import {
  genreAffinity,
  memberStats,
  memberTitleState,
  tasteMatch,
} from "@/lib/selectors";
import type { MemberId, Title } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { MotifMark, PosterArt } from "@/components/poster-art";
import { RelativeTime } from "@/components/relative-time";
import { SakugaTabs } from "@/components/sakuga/controls";
import { ReviewCard } from "@/components/titles/review-card";
import {
  EmptyState,
  GenreChips,
  MemberAvatar,
  SectionHeader,
  StatCard,
  Stars,
} from "@/components/ui-kit";

function PosterTile({ title }: { title: Title }) {
  return (
    <Link href={title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`} className="group min-w-0">
      <div className="aspect-[2/3] overflow-hidden rounded-lg border border-line">
        <PosterArt title={title} showMeta={false} />
      </div>
      <p className="mt-2 truncate text-[10.5px] font-medium group-hover:text-accent">{title.title}</p>
      <p className="text-[9px] text-faint">{title.year}</p>
    </Link>
  );
}

export function ProfileView({ memberId }: { memberId: MemberId }) {
  const { state, currentMemberId, members } = useDemo();
  const [tab, setTab] = useState("overview");
  const member = members.find((entry) => entry.id === memberId);
  if (!member) {
    return (
      <div className="card p-8 text-center">
        <p className="text-[13px] font-medium">Member not found</p>
        <p className="mt-1 text-[11px] text-faint">That profile is not part of this group.</p>
      </div>
    );
  }
  const isSelf = memberId === currentMemberId;
  const displayName = isSelf && state.profile.displayName.trim() ? state.profile.displayName : member.name;
  const bio = isSelf && state.profile.bio.trim() ? state.profile.bio : member.bio;
  const stats = memberStats(state, memberId);

  const entries = Object.values(state.importedTitles).map((title) => ({
    title,
    record: memberTitleState(state, memberId, title.id),
  }));
  const rated = entries
    .filter((entry) => entry.record.rating > 0)
    .sort((a, b) => b.record.rating - a.record.rating);
  const watchlist = entries.filter((entry) => entry.record.status === "watchlist");
  const favourites = entries
    .filter((entry) => entry.record.favourite || entry.record.rating === 5)
    .slice(0, 6);
  const reviews = state.reviews
    .filter((review) => review.memberId === memberId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const activity = state.activity.filter((event) => event.memberId === memberId).slice(0, 6);
  const genres = genreAffinity(state, memberId).slice(0, 6);
  const maxGenre = Math.max(1, ...genres.map((entry) => entry.count));
  const match = isSelf ? null : tasteMatch(state, currentMemberId, memberId);

  return (
    <div>
      <section className="relative overflow-hidden rounded-[24px] border border-line bg-panel p-6 md:p-8">
        <div className="absolute inset-0" aria-hidden="true">
          <MotifMark artwork={member.avatar} className="opacity-[0.22]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, var(--panel) 30%, rgba(16,15,23,0.86) 62%, rgba(16,15,23,0.4) 100%)",
            }}
          />
        </div>
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:gap-7">
          <MemberAvatar
            member={member}
            size="xl"
            src={isSelf ? state.profile.avatarDataUrl : null}
            className="mx-auto ring-4 ring-canvas md:mx-0"
          />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-[9.5px] uppercase tracking-[0.18em] text-faint">
              <span>{member.role === "owner" ? "Owner" : "Member"}</span>
              <span className="text-faint/50">·</span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3" />
                Joined {formatDate(member.joinedAt)}
              </span>
              {member.role === "owner" && <Crown className="size-3.5 text-gold" />}
            </p>
            <h1 className="mt-2 text-[34px] font-semibold leading-none tracking-[-0.05em] md:text-[44px]">
              {displayName}
              {isSelf && <span className="ml-2 align-middle text-[12px] font-normal tracking-normal text-faint">(you)</span>}
            </h1>
            <p className="mt-3 max-w-[560px] text-[12px] leading-relaxed text-muted">{bio}</p>
            <div className="mt-3">
              <GenreChips genres={member.favouriteGenres} />
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 md:flex-col md:items-stretch">
            {isSelf ? (
              <>
                <Link
                  href="/settings"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[10.5px] font-medium text-muted hover:text-ink"
                >
                  <Settings className="size-3.5" />
                  Edit profile
                </Link>
                {member.role === "owner" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[10.5px] font-medium text-muted hover:text-ink"
                  >
                    Administration
                    <ArrowUpRight className="size-3" />
                  </Link>
                )}
              </>
            ) : (
              <Link
                href={`/recommendations?title=${favourites[0]?.title.id ?? entries[0]?.title.id ?? ""}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[10.5px] font-medium text-muted hover:text-ink"
              >
                <Sparkles className="size-3.5" />
                Recommend something
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Films" value={stats.films} />
        <StatCard label="Episodes" value={stats.episodes} />
        <StatCard label="Hours" value={hoursLabel(stats.minutes)} />
        <StatCard label="Average rating" value={stats.avgRating ? ratingLabel(stats.avgRating) : "—"} suffix="/ 5" />
      </div>

      <div className="mt-6">
        <SakugaTabs
          label="Profile sections"
          items={[
            { value: "overview", label: "Overview" },
            { value: "ratings", label: `Ratings ${rated.length}` },
            { value: "watchlist", label: `Watchlist ${watchlist.length}` },
            { value: "reviews", label: `Reviews ${reviews.length}` },
          ]}
          selected={tab === "overview" ? 0 : tab === "ratings" ? 1 : tab === "watchlist" ? 2 : 3}
          onSelect={(_, value) => setTab(value)}
        />
      </div>

      <div className="mt-6">
        {tab === "overview" && (
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <div className="card p-5">
                <SectionHeader title="Recent activity" description={`What ${displayName} has been logging.`} className="mb-4" />
                {activity.length ? (
                  <ol className="space-y-3.5">
                    {activity.map((event) => (
                      <li key={event.id} className="flex items-start gap-2.5">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent/70" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11.5px] leading-snug text-muted">{event.detail}</p>
                          <p className="mt-0.5 text-[9px] text-faint">
                            <RelativeTime iso={event.createdAt} />
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-[11px] text-faint">Nothing logged yet.</p>
                )}
              </div>

              <div className="space-y-4">
                <div className="card p-5">
                  <SectionHeader title="Top genres" className="mb-3" />
                  <div className="space-y-2.5">
                    {genres.map((entry) => (
                      <div key={entry.genre} className="flex items-center gap-2.5">
                        <span className="w-[84px] shrink-0 truncate text-[10px] text-muted">{entry.genre}</span>
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-panel-3">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${(entry.count / maxGenre) * 100}%` }}
                          />
                        </div>
                        <span className="tabular w-4 text-right text-[9px] text-faint">{entry.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {match !== null && (
                  <div className="card p-5">
                    <p className="eyebrow">Taste match with you</p>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="tabular text-[30px] font-medium leading-none">{match}%</p>
                      <Stars value={(match / 100) * 5} />
                    </div>
                    <p className="mt-2 text-[10px] leading-relaxed text-faint">
                      Based on titles you have both rated. {match >= 80 ? "Alarmingly aligned." : match >= 60 ? "A workable disagreement." : "A healthy difference of opinion."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-5">
              <SectionHeader
                title="The five-star shelf"
                description="Titles this member has marked as favourites or rated a full five."
                className="mb-4"
              />
              {favourites.length ? (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {favourites.map((entry) => (
                    <PosterTile key={entry.title.id} title={entry.title} />
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-faint">No favourites yet.</p>
              )}
            </div>
          </div>
        )}

        {tab === "ratings" && (
          <div className="grid gap-2 md:grid-cols-2">
            {rated.length ? (
              rated.map(({ title, record }) => {
                const href = title.kind === "movie" ? `/movies/${title.id}` : `/series/${title.id}`;
                return (
                  <Link
                    key={title.id}
                    href={href}
                    className="flex items-center gap-3 rounded-xl border border-line bg-panel p-2.5 transition-colors hover:border-line-strong"
                  >
                    <div className="aspect-[2/3] w-9 shrink-0 overflow-hidden rounded border border-line">
                      <PosterArt title={title} showMeta={false} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-medium">{title.title}</p>
                      <p className="text-[9px] text-faint">
                        {title.year}
                        {record.watchedAt ? ` · ${formatDate(record.watchedAt)}` : ""}
                      </p>
                    </div>
                    <Stars value={record.rating} size={11} />
                    <span className="tabular w-4 text-right text-[10px] text-muted">{record.rating}</span>
                  </Link>
                );
              })
            ) : (
              <div className="md:col-span-2">
                <EmptyState title="No ratings yet" description="Ratings appear here as soon as a title gets stars." />
              </div>
            )}
          </div>
        )}

        {tab === "watchlist" && (
          <>
            {watchlist.length ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 xl:grid-cols-6">
                {watchlist.map((entry) => (
                  <PosterTile key={entry.title.id} title={entry.title} />
                ))}
              </div>
            ) : (
              <EmptyState title="The queue is empty" description="Nothing is waiting on this watchlist." />
            )}
          </>
        )}

        {tab === "reviews" && (
          <>
            {reviews.length ? (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} showTitle />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<MessageSquare className="size-4" />}
                title="No reviews"
                description="This member has not committed a take to the archive yet."
              />
            )}
          </>
        )}
      </div>

      {!isSelf && (
        <p className="mt-6 text-[10px] text-faint">
          Viewing {displayName}&apos;s shelf. Only {displayName} can change these ratings.
        </p>
      )}
    </div>
  );
}
