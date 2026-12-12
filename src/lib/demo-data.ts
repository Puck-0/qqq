// Invented sample data for demo visitors. Never real customers or codes.
import type { Coupon, Order } from "./types";

export const demoCoupons: Coupon[] = [
  { id: "demo-1", code: "WELCOME10", percent_off: 10, amount_off_cents: null, expires_at: null, max_uses: null, used_count: 34, is_active: true },
  { id: "demo-2", code: "SUMMER15", percent_off: null, amount_off_cents: 1500, expires_at: "2026-08-31T23:59:59Z", max_uses: 100, used_count: 61, is_active: true },
];

const order = (n: number, name: string, status: Order["status"], price: number, day: string): Order => ({
  id: `demo-order-${n}`,
  status,
  total_cents: price + 1000,
  coupon_code: null,
  created_at: `${day}T10:00:00Z`,
  ship_name: name,
  ship_phone: "+1 555 0100",
  ship_address: { line1: "12 Sample Road", line2: "", city: "Exampleville", state: "", postal_code: "12345", country: "US" },
  profiles: { full_name: name, email: `${name.split(" ")[0].toLowerCase()}@example.com` },
  order_items: [{ id: `demo-item-${n}`, product_name: "Sample product", color_name: "Black", size: "42", unit_price_cents: price, quantity: 1 }],
});

export const demoOrders: Order[] = [
  order(3, "Sam Sample", "paid", 12000, "2026-12-06"),
  order(2, "Lina Example", "shipped", 7600, "2026-12-03"),
  order(1, "Alex Demo", "cancelled", 14500, "2026-12-01"),
];
