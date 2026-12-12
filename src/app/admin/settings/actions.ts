"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/admin/action-form";
import { getT } from "@/i18n/server";
import { adminDb, demoResult } from "@/lib/admin-access";
import { readSettings } from "@/lib/settings-input";

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const { a } = await getT();
  const input = readSettings(form);
  if (input.error !== undefined) return { error: a.errors[input.error] };

  const { data, error } = await db.from("settings").update(input.data).eq("id", true).select("id");
  if (error || !data.length) return { error: a.errors.failed };

  revalidatePath("/", "layout");
  return { ok: a.msgSaved };
}
