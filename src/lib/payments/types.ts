/** Every payment provider fits this shape, so a client can swap Stripe for another without touching the shop. */
export type CheckoutInput = {
  orderId: string;
  totalCents: number;
  currency: string; // lowercase ISO code
  email: string | null;
  shippingCountries: string[]; // ISO codes the customer can ship to
  description: string;
  successUrl: string;
  cancelUrl: string;
};

export type PaymentProvider = {
  name: "stripe" | "mock";
  createCheckout(input: CheckoutInput): Promise<{ url: string; sessionId: string }>;
  /** Gives the money back (an item sold out while the customer was paying). */
  refund(paymentRef: string, orderId: string): Promise<void>;
};
