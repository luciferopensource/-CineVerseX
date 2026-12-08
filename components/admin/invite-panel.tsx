"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, KeyRound, Loader2, Plus, ShieldOff } from "lucide-react";
import { formatDate } from "@/lib/format";
import {
  SakugaButton,
  SakugaInput,
  SakugaTooltip,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import { useToast } from "@/components/sakuga/toast";

type Invitation = {
  id: string;
  max_uses: number;
  redeemed_count: number;
  expires_at: string;
  revoked_at: string | null;
  created_at: string;
  created_by: string;
};

type CreatedInvitation = {
  id: string;
  token: string;
  maxUses: number;
  expiresAt: string;
};

export function InvitePanel({ onCountChange }: { onCountChange?: (count: number) => void }) {
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [created, setCreated] = useState<CreatedInvitation | null>(null);
  const [expiryDays, setExpiryDays] = useState("7");
  const [maxUses, setMaxUses] = useState("1");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/invites", { cache: "no-store" });
      const body = (await response.json()) as { invitations?: Invitation[]; error?: string };
      if (!response.ok) throw new Error(body.error ?? "Could not load invitations.");
      setInvitations(body.invitations ?? []);
      onCountChange?.(
        (body.invitations ?? []).filter(
          (invite) => !invite.revoked_at && new Date(invite.expires_at) > new Date(),
        ).length,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load invitations.");
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const days = Math.max(1, Math.min(90, Number(expiryDays) || 7));
      const uses = Math.max(1, Math.min(10, Number(maxUses) || 1));
      const expiresAt = new Date(Date.now() + days * 86400000).toISOString();
      const response = await fetch("/api/invites", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ maxUses: uses, expiresAt }),
      });
      const body = (await response.json()) as { invitation?: CreatedInvitation; error?: string };
      if (!response.ok || !body.invitation) {
        throw new Error(body.error ?? "Could not create an invitation.");
      }
      setCreated(body.invitation);
      setEmail("");
      button.current?.done();
      toast("Invitation created. Copy the private link now.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create an invitation.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast(`${label} copied.`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("Copy failed — select the value manually.");
    }
  }

  async function revoke(id: string) {
    setError(null);
    try {
      const response = await fetch(`/api/invites/${id}/revoke`, { method: "POST" });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error ?? "Could not revoke the invitation.");
      toast("Invitation revoked.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not revoke the invitation.");
    }
  }

  const link = created
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/register?invite=${created.token}`
    : null;

  return (
    <div>
      <div className="flex items-center gap-2">
        <KeyRound className="size-4 text-accent" />
        <p className="eyebrow">Invitation-only registration</p>
        <SakugaTooltip
          text="Invitation tokens are generated with cryptographic randomness and stored as SHA-256 hashes. The raw token is shown once so you can send the private link."
          label="About invitations"
        />
      </div>
      <h2 className="mt-2 text-[19px] font-medium tracking-[-0.03em]">Bring in the next member</h2>
      <p className="mt-2 max-w-md text-[11.5px] leading-relaxed text-muted">
        The invite creates a real member account. They choose their own display name, username and
        password; the joining date is recorded by the server.
      </p>

      <form onSubmit={create} className="mt-4 grid gap-2 sm:grid-cols-[1fr_112px_112px_auto]">
        <div>
          <SakugaInput
            value={email}
            onValueChange={setEmail}
            label="Note or email (optional)"
            placeholder="For a friend"
            type="text"
            className="sk-input"
          />
        </div>
        <label className="block">
          <span className="mb-1 block text-[9px] uppercase tracking-[0.12em] text-faint">Expires (days)</span>
          <input
            value={expiryDays}
            onChange={(event) => setExpiryDays(event.target.value)}
            type="number"
            min={1}
            max={90}
            className="h-[38px] w-full rounded-lg border border-line bg-panel-2 px-2.5 text-[11px] text-ink outline-none focus:border-accent"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[9px] uppercase tracking-[0.12em] text-faint">Uses</span>
          <input
            value={maxUses}
            onChange={(event) => setMaxUses(event.target.value)}
            type="number"
            min={1}
            max={10}
            className="h-[38px] w-full rounded-lg border border-line bg-panel-2 px-2.5 text-[11px] text-ink outline-none focus:border-accent"
          />
        </label>
        <SakugaButton ref={button} type="submit" className="sk-btn self-end" disabled={busy}>
          <span className="inline-flex items-center gap-1.5">
            <Plus className="size-3.5" />
            {busy ? "Creating…" : "Create"}
          </span>
        </SakugaButton>
      </form>

      {created && link && (
        <div className="mt-4 rounded-lg border border-accent/30 bg-accent/5 p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-accent">Raw link · shown once</p>
          <p className="mt-1 break-all font-mono text-[10px] leading-relaxed text-ink">{link}</p>
          <button
            type="button"
            onClick={() => void copy(link, "Invitation link")}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-2.5 py-1.5 text-[10px] font-medium text-muted transition-colors hover:text-ink"
          >
            {copied ? <Check className="size-3 text-success" /> : <Copy className="size-3" />}
            {copied ? "Copied" : "Copy private link"}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger">
          {error}
        </p>
      )}

      <div className="mt-5 divide-y divide-line border-t border-line">
        {loading ? (
          <p className="flex items-center gap-2 py-3 text-[10.5px] text-faint">
            <Loader2 className="size-3 animate-spin" /> Loading invitations
          </p>
        ) : invitations.length === 0 ? (
          <p className="py-3 text-[10.5px] text-faint">No invitations have been created yet.</p>
        ) : (
          invitations.map((invite) => {
            const expired = new Date(invite.expires_at) <= new Date();
            const exhausted = invite.redeemed_count >= invite.max_uses;
            const revoked = Boolean(invite.revoked_at);
            const status = revoked ? "Revoked" : expired ? "Expired" : exhausted ? "Used" : "Active";
            return (
              <div key={invite.id} className="flex flex-wrap items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] text-muted">{invite.id.slice(0, 8)}…</p>
                  <p className="mt-0.5 text-[9px] text-faint">
                    {invite.redeemed_count}/{invite.max_uses} used · expires {formatDate(invite.expires_at)}
                  </p>
                </div>
                <span className={`text-[9px] font-medium uppercase tracking-[0.1em] ${status === "Active" ? "text-success" : "text-faint"}`}>
                  {status}
                </span>
                {!revoked && !expired && !exhausted && (
                  <button
                    type="button"
                    onClick={() => void revoke(invite.id)}
                    aria-label="Revoke invitation"
                    className="inline-flex items-center gap-1 text-[9.5px] text-faint transition-colors hover:text-danger"
                  >
                    <ShieldOff className="size-3" />
                    Revoke
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
      <p className="mt-3 text-[9.5px] text-faint">
        Only the SHA-256 token hash is stored. The raw link cannot be recovered after this page is
        refreshed; create a new invitation instead.
      </p>
    </div>
  );
}
