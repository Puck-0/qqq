import { fulfillOrder } from "@/lib/fulfill";
import { readShipping } from "@/lib/shipping";
import { verifyStripeSignature } from "@/lib/payments/stripe";

type StripeEvent = {
  type: string;
  data: {
    object: {
      id: string;
      payment_status?: string;
      amount_total?: number;
      currency?: string;
      payment_intent?: string | null;
      client_reference_id?: string | null;
      metadata?: { order_id?: string };
      collected_information?: { shipping_details?: { name?: string; address?: Record<string, unknown> } | null } | null;
      shipping_details?: { name?: string; address?: Record<string, unknown> } | null;
      customer_details?: { phone?: string | null } | null;
    };
  };
};

// Stripe calls this when a payment succeeds. Anything not signed by Stripe is rejected before it is read.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const raw = await request.text();
  if (!secret || !verifyStripeSignature(raw, request.headers.get("stripe-signature"), secret)) {
    return new Response("Invalid signature", { status: 400 });
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Invalid body", { status: 400 });
  }

  const paidEvents = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];
  const s = event.data?.object;
  if (!paidEvents.includes(event.type) || s?.payment_status !== "paid") return new Response("Ignored");

  const orderId = s.metadata?.order_id ?? s.client_reference_id;
  if (!orderId || typeof s.amount_total !== "number" || !s.currency) return new Response("Ignored");

  try {
    await fulfillOrder({
      orderId,
      sessionId: s.id,
      amountCents: s.amount_total,
      currency: s.currency,
      paymentRef: s.payment_intent ?? null,
      shipping: readShipping(s),
    });
  } catch (error) {
    console.error("Webhook failed", error);
    return new Response("Try again", { status: 500 }); // Stripe retries
  }
  return new Response("OK");
}
