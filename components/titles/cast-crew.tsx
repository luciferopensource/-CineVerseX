"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, UserRound, Users } from "lucide-react";
import type { Title } from "@/lib/types";
import type { ProviderCastMember, ProviderCredits, ProviderCrewMember } from "@/lib/server/providers";
import { SakugaButton, SakugaSecondaryButton } from "@/components/sakuga/controls";
import { EmptyState } from "@/components/ui-kit";

const PREVIEW_JOBS = new Set([
  "Director",
  "Writer",
  "Screenplay",
  "Story",
  "Producer",
  "Executive Producer",
  "Original Music Composer",
  "Director of Photography",
  "Editor",
]);

const WRITING_JOBS = new Set(["Writer", "Screenplay", "Story", "Teleplay"]);

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function profileUrl(personId: number): string {
  return `https://www.themoviedb.org/person/${personId}`;
}

function localProfileUrl(personId: number): string {
  return `/people/${personId}`;
}

function Profile({
  name,
  url,
  size = "size-14",
}: {
  name: string;
  url: string | null;
  size?: string;
}) {
  if (url) {
    return (
      <span className={`relative shrink-0 overflow-hidden rounded-lg border border-line bg-panel-2 ${size}`}>
        <Image src={url} alt={`${name} portrait`} fill sizes="112px" loading="eager" className="object-cover" />
      </span>
    );
  }
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-lg border border-line bg-panel-2 text-[10px] font-semibold text-muted ${size}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

function ExternalPersonLink({
  id,
  name,
  className,
}: {
  id: number;
  name: string;
  className?: string;
}) {
  return (
    <a
      href={profileUrl(id)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 transition-colors hover:text-accent ${className ?? ""}`}
      title={`Open ${name} on TMDB`}
    >
      {name}
      <ArrowUpRight className="size-2.5 shrink-0" aria-hidden="true" />
    </a>
  );
}

function LocalPersonLink({ id, name }: { id: number; name: string }) {
  return (
    <Link
      href={localProfileUrl(id)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open CineVerseX profile for ${name}`}
      className="inline-flex shrink-0 items-center gap-1 rounded border border-line px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.08em] text-faint transition-colors hover:text-accent"
    >
      <UserRound className="size-2.5" aria-hidden="true" />
      CVX
    </Link>
  );
}

function MainCredits({ cast, crew }: { cast: ProviderCastMember[]; crew: ProviderCrewMember[] }) {
  const director = crew.find((person) => person.job === "Director") ?? null;
  const writers = useMemo(() => {
    const seen = new Set<number>();
    return crew
      .filter((person) => WRITING_JOBS.has(person.job))
      .filter((person) => {
        if (seen.has(person.id)) return false;
        seen.add(person.id);
        return true;
      })
      .slice(0, 3);
  }, [crew]);
  const stars = cast.slice(0, 5);

  if (!director && !writers.length && !stars.length) return null;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Main credits</p>
          <p className="mt-1 text-[11px] text-faint">
            Principal names and portraits from TMDB credits.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {director ? (
          <article className="rounded-xl border border-line bg-panel p-3">
            <p className="text-[9px] uppercase tracking-[0.14em] text-faint">Director</p>
            <div className="mt-2.5 flex items-center gap-3">
              <Profile name={director.name} url={director.profileUrl} size="size-11" />
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium">
                  <ExternalPersonLink id={director.id} name={director.name} />
                </p>
                <p className="mt-0.5 text-[9.5px] text-faint">Directing</p>
                <div className="mt-1"><LocalPersonLink id={director.id} name={director.name} /></div>
              </div>
            </div>
          </article>
        ) : null}

        {writers.length ? (
          <article className="rounded-xl border border-line bg-panel p-3">
            <p className="text-[9px] uppercase tracking-[0.14em] text-faint">
              Writer{writers.length === 1 ? "" : "s"}
            </p>
            <div className="mt-2 space-y-2">
              {writers.map((writer) => (
                <div key={writer.id} className="flex items-center gap-2.5">
                  <Profile name={writer.name} url={writer.profileUrl} size="size-8" />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-medium">
                      <ExternalPersonLink id={writer.id} name={writer.name} />
                    </p>
                    <p className="text-[9px] text-faint">{writer.job}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ) : null}

        {stars.length ? (
          <article className="rounded-xl border border-line bg-panel p-3 sm:col-span-2 lg:col-span-1">
            <p className="text-[9px] uppercase tracking-[0.14em] text-faint">Stars</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-2">
              {stars.map((star) => (
                <div key={star.id} className="min-w-[92px]">
                  <Profile name={star.name} url={star.profileUrl} size="size-9" />
                  <p className="mt-1.5 line-clamp-1 text-[10px] font-medium">
                    <ExternalPersonLink id={star.id} name={star.name} />
                  </p>
                  <p className="line-clamp-1 text-[8.5px] text-faint">{star.character ?? "Cast"}</p>
                </div>
              ))}
            </div>
          </article>
        ) : null}
      </div>
    </section>
  );
}

function CrewGroups({ crew }: { crew: ProviderCrewMember[] }) {
  const groups = useMemo(() => {
    const byDepartment = new Map<string, Map<string, ProviderCrewMember[]>>();
    for (const person of crew) {
      const jobs = byDepartment.get(person.department) ?? new Map<string, ProviderCrewMember[]>();
      const people = jobs.get(person.job) ?? [];
      if (!people.some((entry) => entry.id === person.id)) people.push(person);
      jobs.set(person.job, people);
      byDepartment.set(person.department, jobs);
    }
    return [...byDepartment.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [crew]);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {groups.map(([department, jobs]) => (
        <section key={department} className="rounded-xl border border-line bg-panel p-4">
          <p className="eyebrow">{department}</p>
          <div className="mt-3 space-y-3">
            {[...jobs.entries()].map(([job, people]) => (
              <div key={job}>
                <p className="text-[9px] uppercase tracking-[0.14em] text-faint">{job}</p>
                <div className="mt-1.5 space-y-1.5">
                  {people.map((person) => (
                    <div key={`${person.id}-${person.job}`} className="flex items-center gap-2.5">
                      <Profile name={person.name} url={person.profileUrl} size="size-7" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-medium">
                          <ExternalPersonLink id={person.id} name={person.name} />
                        </p>
                        {person.episodeCount ? (
                          <p className="text-[9px] text-faint">
                            {person.episodeCount} episode{person.episodeCount === 1 ? "" : "s"}
                          </p>
                        ) : null}
                      </div>
                      <LocalPersonLink id={person.id} name={person.name} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function CastCrewPanel({
  title,
  credits,
}: {
  title: Title;
  credits: ProviderCredits | null;
}) {
  const [expanded, setExpanded] = useState(false);
  const cast = credits?.cast ?? [];
  const crew = credits?.crew ?? [];
  const visibleCast = expanded ? cast : cast.slice(0, 12);
  const previewCrew = expanded
    ? crew
    : crew.filter((person) => PREVIEW_JOBS.has(person.job)).slice(0, 24);

  if (!credits || (!cast.length && !crew.length)) {
    return (
      <div className="space-y-6">
        <EmptyState
          icon={<Users className="size-4" />}
          title="Full credits are temporarily unavailable"
          description="Provider credits could not be loaded. The names below are the locally cached leads."
        />
        <div className="grid gap-2 sm:grid-cols-2">
          {title.cast.map((person) => (
            <div
              key={person}
              className="flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2.5"
            >
              <span className="grid size-7 place-items-center rounded-full bg-panel-2 text-[9px] font-semibold text-faint">
                {initials(person)}
              </span>
              <span className="truncate text-[11.5px]">{person}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <MainCredits cast={cast} crew={crew} />

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Cast</p>
            <p className="mt-1 text-[11px] text-faint">
              {cast.length} credited performer{cast.length === 1 ? "" : "s"} from TMDB
              {title.kind === "series" ? " aggregate credits" : ""}.
            </p>
          </div>
          <span className="text-[10px] text-faint">
            Showing {visibleCast.length} of {cast.length}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCast.map((person) => (
            <article key={person.id} className="relative rounded-xl border border-line bg-panel p-3 pr-14">
              <a
                href={profileUrl(person.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3"
                aria-label={`Open ${person.name} on TMDB`}
              >
                <Profile name={person.name} url={person.profileUrl} size="size-14" />
                <span className="min-w-0">
                  <span className="block truncate text-[11.5px] font-medium transition-colors hover:text-accent">
                    {person.name}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-[10px] leading-snug text-muted">
                    {person.character ? `as ${person.character}` : "Role not listed"}
                  </span>
                  <span className="mt-1 block text-[9px] text-faint">
                    Billing {person.order + 1}
                    {person.episodeCount ? ` · ${person.episodeCount} episodes` : ""}
                  </span>
                </span>
              </a>
              <div className="absolute right-2 top-2">
                <LocalPersonLink id={person.id} name={person.name} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Crew</p>
            <p className="mt-1 text-[11px] text-faint">
              {crew.length} credited crew role{crew.length === 1 ? "" : "s"}, grouped by department.
            </p>
          </div>
          {expanded ? (
            <SakugaSecondaryButton className="sk-btn sk-btn--sm" onPress={() => setExpanded(false)}>
              Show leading credits
            </SakugaSecondaryButton>
          ) : (
            <SakugaButton className="sk-btn sk-btn--sm" onPress={() => setExpanded(true)}>
              See full cast &amp; crew
            </SakugaButton>
          )}
        </div>
        <div className="mt-4">
          <CrewGroups crew={previewCrew} />
        </div>
        {!expanded && crew.length > previewCrew.length ? (
          <p className="mt-3 text-[10px] text-faint">
            {crew.length - previewCrew.length} more crew roles are available in the full view.
          </p>
        ) : null}
      </section>
    </div>
  );
}
