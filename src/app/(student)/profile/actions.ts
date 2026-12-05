"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/data";
import { type FormState } from "@/lib/forms";
import { validateNewPassword } from "@/lib/auth-validation";

function rawStr(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export async function setPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const password = rawStr(fd, "password");
  const confirm = rawStr(fd, "confirm");
  const err = validateNewPassword(password, confirm);
  if (err) return { error: err };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("[auth] updateUser password", error.message);
    return { error: "Could not save your password. Try again." };
  }
  return { ok: true, message: "Password saved. You can now sign in with your email and password." };
}
