import type { PaymentProvider } from "./types";

/** Demo only: a fake payment page that takes no money. Never used when demoMode is off. */
export const mockProvider: PaymentProvider = {
  name: "mock",
  async createCheckout(i) {
    return { url: new URL(`/checkout/mock/${i.orderId}`, i.successUrl).toString(), sessionId: `mock_${i.orderId}` };
  },
  async refund() {},
};
