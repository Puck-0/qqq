import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentProvider } from "./types";

// Plain HTTPS calls: no SDK, nothing to keep up to date. STRIPE_API_BASE exists only so tests can use a fake server.
const base = () => process.env.STRIPE_API_BASE ?? "https://api.stripe.com";

async function call(path: string, params: URLSearchParams, idempotencyKey: string) {
  const res = await fetch(`${base()}/v1/${path}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "content-type": "application/x-www-form-urlencoded",
      "idempotency-key": idempotencyKey,
    },
    body: params,
  });
  if (!res.ok) throw new Error(`Stripe ${path} failed: ${res.status}`);
  return (await res.json()) as Record<string, string>;
}

export const stripeProvider: PaymentProvider = {
  name: "stripe",
  async createCheckout(i) {
    const p = new URLSearchParams({
      mode: "payment",
      success_url: i.successUrl,
      cancel_url: i.cancelUrl,
      client_reference_id: i.orderId,
      "metadata[order_id]": i.orderId,
      "payment_intent_data[metadata][order_id]": i.orderId,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": i.currency,
      "line_items[0][price_data][unit_amount]": String(i.totalCents),
      "line_items[0][price_data][product_data][name]": i.description,
      expires_at: String(Math.floor(Date.now() / 1000) + 31 * 60),
    });
    i.shippingCountries.forEach((c, n) => p.set(`shipping_address_collection[allowed_countries][${n}]`, c));
    p.set("phone_number_collection[enabled]", "true");
    if (i.email) p.set("customer_email", i.email);
    const session = await call("checkout/sessions", p, `order-${i.orderId}`);
    return { url: session.url, sessionId: session.id };
  },
  async refund(paymentRef, orderId) {
    await call("refunds", new URLSearchParams({ payment_intent: paymentRef }), `refund-${orderId}`);
  },
};

/** True only for a request signed by Stripe with our webhook secret and sent within the last 5 minutes. */
export function verifyStripeSignature(rawBody: string, header: string | null, secret: string, now = Date.now()) {
  if (!header) return false;
  const parts = header.split(",").map((s) => s.split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  const signatures = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !signatures.length || Math.abs(now / 1000 - Number(t)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${rawBody}`).digest();
  return signatures.some((s) => {
    const given = Buffer.from(s ?? "", "hex");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
