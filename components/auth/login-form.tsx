"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { SakugaButton, SakugaCheckbox, SakugaInput, type SakugaButtonHandle } from "@/components/sakuga/controls";
import { useToast } from "@/components/sakuga/toast";

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const button = useRef<SakugaButtonHandle>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.includes("@") || password.length < 4) {
      setError("Use a valid email and a password of at least four characters. This is a preview — no account is checked.");
      return;
    }
    setError(null);
    button.current?.done();
    toast("Welcome back, Lucifer.");
    window.setTimeout(() => router.push("/dashboard"), 650);
  }

  function enterDemo() {
    toast("Signed in as Lucifer — preview session.");
    router.push("/dashboard");
  }

  return (
    <div>
      <p className="eyebrow mb-3">Welcome back</p>
      <h1 className="text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[40px]">
        Back to the <span className="editorial text-accent">canon.</span>
      </h1>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        One private group, three members, and a library that knows what everyone has seen.
      </p>

      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        <div>
          <span className="mb-2 block text-[11px] font-medium text-muted">Email</span>
          <SakugaInput
            value={email}
            onValueChange={setEmail}
            label="Email address"
            placeholder="you@cineverse.local"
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
              onClick={() => toast("Password reset is queued for the backend phase.")}
              className="text-[10.5px] text-faint underline-offset-4 hover:text-ink hover:underline"
            >
              Forgot?
            </button>
          </div>
          <SakugaInput
            value={password}
            onValueChange={setPassword}
            label="Password"
            placeholder="••••••••"
            type="password"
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

        <SakugaButton ref={button} type="submit" className="sk-btn sk-btn--wide mt-1">
          Enter CineVerseX
        </SakugaButton>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[9px] uppercase tracking-[0.2em] text-faint">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        onClick={enterDemo}
        className="w-full rounded-[10px] border border-line-strong bg-panel-2 px-4 py-3 text-[12px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
      >
        Explore the preview as Lucifer
      </button>

      <p className="mt-5 text-center text-[11px] text-faint">
        New here?{" "}
        <Link href="/register" className="font-medium text-ink underline-offset-4 hover:underline">
          Redeem an invitation
        </Link>
      </p>
    </div>
  );
}
