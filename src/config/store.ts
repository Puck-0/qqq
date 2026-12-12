// Everything that changes from one client to another starts here.
export const store = {
  name: "Sneaker Store",
  description: "Demo sneaker store",
  currency: "USD",
  locales: ["en", "fr", "ar"] as const,
  defaultLocale: "en" as const,
  shippingCents: 1000,
  freeShippingFromCents: 15000,
  contactEmail: "hello@example.com", // shown on the Contact page
  shippingCountries: ["US", "CA", "GB", "FR", "DE", "ES", "IT", "NL", "BE", "CH", "AU"], // where we ship
  sizes: ["40", "41", "42", "43", "44", "45"],
  demoMode: true, // demo admin and test payments
};

export type Locale = (typeof store.locales)[number];
