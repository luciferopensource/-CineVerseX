"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  Award,
  Bell,
  Film,
  KeyRound,
  MessageSquare,
  Sparkles,
  Vote,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { NotificationKind } from "@/lib/types";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import { SakugaButton, SakugaTabs, type SakugaButtonHandle } from "@/components/sakuga/controls";
import { EmptyState, PageHeader, SectionHeader } from "@/components/ui-kit";

const icons: Record<NotificationKind, LucideIcon> = {
  recommendation: Sparkles,
  review: MessageSquare,
  poll: Vote,
  invite: KeyRound,
  library: Film,
  milestone: Award,
};

export function NotificationsView() {
  const { state, markNotificationRead, markAllNotificationsRead } = useDemo();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [tab, setTab] = useState("all");
  const unread = state.notifications.filter((notification) => !notification.read);
  const list = tab === "unread" ? unread : state.notifications;

  function markAll() {
    if (!unread.length) {
      toast("Everything is already read.");
      return;
    }
    markAllNotificationsRead();
    button.current?.done();
    toast("All notifications marked as read.");
  }

  const groups = [
    { label: "Unread", items: list.filter((notification) => !notification.read) },
    { label: "Earlier", items: list.filter((notification) => notification.read) },
  ].filter((group) => group.items.length);

  return (
    <div>
      <PageHeader
        eyebrow="Notifications"
        title={
          <>
            The group, <span className="editorial text-accent">pinging.</span>
          </>
        }
        description="Recommendations, reviews, votes and library changes. Everything stays inside the group."
        actions={
          <>
            <SakugaButton ref={button} className="sk-btn" onPress={markAll}>
              Mark all read
            </SakugaButton>
            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:text-ink"
            >
              Preferences
            </Link>
          </>
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <SakugaTabs
          label="Filter notifications"
          items={[
            { value: "all", label: `All ${state.notifications.length}` },
            { value: "unread", label: `Unread ${unread.length}` },
          ]}
          selected={tab === "all" ? 0 : 1}
          onSelect={(_, value) => setTab(value)}
        />
        <p className="text-[10.5px] text-faint">
          {unread.length ? `${unread.length} waiting` : "You are caught up"}
        </p>
      </div>

      <div className="mt-7 space-y-8">
        {groups.map((group) => (
          <section key={group.label}>
            <div className="mb-3 flex items-center gap-3">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-faint">
                {group.label}
              </h2>
              <span className="h-px flex-1 bg-line" />
              <span className="text-[9px] text-faint">{group.items.length}</span>
            </div>
            <div className="space-y-2">
              {group.items.map((notification) => {
                const Icon = icons[notification.kind];
                const href = notification.href ?? "/dashboard";
                return (
                  <Link
                    key={notification.id}
                    href={href}
                    onClick={() => markNotificationRead(notification.id)}
                    className={cn(
                      "group flex items-start gap-3 rounded-xl border p-3.5 transition-colors",
                      notification.read
                        ? "border-line bg-panel/70 hover:border-line-strong"
                        : "border-accent/20 bg-panel hover:border-accent/35",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full border",
                        notification.read
                          ? "border-line bg-panel-2 text-faint"
                          : "border-accent/25 bg-accent/10 text-accent",
                      )}
                    >
                      <Icon className="size-4" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <p className={cn("truncate text-[12px]", notification.read ? "text-muted" : "font-medium text-ink")}>
                          {notification.title}
                        </p>
                        {!notification.read && <span className="size-1.5 shrink-0 rounded-full bg-accent" />}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-faint">
                        {notification.body}
                      </p>
                      <p className="mt-1 text-[9px] text-faint/80">{formatDate(notification.createdAt)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {!groups.length && (
        <div className="mt-7">
          <EmptyState
            icon={<Bell className="size-4" />}
            title="All quiet in the verse"
            description="New recommendations, reviews and votes will show up here."
          />
        </div>
      )}

      <section className="mt-9 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <SectionHeader title="Browser push" description="Get a ping when a poll opens or a friend recommends something." className="mb-3" />
          <Link href="/settings" className="text-[10.5px] font-medium text-accent">
            Enable browser notifications in Settings
          </Link>
        </div>
        <div className="card p-5">
          <SectionHeader title="What generates a notification" className="mb-3" />
          <ul className="space-y-2 text-[10.5px] text-muted">
            <li>· A friend recommends a title directly to you.</li>
            <li>· Someone reviews or rates a title on your shelf.</li>
            <li>· A movie-night poll opens or closes.</li>
            <li>· An invitation is redeemed or the library changes.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
