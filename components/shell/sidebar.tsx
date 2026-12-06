"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { memberById } from "@/lib/fixtures";
import { unreadCount } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { Brand } from "@/components/brand";
import { CurrentAvatar } from "@/components/current-avatar";
import { navSections } from "./nav";

export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { state, currentMemberId } = useDemo();
  const member = memberById[currentMemberId];
  const unread = unreadCount(state);

  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-7">
      {navSections.map((section) => {
        const items = section.items.filter((item) => !item.ownerOnly || member.role === "owner");
        if (!items.length) return null;
        return (
          <div key={section.title}>
            <p className="eyebrow mb-2 px-3">{section.title}</p>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[12.5px] transition-colors",
                        active
                          ? "bg-panel-2 text-ink"
                          : "text-muted hover:bg-panel-2/60 hover:text-ink",
                      )}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-accent" />
                      )}
                      <Icon
                        strokeWidth={1.7}
                        className={cn(
                          "size-[15px] shrink-0",
                          active ? "text-accent" : "text-faint group-hover:text-muted",
                        )}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge === "notifications" && unread > 0 && (
                        <span className="grid min-w-[19px] place-items-center rounded-full bg-accent px-1 py-0.5 text-[9px] font-bold tabular leading-none text-[#120f18]">
                          {unread}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const { currentMemberId } = useDemo();
  const member = memberById[currentMemberId];

  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-line bg-panel/55 lg:flex">
      <div className="px-5 pb-5 pt-6">
        <Brand />
      </div>
      <div className="flex-1 overflow-y-auto px-2.5 pb-5">
        <NavList />
      </div>
      <div className="border-t border-line p-2.5">
        <Link
          href="/profile"
          className="flex items-center gap-2.5 rounded-xl p-2 transition-colors hover:bg-panel-2"
        >
          <CurrentAvatar size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-medium">{member.name}</span>
            <span className="block truncate text-[10px] text-faint">
              {member.role === "owner" ? "Owner" : "Member"} · joined {formatDate(member.joinedAt)}
            </span>
          </span>
          <Settings className="size-3.5 text-faint" />
        </Link>
        <p className="mt-2 px-2 pb-1 text-[9px] leading-relaxed text-faint/80">
          Preview build · stored only in this browser
        </p>
      </div>
    </aside>
  );
}
