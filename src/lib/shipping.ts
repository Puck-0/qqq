// Shipping address as Stripe reports it. Pure helpers, no I/O.
export type ShipAddress = {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

export type ShippingInfo = { name: string; phone: string | null; address: ShipAddress };

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

type StripeSessionShipping = {
  collected_information?: { shipping_details?: { name?: string; address?: Record<string, unknown> } | null } | null;
  shipping_details?: { name?: string; address?: Record<string, unknown> } | null; // older API versions
  customer_details?: { phone?: string | null } | null;
};

/** Reads the address from a Stripe Checkout session (new or old API shape). Null if there is none. */
export function readShipping(s: StripeSessionShipping): ShippingInfo | null {
  const d = s.collected_information?.shipping_details ?? s.shipping_details;
  const a = d?.address;
  if (!a) return null;
  const address: ShipAddress = {
    line1: clean(a.line1),
    line2: clean(a.line2),
    city: clean(a.city),
    state: clean(a.state),
    postal_code: clean(a.postal_code, 20),
    country: clean(a.country, 2).toUpperCase(),
  };
  if (!address.line1 || !address.country) return null;
  return { name: clean(d?.name, 120), phone: clean(s.customer_details?.phone, 30) || null, address };
}

/** Address lines ready to print. */
export function addressLines(name: string | null, a: Partial<ShipAddress> | null): string[] {
  if (!a) return [];
  return [
    name ?? "",
    a.line1 ?? "",
    a.line2 ?? "",
    [a.postal_code, a.city].filter(Boolean).join(" "),
    a.state ?? "",
    a.country ?? "",
  ].filter(Boolean);
}
