"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Users } from "lucide-react";
import type { Title } from "@/lib/types";
import type { ProviderCredits, ProviderCrewMember } from "@/lib/server/providers";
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

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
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

function PersonLink({ id, name }: { id: number; name: string }) {
  return (
    <Link href={`/people/${id}`} className="inline-flex items-center gap-1 hover:text-accent">
      {name}
      <ArrowUpRight className="size-2.5" />
    </Link>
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
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-medium">
                          <PersonLink id={person.id} name={person.name} />
                        </p>
                        {person.episodeCount ? (
                          <p className="text-[9px] text-faint">{person.episodeCount} episodes</p>
                        ) : null}
                      </div>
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
            <article
              key={person.id}
              className="flex items-center gap-3 rounded-xl border border-line bg-panel p-3"
            >
              <Profile name={person.name} url={person.profileUrl} size="size-14" />
              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-medium">
                  <PersonLink id={person.id} name={person.name} />
                </p>
                <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-muted">
                  {person.character ? `as ${person.character}` : "Role not listed"}
                </p>
                <p className="mt-1 text-[9px] text-faint">
                  Billing {person.order + 1}
                  {person.episodeCount ? ` · ${person.episodeCount} episodes` : ""}
                </p>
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
