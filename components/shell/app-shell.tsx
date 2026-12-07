"use client";

import { useState, type ReactNode } from "react";
import { Popcorn } from "lucide-react";
import { MobileNav } from "./mobile-nav";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-canvas"
      >
        Skip to content
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
        <main id="main" className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-7 md:px-7 md:py-9 xl:px-10">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-[1500px] border-t border-line px-4 py-6 md:px-7 xl:px-10">
          <div className="flex flex-col gap-2 text-[10px] leading-relaxed text-faint md:flex-row md:items-center md:justify-between">
            <span className="inline-flex items-center gap-1.5">
              <Popcorn className="size-3" />
              CineVerseX — One Library. Three Friends. Endless Stories.
            </span>
            <span className="text-faint/70">
              Private preview · changes stay in this browser · metadata from TMDB, TVDB and OMDb
            </span>
          </div>
          <div className="mt-3 flex flex-col gap-1 border-t border-line/70 pt-3 text-[9px] leading-relaxed text-faint/60">
            <span>
              This product uses the TMDB API but is not endorsed or certified by TMDB. TVDB and
              OMDb data are used under their respective terms.
            </span>
            <span className="flex flex-wrap gap-x-3 gap-y-1">
              <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="hover:text-faint">
                TMDB
              </a>
              <a href="https://thetvdb.com/" target="_blank" rel="noopener noreferrer" className="hover:text-faint">
                TheTVDB
              </a>
              <a href="https://www.omdbapi.com/" target="_blank" rel="noopener noreferrer" className="hover:text-faint">
                OMDb
              </a>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
