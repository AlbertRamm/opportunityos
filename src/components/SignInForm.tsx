"use client";

import { useActionState, useState } from "react";
import { signIn, type SignInMode, type SignInState } from "@/app/start/actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth-validation";
import { button, hint, input, label } from "./ui";

const TABS: { id: SignInMode; label: string }[] = [
  { id: "signin", label: "Sign in" },
  { id: "signup", label: "Create account" },
  { id: "code", label: "Email code" },
];

export function SignInForm({ next, initialError }: { next: string; initialError?: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, { mode: "signin", step: "form" });
  const [selectedMode, setSelectedMode] = useState<{ base: SignInState; mode: SignInMode } | null>(null);
  const mode: SignInMode = selectedMode && selectedMode.base === state ? selectedMode.mode : (state.mode ?? "signin");
  const showError = selectedMode && selectedMode.base === state ? undefined : (state.error ?? initialError);

  if (state.step === "verify_code" || state.step === "verify_signup") {
    const isSignup = state.step === "verify_signup";
    return (
      <form action={action} className="space-y-5">
        <input type="hidden" name="intent" value={state.step} />
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="email" value={state.email ?? ""} />
        <p className="text-sm text-muted">
          {isSignup
            ? <>Enter the 6-digit confirmation code sent to <strong className="text-ink">{state.email}</strong> (or click the link in that email).</>
            : <>Enter the 6-digit sign-in code sent to <strong className="text-ink">{state.email}</strong> (or click the link in that email).</>}
        </p>
        <div>
          <label htmlFor="otp-code" className={label}>6-digit code</label>
          <input
            id="otp-code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            placeholder="123456"
            className={input + " font-mono tracking-widest"}
          />
        </div>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        <button className={button("accent") + " w-full"} disabled={pending}>
          {pending ? "Verifying…" : "Verify and continue"}
        </button>
        <a href={`/start?next=${encodeURIComponent(next)}`} className={button("secondary") + " block w-full text-center"}>
          Back to sign in
        </a>
      </form>
    );
  }

  const intent = mode === "signin" ? "password_signin" : mode === "signup" ? "password_signup" : "send_code";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-black/[0.02] p-1" role="tablist" aria-label="Sign-in method">
        {TABS.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedMode({ base: state, mode: tab.id })}
              className={`min-h-10 rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
                active ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <form action={action} className="space-y-5">
        <input type="hidden" name="intent" value={intent} />
        <input type="hidden" name="next" value={next} />

        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.email}
            className={input}
            aria-describedby={showError ? "auth-error" : "email-hint"}
          />
          {mode === "code" && (
            <p id="email-hint" className={hint}>We&apos;ll email a one-time code for passwordless accounts or password setup.</p>
          )}
        </div>

        {mode !== "code" && (
          <div>
            <label htmlFor="password" className={label}>Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
              minLength={mode === "signup" ? MIN_PASSWORD_LENGTH : 1}
              className={input}
            />
            {mode === "signup" && (
              <p className={hint}>At least {MIN_PASSWORD_LENGTH} characters.</p>
            )}
          </div>
        )}

        {mode !== "signin" && (
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="age13" className="mt-1 h-5 w-5 shrink-0" />
            <span>I&apos;m 13 or older. (<a href="/privacy" className="underline underline-offset-2">Privacy</a>)</span>
          </label>
        )}

        {showError && <p id="auth-error" role="alert" className="text-sm text-red-700">{showError}</p>}

        <button className={button("accent") + " w-full"} disabled={pending}>
          {pending
            ? (mode === "code" ? "Sending…" : mode === "signup" ? "Creating account…" : "Signing in…")
            : (mode === "code" ? "Email me a 6-digit code" : mode === "signup" ? "Create account" : "Sign in")}
        </button>
      </form>
    </div>
  );
}
