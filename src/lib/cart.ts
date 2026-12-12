// Pure cart rules, shared by the browser and (in phase 5) the checkout.
export const MAX_PER_ITEM = 10;

export type CartLine = { variantId: string; quantity: number };

export const clampQuantity = (n: number, max = MAX_PER_ITEM) =>
  Math.max(0, Math.min(Math.floor(n) || 0, max, MAX_PER_ITEM));

/** Reads the guest cart saved in the browser; anything malformed is dropped. */
export function parseStored(raw: string | null): CartLine[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter((l): l is CartLine => typeof l?.variantId === "string" && /^[0-9a-f-]{36}$/.test(l.variantId))
      .map((l) => ({ variantId: l.variantId, quantity: clampQuantity(l.quantity) }))
      .filter((l) => l.quantity > 0);
  } catch {
    return [];
  }
}

export function setLine(lines: CartLine[], variantId: string, quantity: number): CartLine[] {
  const next = clampQuantity(quantity);
  if (!next) return lines.filter((l) => l.variantId !== variantId);
  return lines.some((l) => l.variantId === variantId)
    ? lines.map((l) => (l.variantId === variantId ? { variantId, quantity: next } : l))
    : [...lines, { variantId, quantity: next }];
}

/** Shipping for what the customer pays for the goods, after any discount code. */
export function shippingFor(subtotalCents: number, rules: { shippingCents: number; freeShippingFromCents: number }) {
  return subtotalCents >= rules.freeShippingFromCents ? 0 : rules.shippingCents;
}
