import "server-only";
import { store } from "@/config/store";
import { mockProvider } from "./mock";
import { stripeProvider } from "./stripe";
import type { PaymentProvider } from "./types";

/** Stripe when its key is set; the fake demo page only while demoMode is on; otherwise no payments. */
export function getProvider(): PaymentProvider | null {
  const forceMock = process.env.PAYMENT_PROVIDER === "mock";
  if (process.env.STRIPE_SECRET_KEY && !(forceMock && store.demoMode)) return stripeProvider;
  return store.demoMode ? mockProvider : null;
}
