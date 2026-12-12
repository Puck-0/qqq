import { cache } from "react";
import { notFound } from "next/navigation";
import { store } from "@/config/store";
import { getT } from "@/i18n/server";
import { getProfile } from "./auth";
import { createClient } from "./supabase/server";

export type AdminAccess = "admin" | "demo";

/** Who is looking at the dashboard. Non-admins get a read-only demo when demoMode is on. */
export const getAdminAccess = cache(async (): Promise<AdminAccess | null> => {
  if ((await getProfile())?.role === "admin") return "admin";
  return store.demoMode ? "demo" : null;
});

/** For admin pages: 404 unless admin or demo. */
export async function requireAdminPage() {
  const access = await getAdminAccess();
  if (!access) notFound();
  return access;
}

/**
 * For every admin server action. Returns the database client for admins and
 * null in demo mode, where the action must return demoResult() without writing.
 */
export async function adminDb() {
  const access = await getAdminAccess();
  if (access === "admin") return createClient();
  if (access === "demo") return null;
  throw new Error("Admins only");
}

/** Result of every admin action in demo mode, in the visitor's language. */
export async function demoResult() {
  return { ok: (await getT()).a.msgDemo };
}
