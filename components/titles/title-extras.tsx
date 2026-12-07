"use client";

import type { Title } from "@/lib/types";
import type { TitleExperience } from "@/lib/server/title-experience";
import { SectionHeader } from "@/components/ui-kit";
import { AwardsBoxOffice } from "./awards-box-office";
import { Contributions } from "./contributions";
import { ParentsGuide } from "./parents-guide";
import { RecentlyViewed } from "./recently-viewed";
import { TechnicalSpecs } from "./technical-specs";
import { TriviaFaq } from "./trivia-faq";

export function TitleExtras({
  title,
  experience,
}: {
  title: Title;
  experience: TitleExperience;
}) {
  const composer =
    experience.credits?.crew.find((person) => person.job === "Original Music Composer")?.name ??
    null;

  return (
    <div className="space-y-10">
      <section>
        <SectionHeader
          title="Awards, critic score & box office"
          description="Provider summaries stay separate from CineVerseX member ratings."
        />
        <div className="mt-4">
          <AwardsBoxOffice title={title} omdb={experience.omdb} tmdb={experience.tmdb} />
        </div>
      </section>

      <section>
        <SectionHeader
          title="Parents guide"
          description="Official regional certification plus a clearly separate community guide."
        />
        <div className="mt-4">
          <ParentsGuide
            title={title}
            certifications={experience.certifications}
            tmdb={experience.tmdb}
            keywords={experience.keywords}
          />
        </div>
      </section>

      <section>
        <SectionHeader
          title="Did you know, trivia & FAQ"
          description="No scraped IMDb datasets; sourced answers and labelled member notes only."
        />
        <div className="mt-4">
          <TriviaFaq title={title} soundtrackComposer={composer} />
        </div>
      </section>

      <section>
        <SectionHeader
          title="Contribute a correction"
          description="Suggestions stay pending until the owner reviews them."
        />
        <div className="mt-4">
          <Contributions slug={title.id} />
        </div>
      </section>

      <section>
        <SectionHeader
          title="Technical specifications"
          description="Only values returned by a configured provider are shown."
        />
        <div className="mt-4">
          <TechnicalSpecs title={title} tmdb={experience.tmdb} omdb={experience.omdb} />
        </div>
      </section>

      <section>
        <SectionHeader
          title="Recently viewed"
          description="Local to the current member; private browsing history is not shared."
        />
        <div className="mt-4">
          <RecentlyViewed currentTitleId={title.id} />
        </div>
      </section>
    </div>
  );
}
