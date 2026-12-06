"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { avatarPresets } from "@/lib/avatars";
import { inviteCodes } from "@/lib/fixtures";
import { MotifMark } from "@/components/poster-art";
import {
  SakugaButton,
  SakugaCheckbox,
  SakugaInput,
  SakugaSecondaryButton,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import { useToast } from "@/components/sakuga/toast";

const demoCode = "CINE-2026-FRIEND";

export function RegisterForm() {
  const router = useRouter();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [code, setCode] = useState(demoCode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("halo");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invite = inviteCodes.find((entry) => entry.code === code.trim().toUpperCase());
    if (!invite || !invite.active) {
      setError("That invitation code is not active. Use the preview code below or ask Lucifer for a new one.");
      return;
    }
    if (name.trim().length < 2 || !email.includes("@") || password.length < 6) {
      setError("Add a name, a valid email and a password of at least six characters.");
      return;
    }
    if (!terms) {
      setError("Accept the house rules to join the group.");
      return;
    }
    setError(null);
    button.current?.done();
    toast("Invite accepted. This preview continues as Lucifer.");
    window.setTimeout(() => router.push("/dashboard"), 700);
  }

  return (
    <div>
      <p className="eyebrow mb-3">Invitation only</p>
      <h1 className="text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[40px]">
        Take your seat in the <span className="editorial text-accent">verse.</span>
      </h1>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        Lucifer runs the group. Every new member joins with a code, gets a profile and appears in the activity feed from day one.
      </p>

      <form onSubmit={submit} className="mt-7 flex flex-col gap-4" noValidate>
        <div>
          <span className="mb-2 block text-[11px] font-medium text-muted">Invitation code</span>
          <SakugaInput
            value={code}
            onValueChange={setCode}
            label="Invitation code"
            placeholder="CINE-2026-XXXX"
            name="invite"
            className="sk-input"
          />
          <p className="mt-1.5 text-[10px] text-faint">
            Preview code pre-filled: <span className="font-mono text-muted">{demoCode}</span>
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-2 block text-[11px] font-medium text-muted">Name</span>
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
            <span className="mb-2 block text-[11px] font-medium text-muted">Email</span>
            <SakugaInput
              value={email}
              onValueChange={setEmail}
              label="Email address"
              placeholder="you@email.com"
              type="email"
              name="email"
              autoComplete="email"
              className="sk-input"
            />
          </div>
        </div>

        <div>
          <span className="mb-2 block text-[11px] font-medium text-muted">Password</span>
          <SakugaInput
            value={password}
            onValueChange={setPassword}
            label="Password"
            placeholder="At least six characters"
            type="password"
            name="password"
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
          <p className="mt-2 text-[10px] text-faint">You can upload a photo later in Settings.</p>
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

        <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--wide mt-1">
          Redeem invite & join
        </SakugaButton>
        <SakugaSecondaryButton className="sk-btn sk-btn--wide" onPress={() => router.push("/login")}>
          Cancel and sign in
        </SakugaSecondaryButton>
      </form>
    </div>
  );
}
