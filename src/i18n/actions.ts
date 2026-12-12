"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isLocale, LOCALE_COOKIE } from ".";

export async function setLocale(locale: string) {
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });

  // Signed-in users keep their language across devices.
  const profile = await getProfile();
  if (profile) await (await createClient()).from("profiles").update({ locale }).eq("id", profile.id);
  revalidatePath("/", "layout");
}
