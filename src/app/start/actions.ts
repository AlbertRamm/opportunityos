"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext, str, type FormState } from "@/lib/forms";
import { requireEnv } from "@/lib/config";
import { isValidEmail, isValidOtpCode, normalizeEmail, normalizeOtpCode, validateNewPassword } from "@/lib/auth-validation";

export type SignInMode = "signin" | "signup" | "code";

export type SignInState = FormState & {
  mode?: SignInMode;
  step?: "form" | "verify_code" | "verify_signup";
  email?: string;
};

function rawStr(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

function authErrorMessage(message: string, fallback: string): string {
  if (/rate|seconds|limit/i.test(message)) {
    return "Too many attempts. Please wait a bit before trying again.";
  }
  return fallback;
}

export async function signIn(_prev: SignInState, fd: FormData): Promise<SignInState> {
  const intent = str(fd, "intent");
  const next = safeNext(str(fd, "next"));
  const email = normalizeEmail(str(fd, "email"));
  const supabase = await createClient();

  if (intent === "password_signin") {
    const password = rawStr(fd, "password");
    if (!isValidEmail(email)) return { mode: "signin", step: "form", email, error: "Enter a valid email address." };
    if (!password) return { mode: "signin", step: "form", email, error: "Enter your password." };

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("[auth] signInWithPassword", error.message);
      if (/email not confirmed/i.test(error.message)) {
        return {
          mode: "signin",
          step: "form",
          email,
          error: "Your email isn't confirmed yet. Check your email or use the 6-digit email code option.",
        };
      }
      return {
        mode: "signin",
        step: "form",
        email,
        error: authErrorMessage(
          error.message,
          "Incorrect email or password. If your account was created with an email link, sign in with a 6-digit email code once and set a password on Profile.",
        ),
      };
    }
    redirect(next);
  }

  if (intent === "password_signup") {
    const password = rawStr(fd, "password");
    if (!isValidEmail(email)) return { mode: "signup", step: "form", email, error: "Enter a valid email address." };
    const passwordError = validateNewPassword(password);
    if (passwordError) return { mode: "signup", step: "form", email, error: passwordError };
    if (fd.get("age13") !== "on") {
      return { mode: "signup", step: "form", email, error: "OpportunityOS is for students 13 and older. Please confirm to continue." };
    }

    const callback = new URL("/auth/callback", requireEnv("NEXT_PUBLIC_SITE_URL"));
    callback.searchParams.set("next", next);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: callback.toString() },
    });
    if (error) {
      console.error("[auth] signUp", error.message);
      return {
        mode: "signup",
        step: "form",
        email,
        error: authErrorMessage(error.message, "We couldn't create your account. Try signing in instead."),
      };
    }
    if (data.session) redirect(next);
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        mode: "signin",
        step: "form",
        email,
        error: "An account with that email already exists. Sign in with your password or an email code.",
      };
    }
    return { mode: "signup", step: "verify_signup", email };
  }

  if (intent === "send_code") {
    if (!isValidEmail(email)) return { mode: "code", step: "form", email, error: "Enter a valid email address." };
    if (fd.get("age13") !== "on") {
      return { mode: "code", step: "form", email, error: "OpportunityOS is for students 13 and older. Please confirm to continue." };
    }
    const callback = new URL("/auth/callback", requireEnv("NEXT_PUBLIC_SITE_URL"));
    callback.searchParams.set("next", next);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, emailRedirectTo: callback.toString() },
    });
    if (error) {
      console.error("[auth] signInWithOtp", error.message);
      return {
        mode: "code",
        step: "form",
        email,
        error: authErrorMessage(error.message, "We couldn't send the code. Check the email address and try again."),
      };
    }
    return { mode: "code", step: "verify_code", email };
  }

  if (intent === "verify_code" || intent === "verify_signup") {
    const mode: SignInMode = intent === "verify_signup" ? "signup" : "code";
    const step = intent === "verify_signup" ? "verify_signup" : "verify_code";
    const token = normalizeOtpCode(str(fd, "code"));
    if (!isValidEmail(email)) return { mode, step, email, error: "Enter a valid email address." };
    if (!isValidOtpCode(token)) return { mode, step, email, error: "Enter the 6-digit code from your email." };

    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: intent === "verify_signup" ? "signup" : "email",
    });
    if (error) {
      console.error("[auth] verifyOtp", error.message);
      return {
        mode,
        step,
        email,
        error: authErrorMessage(error.message, "That code is invalid or expired. Request a new code and try again."),
      };
    }
    redirect(next);
  }

  return { mode: "signin", step: "form", email };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
