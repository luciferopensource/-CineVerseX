import Link from "next/link";
import type { ReactNode } from "react";
import { findTitle, members } from "@/lib/fixtures";
import { Brand } from "@/components/brand";
import { PosterArt } from "@/components/poster-art";
import { MemberAvatar } from "@/components/ui-kit";

const collage = ["dune-part-two", "past-lives", "shogun"] as const;

export default function AuthLayout({ children }: { children: ReactNode }) {
  const posters = collage.map((id) => findTitle(id)).filter((title) => title !== undefined);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.06fr_1fr]">
      <aside className="relative hidden min-h-screen overflow-hidden border-r border-line bg-panel lg:block">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute -left-10 top-[7%] aspect-[2/3] w-[46%] rotate-[-7deg] drop-shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
            {posters[0] && <PosterArt title={posters[0]} />}
          </div>
          <div className="absolute left-[31%] top-[22%] aspect-[2/3] w-[42%] rotate-[4deg] drop-shadow-[0_30px_60px_rgba(0,0,0,0.55)]">
            {posters[1] && <PosterArt title={posters[1]} />}
          </div>
          <div className="absolute left-[12%] top-[46%] aspect-[2/3] w-[38%] rotate-[9deg] opacity-80 drop-shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
            {posters[2] && <PosterArt title={posters[2]} />}
          </div>
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(10,9,16,0.97) 8%, rgba(10,9,16,0.72) 42%, rgba(10,9,16,0.12) 78%)",
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
          <p className="eyebrow mb-4">Invitation only · 3 members</p>
          <h2 className="display max-w-[430px] text-[54px] leading-[0.88] xl:text-[64px]">
            One library.
            <br />
            Three friends.
            <br />
            <span className="text-accent">Endless stories.</span>
          </h2>
          <p className="editorial mt-5 max-w-[360px] text-[17px] leading-snug text-muted">
            A private room for the films you argue about, the series you binge, and the
            movie nights nobody can agree on.
          </p>
          <div className="mt-7 flex items-center gap-3">
            <div className="flex -space-x-2">
              {members.map((member) => (
                <MemberAvatar key={member.id} member={member} size="sm" className="ring-2 ring-canvas" />
              ))}
            </div>
            <p className="text-[10.5px] leading-tight text-faint">
              Lucifer · Arpan · Kingsuk
              <br />
              Keeping the canon since January 2026
            </p>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-5 py-5 md:px-9">
          <Brand href="/login" />
          <Link
            href="/register"
            className="rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            Have an invite?
          </Link>
        </header>
        <div className="flex flex-1 items-center justify-center px-5 py-8 md:px-9 md:py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
        <footer className="px-5 pb-5 text-[9.5px] leading-relaxed text-faint md:px-9">
          Preview build · no credentials are checked · TMDB and OMDb keys stay server-side
        </footer>
      </main>
    </div>
  );
}
