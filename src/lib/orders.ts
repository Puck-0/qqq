import type { AdminAccess } from "./admin-access";
import { demoOrders } from "./demo-data";
import { createClient } from "./supabase/server";
import type { Order } from "./types";

/** The latest orders, or invented ones for demo visitors. */
export async function getAdminOrders(access: AdminAccess) {
  if (access === "demo") return { orders: demoOrders, failed: false };
  const db = await createClient();
  const { data, error } = await db
    .from("orders")
    .select("id, status, total_cents, coupon_code, created_at, ship_name, ship_phone, ship_address, profiles(full_name, email), order_items(*)")
    .order("created_at", { ascending: false })
    .limit(100);
  return { orders: (data ?? []) as unknown as Order[], failed: Boolean(error) };
}
