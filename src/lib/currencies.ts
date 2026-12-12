// Pure helpers for the currency setting. Prices are stored as whole cents, so only 2-decimal currencies work.

/** Offered in the settings dropdown; anything else is typed by hand as "Other". */
export const COMMON_CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "CHF", "SEK", "NOK", "DKK", "AED", "SAR"] as const;

/** Currencies with 0 or 3 decimals: Stripe counts them differently from cents, so they are refused. */
const NOT_TWO_DECIMALS = new Set([
  "BIF", "CLP", "DJF", "GNF", "ISK", "JPY", "KMF", "KRW", "MGA", "PYG", "RWF", "UGX", "UYI", "VND", "VUV", "XAF", "XOF", "XPF",
  "BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND",
]);

export type CurrencyCheck = "ok" | "format" | "decimals";

export function checkCurrency(code: string): CurrencyCheck {
  if (!/^[A-Z]{3}$/.test(code)) return "format";
  return NOT_TWO_DECIMALS.has(code) ? "decimals" : "ok";
}
