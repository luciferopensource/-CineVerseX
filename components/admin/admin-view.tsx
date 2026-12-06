"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  Check,
  Copy,
  Crown,
  Database,
  KeyRound,
  Shield,
  Users,
} from "lucide-react";
import { formatDate } from "@/lib/format";
import { inviteCodes, memberById, members, titles } from "@/lib/fixtures";
import { isPollOpen } from "@/lib/selectors";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import {
  SakugaButton,
  SakugaInput,
  SakugaToggle,
  SakugaTooltip,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import {
  MemberAvatar,
  PageHeader,
  SectionHeader,
  StatCard,
  StatusPill,
} from "@/components/ui-kit";

export function AdminView() {
  const { state, currentMemberId } = useDemo();
  const toast = useToast();
  const member = memberById[currentMemberId];
  const inviteButton = useRef<SakugaButtonHandle>(null);
  const [email, setEmail] = useState("");
  const [generated, setGenerated] = useState<{ code: string; email: string }[]>([]);
  const [inviteOnly, setInviteOnly] = useState(true);
  const [memberPolls, setMemberPolls] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  if (member.role !== "owner") {
    return (
      <div>
        <PageHeader eyebrow="Administration" title="Owner only." description="This room belongs to Lucifer." />
        <div className="mt-7 rounded-2xl border border-dashed border-line-strong bg-panel/40 p-8 text-center">
          <Shield className="mx-auto size-6 text-faint" />
          <p className="mt-3 text-[13px] font-medium">You do not have access to administration</p>
          <p className="mx-auto mt-1.5 max-w-sm text-[11px] leading-relaxed text-faint">
            Only the group owner can manage invitations, members and backend settings.
          </p>
          <Link href="/dashboard" className="mt-4 inline-block text-[11px] font-medium text-accent">
            Back to the dashboard
          </Link>
        </div>
      </div>
    );
  }

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      toast("Invite code copied.");
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      toast("Copy failed — select the code manually.");
    }
  }

  const activeInvites = inviteCodes.filter((invite) => invite.active).length + generated.length;
  const activePolls = state.polls.filter((poll) => isPollOpen(poll)).length;

  function generateInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.includes("@")) {
      toast("Add a valid email first.");
      return;
    }
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    const code = `CINE-2026-${suffix}`;
    setGenerated((prev) => [{ code, email }, ...prev]);
    inviteButton.current?.done();
    toast(`Invite generated for ${email}.`);
    setEmail("");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title={
          <>
            The owner&apos;s <span className="editorial text-accent">desk.</span>
          </>
        }
        description="Invitations, members and the honest status of the backend. Everything on this page is a front-end preview until the Cloudflare layer is connected."
        actions={
          <span className="chip">
            <Crown className="size-3 text-gold" />
            Owner · {member.name}
          </span>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Members" value={members.length} icon={<Users className="size-4" />} />
        <StatCard label="Active invites" value={activeInvites} icon={<KeyRound className="size-4" />} />
        <StatCard label="Titles in library" value={titles.length} icon={<Database className="size-4" />} />
        <StatCard label="Open polls" value={activePolls} hint="Movie-night votes" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="card p-5">
          <SectionHeader
            title="Invitations"
            description="One code per person. Registration is closed without one."
            className="mb-4"
          />
          <form onSubmit={generateInvite} className="flex flex-col gap-2 sm:flex-row">
            <div className="min-w-0 flex-1">
              <SakugaInput
                value={email}
                onValueChange={setEmail}
                label="Email to invite"
                placeholder="friend@email.com"
                type="email"
                className="sk-input"
              />
            </div>
            <SakugaButton ref={inviteButton} type="submit" className="sk-btn shrink-0">
              Generate invite
            </SakugaButton>
          </form>
          <p className="mt-2 text-[9.5px] text-faint">
            Preview generation only — codes are not stored on a server.
          </p>

          <div className="mt-5 divide-y divide-line border-t border-line">
            {[...generated.map((entry) => ({ ...entry, note: "Generated just now", active: true })), ...inviteCodes.map((entry) => ({ ...entry, email: entry.note, note: entry.note }))].map(
              (invite) => (
                <div key={invite.code} className="flex items-center gap-3 py-2.5">
                  <code className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-muted">
                    {invite.code}
                  </code>
                  <span className="hidden max-w-[140px] truncate text-[9px] text-faint sm:block">
                    {invite.email}
                  </span>
                  <StatusPill
                    status={invite.active ? "watchlist" : "none"}
                    label={invite.active ? "Active" : "Used"}
                  />
                  <button
                    type="button"
                    onClick={() => void copy(invite.code)}
                    aria-label={`Copy invite ${invite.code}`}
                    className="text-faint transition-colors hover:text-ink"
                  >
                    {copied === invite.code ? (
                      <Check className="size-3.5 text-success" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </div>
              ),
            )}
          </div>
        </div>

        <div className="card p-5">
          <SectionHeader title="Group settings" description="Preview switches until the backend config exists." className="mb-2" />
          <div className="flex items-center justify-between gap-4 border-b border-line py-3.5">
            <div>
              <p className="text-[11.5px] font-medium">Invite-only registration</p>
              <p className="mt-0.5 text-[9.5px] text-faint">No public sign-up form.</p>
            </div>
            <SakugaToggle
              checked={inviteOnly}
              onChange={(value) => {
                setInviteOnly(value);
                toast(value ? "Registration locked to invites." : "Open registration is a product decision — preview only.");
              }}
              label="Invite-only registration"
            />
          </div>
          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-[11.5px] font-medium">Members can start polls</p>
              <p className="mt-0.5 text-[9.5px] text-faint">Lucifer, Arpan and Kingsuk all get a ballot.</p>
            </div>
            <SakugaToggle
              checked={memberPolls}
              onChange={(value) => {
                setMemberPolls(value);
                toast("Poll permissions updated in the preview.");
              }}
              label="Members can start polls"
            />
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-lg border border-line bg-panel-2 p-3">
            <SakugaTooltip
              text="The Cloudflare plan uses Workers for the API, D1 for relational data and R2 for avatar files. No request is made from the browser in this preview."
              label="About the backend plan"
            />
            <p className="text-[9.5px] leading-relaxed text-faint">
              Group configuration lives in the Worker config in production. These toggles do not
              write anywhere yet.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="card p-5">
          <SectionHeader title="Members" description="Roles and automatic joining dates." className="mb-3" />
          <div className="divide-y divide-line">
            {members.map((entry) => (
              <div key={entry.id} className="flex items-center gap-3 py-3">
                <MemberAvatar member={entry} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-[11.5px] font-medium">
                    {entry.name}
                    {entry.role === "owner" && <Crown className="size-3 text-gold" />}
                  </p>
                  <p className="text-[9px] text-faint">
                    {entry.handle} · joined {formatDate(entry.joinedAt)}
                  </p>
                </div>
                <span className="chip">{entry.role === "owner" ? "Owner" : "Member"}</span>
                <Link
                  href={entry.id === currentMemberId ? "/profile" : `/profile/${entry.id}`}
                  className="text-[9.5px] text-accent hover:underline"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-3 border-t border-line pt-3 text-[9.5px] text-faint">
            Removing members and transferring ownership are disabled in the preview; both need the
            backend and a confirmation flow.
          </p>
        </div>

        <div className="card p-5">
          <SectionHeader title="Backend readiness" description="Front end is done; persistence is not." className="mb-3" />
          <ul className="space-y-2.5">
            {[
              ["Interface, routes and Sakuga controls", "Complete"],
              ["Typed service interfaces", "Complete"],
              ["Cloudflare Workers API", "Pending"],
              ["D1 schema and migrations", "Pending"],
              ["TMDB + OMDb server routes", "Pending"],
              ["R2 avatar uploads", "Pending"],
              ["Web push + realtime activity", "Pending"],
            ].map(([label, status]) => (
              <li key={label} className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-muted">{label}</span>
                <span
                  className={
                    status === "Complete"
                      ? "text-[9px] font-medium uppercase tracking-[0.1em] text-success"
                      : "text-[9px] font-medium uppercase tracking-[0.1em] text-faint"
                  }
                >
                  {status}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-[9.5px] leading-relaxed text-faint">
            The contract for each pending service lives in <span className="font-mono">lib/services</span>.
            Nothing here calls TMDB or OMDb from the browser.
          </p>
        </div>
      </div>

      <p className="mt-6 text-[10px] text-faint">
        Group created January 2026 · {members.length} members · {state.reviews.length} reviews ·{" "}
        {titles.length} titles in the sample catalogue.
      </p>
    </div>
  );
}
