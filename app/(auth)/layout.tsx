import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { getMemberFromSession } from "@/lib/server/access";

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  if (await getMemberFromSession(await headers())) redirect("/dashboard");

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.06fr_1fr]">
      <aside className="relative hidden min-h-screen overflow-hidden border-r border-line bg-panel lg:block">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute -left-20 top-[12%] size-[420px] rounded-full border border-accent/20" />
          <div className="absolute left-[24%] top-[26%] size-[360px] rounded-full border border-line-strong/70" />
          <div className="absolute left-[8%] top-[44%] size-[280px] rotate-12 rounded-[40px] border border-line-strong/60" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(10,9,16,0.98) 8%, rgba(10,9,16,0.7) 42%, rgba(10,9,16,0.2) 78%)",
            }}
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
          <p className="eyebrow mb-4">Invitation only · private library</p>
          <h2 className="display max-w-[430px] text-[54px] leading-[0.88] xl:text-[64px]">
            One library.
            <br />
            Your friends.
            <br />
            <span className="text-accent">Endless stories.</span>
          </h2>
          <p className="editorial mt-5 max-w-[360px] text-[17px] leading-snug text-muted">
            A private room for the films you argue about, the series you binge, and the
            movie nights nobody can agree on.
          </p>
          <div className="mt-7 flex items-center gap-3">
            <div className="flex -space-x-2">
              {["#ff5fa8", "#7ad7f0", "#e8c37a"].map((colour) => (
                <span
                  key={colour}
                  className="size-8 rounded-full border-2 border-canvas"
                  style={{ background: colour }}
                />
              ))}
            </div>
            <p className="max-w-[260px] text-[10.5px] leading-tight text-faint">
              The first owner sets up the club. Friends join only with a private invitation.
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
          Private film club · provider keys stay server-side
        </footer>
      </main>
    </div>
  );
}
