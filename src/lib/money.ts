export type CurrencyFormat = { currency: string; currencySymbol: string | null };

/** "$35.00", "€35.00", or a symbol the admin typed ("DA 35.00"). Numbers always use Latin digits. */
export function formatCurrency(cents: number, { currency, currencySymbol }: CurrencyFormat) {
  const amount = cents / 100;
  if (currencySymbol) {
    const digits = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
    return currencySymbol + (/\p{L}$/u.test(currencySymbol) ? " " : "") + digits;
  }
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
