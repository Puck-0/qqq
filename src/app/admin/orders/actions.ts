"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/admin/action-form";
import { getT } from "@/i18n/server";
import { adminDb, demoResult } from "@/lib/admin-access";

const STATUSES = ["pending", "paid", "shipped", "cancelled"];

export async function setOrderStatus(id: string, _: FormState, form: FormData): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const { a } = await getT();

  const status = String(form.get("status"));
  if (!STATUSES.includes(status)) return { error: a.errors.unknownStatus };
  const { data, error } = await db.from("orders").update({ status }).eq("id", id).select("id");
  if (error || !data.length) return { error: a.errors.failed };

  revalidatePath("/admin", "layout");
  return { ok: a.msgSaved };
}
