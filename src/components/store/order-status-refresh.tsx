"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "@/components/cart/cart-provider";

/** The payment confirmation can arrive a moment after the customer returns: check again a few times. */
export function OrderStatusRefresh({ done }: { done: boolean }) {
  const router = useRouter();
  const { reload } = useCart();

  useEffect(() => {
    if (done) {
      reload();
      return;
    }
    let tries = 0;
    const timer = setInterval(() => {
      router.refresh();
      if (++tries >= 10) clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [done, router, reload]);

  return null;
}
