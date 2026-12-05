"use client";

import { useActionState } from "react";
import { setPassword } from "@/app/(student)/profile/actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth-validation";
import type { FormState } from "@/lib/forms";
import { button, hint, input, label } from "./ui";

export function SetPassword() {
  const [state, action, pending] = useActionState<FormState, FormData>(setPassword, {});
  return (
    <section className="mt-16 border-t border-line pt-8" aria-labelledby="set-password-heading">
      <h2 id="set-password-heading" className="text-lg font-semibold">Password</h2>
      <p className="mt-1 text-sm text-muted">
        Set or update a password so you can sign in without waiting for an email code.
      </p>
      <form action={action} className="mt-4 max-w-md space-y-4">
        <div>
          <label htmlFor="new-password" className={label}>New password</label>
          <input
            id="new-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            className={input}
          />
          <p className={hint}>At least {MIN_PASSWORD_LENGTH} characters.</p>
        </div>
        <div>
          <label htmlFor="confirm-password" className={label}>Confirm password</label>
          <input
            id="confirm-password"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            className={input}
          />
        </div>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        {state.ok && state.message && <p role="status" className="text-sm text-emerald-800">{state.message}</p>}
        <button className={button("secondary")} disabled={pending}>
          {pending ? "Saving…" : "Save password"}
        </button>
      </form>
    </section>
  );
}
