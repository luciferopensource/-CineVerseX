"use client";

import Image from "next/image";
import { Building2 } from "lucide-react";
import type { ProviderCompany } from "@/lib/server/providers";
import { tmdbCompanyUrl } from "./title-scoreboard";

export function ProductionCompanies({
  companies,
  fallbackNames,
}: {
  companies: ProviderCompany[];
  fallbackNames: string[];
}) {
  const rows = companies.length
    ? companies
    : fallbackNames.map((name, index) => ({
        id: 0,
        name,
        logoUrl: null,
        originCountry: null,
        _index: index,
      }));

  if (!rows.length) return null;

  return (
    <section>
      <div className="flex items-center gap-2">
        <Building2 className="size-3.5 text-accent" />
        <p className="eyebrow">Production companies</p>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {rows.map((company) => {
          const href = tmdbCompanyUrl(company.id);
          const content = (
            <>
              {company.logoUrl ? (
                <span className="relative h-7 w-14 shrink-0 rounded border border-line bg-white/90">
                  <Image src={company.logoUrl} alt="" fill sizes="56px" className="object-contain p-1" />
                </span>
              ) : (
                <span className="grid size-7 shrink-0 place-items-center rounded border border-line bg-panel-2 text-[9px] text-faint">
                  {company.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="min-w-0">
                <span className="block truncate text-[10.5px] font-medium">{company.name}</span>
                <span className="block text-[8.5px] text-faint">
                  {company.originCountry ?? "Company"}
                  {href ? " · TMDB company" : " · no provider link"}
                </span>
              </span>
            </>
          );

          return href ? (
            <a
              key={`${company.id}-${company.name}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-lg border border-line bg-panel px-3 py-2 transition-colors hover:border-line-strong"
            >
              {content}
            </a>
          ) : (
            <div
              key={`${company.id}-${company.name}`}
              className="flex items-center gap-2.5 rounded-lg border border-line bg-panel px-3 py-2"
            >
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}
