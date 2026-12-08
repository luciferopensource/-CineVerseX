"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { SakugaButton, SakugaCheckbox, SakugaInput, type SakugaButtonHandle } from "@/components/sakuga/controls";
import { useToast } from "@/components/sakuga/toast";

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.includes("@") || password.length < 8) {
      setError("Use the email and password for your CineVerseX account.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, rememberMe: remember }),
      });
      if (!response.ok) {
        throw new Error("Sign-in failed. Check your email and password.");
      }
      button.current?.done();
      toast("Welcome back to the private library.");
      router.push("/dashboard");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="eyebrow mb-3">Welcome back</p>
      <h1 className="text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[40px]">
        Back to the <span className="editorial text-accent">canon.</span>
      </h1>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        Sign in to the private library your group has built together.
      </p>

      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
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
            placeholder="••••••••"
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            className="sk-input"
          />
        </div>

        <div className="pt-1">
          <SakugaCheckbox checked={remember} onChange={setRemember} name="remember" value="yes">
            Keep me signed in on this device
          </SakugaCheckbox>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11.5px] leading-relaxed text-danger">
            {error}
          </p>
        )}

        <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--wide mt-1" disabled={busy}>
          {busy ? "Signing in…" : "Enter CineVerseX"}
        </SakugaButton>
      </form>

      <p className="mt-5 text-center text-[11px] text-faint">
        New here?{" "}
        <Link href="/register" className="font-medium text-ink underline-offset-4 hover:underline">
          Redeem an invitation
        </Link>
      </p>
      <p className="mt-3 text-center text-[10px] text-faint/80">
        First owner?{" "}
        <Link href="/setup/owner" className="underline underline-offset-4 hover:text-muted">
          Initialise the club
        </Link>
      </p>
    </div>
  );
}
