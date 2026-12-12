"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/admin/action-form";
import { getT } from "@/i18n/server";
import { adminDb, demoResult } from "@/lib/admin-access";
import { readCoupon } from "@/lib/marketing-input";

/** id is null for a new coupon. */
export async function saveCoupon(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const { a } = await getT();
  const input = readCoupon(form);
  if (input.error !== undefined) return { error: a.errors[input.error] };

  const query = id ? db.from("coupons").update(input.data).eq("id", id) : db.from("coupons").insert(input.data);
  const { data, error } = await query.select("id");
  if (error?.code === "23505") return { error: a.errors.codeExists };
  if (error || !data.length) return { error: a.errors.failed };

  revalidatePath("/admin/coupons");
  return { ok: id ? a.msgSaved : a.msgCouponCreated };
}

export async function deleteCoupon(id: string): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const { error } = await db.from("coupons").delete().eq("id", id);
  if (error) return { error: (await getT()).a.errors.failed };
  revalidatePath("/admin/coupons");
  return {};
}
