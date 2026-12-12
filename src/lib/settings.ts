import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "./money";
import { defaultSettings, type Settings } from "./settings-shared";

/** The store settings, once per request. Falls back to src/config/store.ts if the table is missing or empty. */
export const getSettings = cache(async (): Promise<Settings> => {
  const db = await createClient();
  const { data } = await db.from("settings").select("*").eq("id", true).maybeSingle();
  if (!data) return defaultSettings;
  return {
    name: data.store_name,
    currency: data.currency,
    currencySymbol: data.currency_symbol,
    shippingCents: data.shipping_cents,
    freeShippingFromCents: data.free_shipping_from_cents,
    shippingCountries: data.shipping_countries?.length ? data.shipping_countries : defaultSettings.shippingCountries,
    sizes: data.sizes?.length ? data.sizes : defaultSettings.sizes,
  };
});

/** A price formatter in the store's currency, for Server Components. */
export async function getMoney() {
  const settings = await getSettings();
  return (cents: number) => formatCurrency(cents, settings);
}
