"use client";

import { useMoney } from "@/components/settings-provider";
import { finalPrice } from "@/lib/pricing";

export function Price({ cents, discount }: { cents: number; discount: number }) {
  const money = useMoney();
  return (
    <span className="flex flex-wrap items-baseline gap-2">
      <span className="font-display font-bold">{money(finalPrice(cents, discount))}</span>
      {discount > 0 && (
        <>
          <s className="text-sm text-muted">{money(cents)}</s>
          <span className="text-sm font-semibold text-sale">-{discount}%</span>
        </>
      )}
    </span>
  );
}
