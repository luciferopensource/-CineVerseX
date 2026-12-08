"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { avatarPresets } from "@/lib/avatars";
import { MotifMark } from "@/components/poster-art";
import {
  SakugaButton,
  SakugaCheckbox,
  SakugaInput,
  SakugaSecondaryButton,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import { useToast } from "@/components/sakuga/toast";

export function RegisterForm({ initialToken = "" }: { initialToken?: string }) {
  const router = useRouter();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [token, setToken] = useState(initialToken);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [avatar, setAvatar] = useState("halo");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token.trim()) {
      setError("Enter the invitation token your owner shared with you.");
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
    if (!terms) {
      setError("Accept the house rules to join the group.");
      return;
    }

    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/register-invite", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          token: token.trim(),
          displayName: name.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim(),
          password,
          avatarPreset: avatar,
        }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error ?? "The invitation could not be redeemed.");
      button.current?.done();
      toast("Invitation accepted. Welcome to CineVerseX.");
      router.push("/dashboard");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The invitation could not be redeemed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="eyebrow mb-3">Invitation only</p>
      <h1 className="text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[40px]">
        Take your seat in the <span className="editorial text-accent">verse.</span>
      </h1>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        An invitation from the owner is the only way into this private group. Choose your own
        name, username and password.
      </p>

      <form onSubmit={submit} className="mt-7 flex flex-col gap-4" noValidate>
        <div>
          <span className="mb-2 block text-[11px] font-medium text-muted">Invitation token</span>
          <SakugaInput
            value={token}
            onValueChange={setToken}
            label="Invitation token"
            placeholder="Paste your private invitation token"
            name="invite"
            className="sk-input"
          />
          <p className="mt-1.5 text-[10px] text-faint">
            The token is checked on the server. It is not shown in logs or stored in your browser.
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
            <p className="mt-1 text-[9.5px] text-faint">3–24 lowercase letters, numbers or underscores.</p>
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
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-muted">Password</span>
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="inline-flex items-center gap-1 text-[10.5px] text-faint transition-colors hover:text-ink"
            >
              {showPassword ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <SakugaInput
            value={password}
            onValueChange={setPassword}
            label="Password"
            placeholder="At least eight characters"
            type={showPassword ? "text" : "password"}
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
            type={showPassword ? "text" : "password"}
            name="confirm-password"
            autoComplete="new-password"
            className="sk-input"
          />
        </div>

        <div>
          <span className="mb-2.5 block text-[11px] font-medium text-muted">Pick a built-in avatar</span>
          <div className="flex flex-wrap gap-2.5">
            {avatarPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setAvatar(preset.id)}
                aria-label={`${preset.label} avatar`}
                aria-pressed={avatar === preset.id}
                className={cn(
                  "relative size-11 overflow-hidden rounded-full border-2 transition-transform hover:scale-105",
                  avatar === preset.id ? "border-accent" : "border-line-strong",
                )}
                style={{ backgroundColor: preset.artwork.bg, color: preset.artwork.fg }}
              >
                <MotifMark artwork={preset.artwork} className="opacity-50" />
                {avatar === preset.id && (
                  <span className="absolute inset-0 grid place-items-center bg-black/35">
                    <Check className="size-4 text-white" />
                  </span>
                )}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-faint">
            A custom photo can be uploaded later when Cloudflare R2 is enabled.
          </p>
        </div>

        <div className="pt-1">
          <SakugaCheckbox checked={terms} onChange={setTerms} name="terms" value="accepted">
            I am okay with light teasing about my ratings
          </SakugaCheckbox>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11.5px] leading-relaxed text-danger">
            {error}
          </p>
        )}

        <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--wide mt-1" disabled={busy}>
          {busy ? "Joining…" : "Redeem invite & join"}
        </SakugaButton>
        <SakugaSecondaryButton className="sk-btn sk-btn--wide" onPress={() => router.push("/login")}>
          Cancel and sign in
        </SakugaSecondaryButton>
      </form>
    </div>
  );
}
