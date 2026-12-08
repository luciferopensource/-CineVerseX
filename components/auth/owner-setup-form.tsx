"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  SakugaButton,
  SakugaInput,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import { useToast } from "@/components/sakuga/toast";

export function OwnerSetupForm() {
  const router = useRouter();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [secret, setSecret] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showSecrets, setShowSecrets] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!secret.trim()) {
      setError("Enter the one-time setup secret configured by the project owner.");
      return;
    }
    if (name.trim().length < 2 || !/^[a-z0-9_]{3,24}$/i.test(username.trim())) {
      setError("Use a display name and a username of 3–24 letters, numbers or underscores.");
      return;
    }
    if (!email.includes("@") || password.length < 8) {
      setError("Use a valid email address and a password of at least eight characters.");
      return;
    }
    if (password !== confirmation) {
      setError("The password confirmation does not match.");
      return;
    }

    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/setup/owner", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          secret,
          displayName: name.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim(),
          password,
        }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error ?? "Owner setup could not be completed.");
      button.current?.done();
      toast("The club is ready. Welcome, owner.");
      router.push("/dashboard");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Owner setup could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="eyebrow mb-3">One-time setup</p>
      <h1 className="text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[40px]">
        Light the <span className="editorial text-accent">projector.</span>
      </h1>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        This creates the first owner account and the single private CineVerseX group. It can only
        run once.
      </p>

      <form onSubmit={submit} className="mt-7 flex flex-col gap-4" noValidate>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-muted">Bootstrap secret</span>
            <button
              type="button"
              onClick={() => setShowSecrets((visible) => !visible)}
              className="inline-flex items-center gap-1 text-[10.5px] text-faint transition-colors hover:text-ink"
            >
              {showSecrets ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
              {showSecrets ? "Hide" : "Show"}
            </button>
          </div>
          <SakugaInput
            value={secret}
            onValueChange={setSecret}
            label="Bootstrap secret"
            placeholder="Configured as CINEX_BOOTSTRAP_SECRET"
            type={showSecrets ? "text" : "password"}
            name="bootstrap-secret"
            autoComplete="off"
            className="sk-input"
          />
          <p className="mt-1.5 text-[10px] leading-relaxed text-faint">
            Server-side only. Never share this secret in chat or commit it to Git.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-2 block text-[11px] font-medium text-muted">Display name</span>
            <SakugaInput
              value={name}
              onValueChange={setName}
              label="Display name"
              placeholder="Your name"
              name="name"
              autoComplete="name"
              className="sk-input"
            />
          </div>
          <div>
            <span className="mb-2 block text-[11px] font-medium text-muted">Username</span>
            <SakugaInput
              value={username}
              onValueChange={setUsername}
              label="Username"
              placeholder="your_handle"
              name="username"
              autoComplete="username"
              className="sk-input"
            />
          </div>
        </div>

        <div>
          <span className="mb-2 block text-[11px] font-medium text-muted">Email</span>
          <SakugaInput
            value={email}
            onValueChange={setEmail}
            label="Email address"
            placeholder="you@example.com"
            type="email"
            name="email"
            autoComplete="email"
            className="sk-input"
          />
        </div>

        <div>
          <span className="mb-2 block text-[11px] font-medium text-muted">Password</span>
          <SakugaInput
            value={password}
            onValueChange={setPassword}
            label="Password"
            placeholder="At least eight characters"
            type={showSecrets ? "text" : "password"}
            name="password"
            autoComplete="new-password"
            className="sk-input"
          />
        </div>

        <div>
          <span className="mb-2 block text-[11px] font-medium text-muted">Confirm password</span>
          <SakugaInput
            value={confirmation}
            onValueChange={setConfirmation}
            label="Confirm password"
            placeholder="Repeat your password"
            type={showSecrets ? "text" : "password"}
            name="confirm-password"
            autoComplete="new-password"
            className="sk-input"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11.5px] leading-relaxed text-danger">
            {error}
          </p>
        )}

        <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--wide mt-1" disabled={busy}>
          {busy ? "Creating the club…" : "Create owner account"}
        </SakugaButton>
      </form>
    </div>
  );
}
