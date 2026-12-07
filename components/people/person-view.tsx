"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, UserRound } from "lucide-react";
import type { ProviderPersonDetail } from "@/lib/server/providers";
import { formatDate } from "@/lib/format";
import { SectionHeader } from "@/components/ui-kit";

function yearFromDate(value: string | null): string {
  return value?.slice(0, 4) ?? "—";
}

export function PersonView({ person }: { person: ProviderPersonDetail }) {
  const [expanded, setExpanded] = useState(false);
  const initial = person.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-6 md:px-7 md:py-9">
      <Link
        href="/discover"
        className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-faint transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Back to discover
      </Link>

      <div className="mt-5 grid gap-6 md:grid-cols-[220px_1fr] lg:grid-cols-[260px_1fr]">
        <div className="mx-auto w-full max-w-[240px] md:mx-0">
          <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-line bg-panel-2">
            {person.profileUrl ? (
              <Image
                src={person.profileUrl}
                alt={`${person.name} portrait`}
                fill
                sizes="(max-width: 768px) 240px, 260px"
                priority
                className="object-cover"
              />
            ) : (
              <span className="grid h-full place-items-center text-4xl font-medium text-faint">
                {initial}
              </span>
            )}
          </div>
          <div className="mt-3 rounded-xl border border-line bg-panel p-3.5">
            <p className="eyebrow">Personal details</p>
            <dl className="mt-2.5 space-y-2 text-[10.5px]">
              <div className="flex items-start justify-between gap-2">
                <dt className="text-faint">Known for</dt>
                <dd className="text-right text-muted">{person.knownForDepartment}</dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="inline-flex items-center gap-1 text-faint">
                  <CalendarDays className="size-3" /> Born
                </dt>
                <dd className="text-right text-muted">{person.birthday ? formatDate(person.birthday) : "N/A"}</dd>
              </div>
              {person.deathday ? (
                <div className="flex items-start justify-between gap-2">
                  <dt className="text-faint">Died</dt>
                  <dd className="text-right text-muted">{formatDate(person.deathday)}</dd>
                </div>
              ) : null}
              <div className="flex items-start justify-between gap-2">
                <dt className="inline-flex items-center gap-1 text-faint">
                  <MapPin className="size-3" /> From
                </dt>
                <dd className="text-right text-muted">{person.placeOfBirth ?? "N/A"}</dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="text-faint">TMDB</dt>
                <dd className="text-right text-muted">#{person.id}</dd>
              </div>
            </dl>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
              <a
                href={`https://www.themoviedb.org/person/${person.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[9.5px] text-faint hover:text-accent"
              >
                TMDB profile <ArrowUpRight className="size-3" />
              </a>
              {person.imdbId ? (
                <a
                  href={`https://www.imdb.com/name/${person.imdbId}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[9.5px] text-faint hover:text-accent"
                >
                  IMDb profile <ArrowUpRight className="size-3" />
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
            <UserRound className="size-3.5 text-accent" />
            Person profile
          </div>
          <h1 className="display mt-2 text-[38px] leading-[0.95] md:text-[54px]">{person.name}</h1>
          <p className="mt-2 text-[11px] text-faint">
            {yearFromDate(person.birthday)}
            {person.deathday ? `–${yearFromDate(person.deathday)}` : ""}
            {person.placeOfBirth ? ` · ${person.placeOfBirth}` : ""}
          </p>

          <div className="mt-5 rounded-xl border border-line bg-panel p-4">
            <p className="eyebrow">Biography</p>
            {person.biography ? (
              <>
                <p className={`mt-2 whitespace-pre-line text-[12px] leading-relaxed text-muted ${!expanded ? "line-clamp-6" : ""}`}>
                  {person.biography}
                </p>
                {person.biography.length > 600 ? (
                  <button
                    type="button"
                    onClick={() => setExpanded((value) => !value)}
                    className="mt-2 text-[10px] font-medium text-accent hover:underline"
                  >
                    {expanded ? "Show less" : "Read full biography"}
                  </button>
                ) : null}
              </>
            ) : (
              <p className="mt-2 text-[11.5px] text-faint">TMDB has no biography for this person.</p>
            )}
          </div>

          <div className="mt-7">
            <SectionHeader title="Known for" description={`${person.credits.length} TMDB credits`} />
            {person.credits.length ? (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {person.credits.map((credit) => {
                  const href =
                    credit.kind === "movie" ? `/movies/tmdb-${credit.id}` : `/series/tmdb-${credit.id}`;
                  return (
                    <Link
                      key={`${credit.kind}-${credit.id}`}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group overflow-hidden rounded-xl border border-line bg-panel transition-colors hover:border-line-strong"
                    >
                      <span className="relative block aspect-[2/3] overflow-hidden bg-panel-2">
                        {credit.posterUrl ? (
                          <Image
                            src={credit.posterUrl}
                            alt=""
                            fill
                            sizes="(max-width: 640px) 45vw, 180px"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <span className="grid h-full place-items-center px-2 text-center text-[9px] text-faint">
                            No artwork
                          </span>
                        )}
                      </span>
                      <span className="block p-2.5">
                        <span className="line-clamp-2 block text-[10.5px] font-medium">{credit.title}</span>
                        <span className="mt-1 block text-[9px] text-faint">
                          {credit.year ?? "—"} · {credit.kind === "movie" ? "Film" : "Series"}
                        </span>
                        {credit.character ? (
                          <span className="mt-0.5 line-clamp-1 block text-[9px] text-muted">
                            as {credit.character}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-[11px] text-faint">No combined credits were returned by TMDB.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
