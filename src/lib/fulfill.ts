import "server-only";
import { store } from "@/config/store";
import { getProvider } from "./payments";
import type { ShippingInfo } from "./shipping";
import { serviceClient } from "./supabase/service";

export type PaidEvent = {
  orderId: string;
  sessionId: string;
  amountCents: number;
  currency: string;
  paymentRef: string | null;
  shipping?: ShippingInfo | null;
};

/**
 * Marks an order paid after the provider confirms it. Both Stripe's webhook and the demo payment page come here.
 * Throws on temporary trouble so the provider retries; returns a word for everything else.
 */
export async function fulfillOrder(e: PaidEvent): Promise<"paid" | "already" | "refunded" | "mismatch" | "not_found"> {
  const db = serviceClient();
  if (!db) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");

  const { data: order, error } = await db
    .from("orders")
    .select("total_cents, stripe_session_id, currency")
    .eq("id", e.orderId)
    .maybeSingle();
  if (error) throw error;
  if (!order) return "not_found";

  // What was paid must be exactly what we asked for, on the session we opened for this order.
  if (
    order.total_cents !== e.amountCents ||
    e.currency.toLowerCase() !== (order.currency ?? store.currency).toLowerCase() ||
    order.stripe_session_id !== e.sessionId
  ) {
    console.error("Payment does not match order", e.orderId);
    return "mismatch";
  }

  const { data: result, error: confirmError } = await db.rpc("confirm_order", {
    p_order_id: e.orderId,
    p_session_id: e.sessionId,
  });
  if (confirmError) throw confirmError;

  if (result === "out_of_stock" || result === "cancelled") {
    if (e.paymentRef) await getProvider()?.refund(e.paymentRef, e.orderId);
    return "refunded";
  }
  if (e.shipping) {
    // First address wins; a repeated webhook never overwrites it.
    await db
      .from("orders")
      .update({ ship_name: e.shipping.name || null, ship_phone: e.shipping.phone, ship_address: e.shipping.address })
      .eq("id", e.orderId)
      .is("ship_address", null);
  }
  return result === "paid" ? "paid" : "already";
}
