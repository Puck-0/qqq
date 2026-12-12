// Pure parsing and validation of the admin Settings form.
import { checkCurrency, COMMON_CURRENCIES } from "./currencies";
import { parsePrice } from "./product-input";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

/** "0" or an amount such as "12.50", in cents. Null when invalid. */
function parseAmount(value: string): number | null {
  return /^0+([.,]0{1,2})?$/.test(value) ? 0 : parsePrice(value);
}

export function readSettings(form: FormData) {
  const store_name = text(form, "name");
  const choice = text(form, "currency");
  const currency = (choice === "custom" ? text(form, "custom_code") : choice).toUpperCase();
  const currency_symbol = text(form, "symbol") || null;
  const shipping_cents = parseAmount(text(form, "shipping"));
  const free_shipping_from_cents = parseAmount(text(form, "free_from"));
  const shipping_countries = [...new Set(text(form, "countries").toUpperCase().split(/[\s,;]+/).filter(Boolean))];
  const sizes = [...new Set(text(form, "sizes").split(/[,\n]/).map((s) => s.trim()).filter(Boolean))];

  if (!store_name || store_name.length > 60) return { error: "storeName" } as const;
  if (choice !== "custom" && !(COMMON_CURRENCIES as readonly string[]).includes(currency)) return { error: "currencyFormat" } as const;
  const check = checkCurrency(currency);
  if (check === "format") return { error: "currencyFormat" } as const;
  if (check === "decimals") return { error: "currencyDecimals" } as const;
  if (currency_symbol && currency_symbol.length > 6) return { error: "symbol" } as const;
  if (shipping_cents === null) return { error: "shipping" } as const;
  if (free_shipping_from_cents === null) return { error: "freeFrom" } as const;
  if (!shipping_countries.length || shipping_countries.length > 100 || shipping_countries.some((c) => !/^[A-Z]{2}$/.test(c))) return { error: "countries" } as const;
  if (!sizes.length || sizes.length > 30 || sizes.some((s) => s.length > 12)) return { error: "sizes" } as const;

  return { data: { store_name, currency, currency_symbol, shipping_cents, free_shipping_from_cents, shipping_countries, sizes } } as const;
}
