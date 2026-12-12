/** Price after discount. The checkout must use this same function on the server. */
export function finalPrice(priceCents: number, discountPercent: number) {
  return Math.round((priceCents * (100 - discountPercent)) / 100);
}
