"use client";

import Link from "next/link";
import { useT } from "@/i18n/client";
import { useCart } from "./cart-provider";

export function CartLink() {
  const t = useT();
  const { lines } = useCart();
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  return (
    <Link href="/cart" className="relative flex min-h-11 items-center gap-2 rounded-card px-2 hover:text-accent">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M6 7h12l-1 13H7L6 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      <span className="sr-only sm:not-sr-only sm:text-sm sm:font-medium sm:uppercase sm:tracking-wide">{t.cart}</span>
      {count > 0 && (
        <span className="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold leading-5 text-accent-ink">{count}</span>
      )}
    </Link>
  );
}
