"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { type CartLine, parseStored, setLine } from "@/lib/cart";
import { createClient } from "@/lib/supabase/client";

// Guests keep their cart in this browser; signed-in users keep it in their account.
const KEY = "cart";

const readGuest = () => {
  try {
    return parseStored(localStorage.getItem(KEY));
  } catch {
    return [];
  }
};
const writeGuest = (lines: CartLine[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Storage can be blocked; the cart then lasts until the page is closed.
  }
};

async function loadAccountCart(userId: string) {
  const db = createClient();
  const { data, error } = await db.from("cart_items").select("variant_id, quantity").eq("user_id", userId);
  if (error) throw error;
  let lines: CartLine[] = data.map((r) => ({ variantId: r.variant_id, quantity: r.quantity }));

  // Move what was added before signing in into the account.
  const guest = readGuest();
  if (guest.length) {
    for (const item of guest) {
      const existing = lines.find((l) => l.variantId === item.variantId)?.quantity ?? 0;
      lines = setLine(lines, item.variantId, Math.max(existing, item.quantity));
    }
    for (const item of guest) {
      const quantity = lines.find((l) => l.variantId === item.variantId)!.quantity;
      // A variant removed from the store fails here and is simply dropped.
      const { error } = await db
        .from("cart_items")
        .upsert({ user_id: userId, variant_id: item.variantId, quantity }, { onConflict: "user_id,variant_id" });
      if (error) lines = setLine(lines, item.variantId, 0);
    }
    writeGuest([]);
  }
  return lines;
}

type Cart = {
  ready: boolean;
  userId: string | null;
  lines: CartLine[];
  error: boolean;
  setQuantity: (variantId: string, quantity: number) => Promise<void>;
  reload: () => Promise<void>;
};

const CartContext = createContext<Cart | null>(null);

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("CartProvider is missing");
  return cart;
}

export function CartProvider({ userId, children }: { userId: string | null; children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const loading = useRef<Promise<CartLine[]> | null>(null);

  useEffect(() => {
    let current = true;
    loading.current ??= userId ? loadAccountCart(userId) : Promise.resolve().then(readGuest);
    loading.current
      .then((loaded) => current && setLines(loaded))
      .catch(() => current && setError(true))
      .finally(() => current && setReady(true));

    // Keep other open tabs of a guest in step.
    const sync = (e: StorageEvent) => !userId && e.key === KEY && setLines(readGuest());
    window.addEventListener("storage", sync);
    return () => {
      current = false;
      window.removeEventListener("storage", sync);
    };
  }, [userId]);

  const setQuantity = useCallback(
    async (variantId: string, quantity: number) => {
      setError(false);
      setLines((current) => {
        const next = setLine(current, variantId, quantity);
        if (!userId) writeGuest(next);
        return next;
      });
      if (!userId) return;

      const table = createClient().from("cart_items");
      const [line] = setLine([], variantId, quantity);
      const { error } = line
        ? await table.upsert(
            { user_id: userId, variant_id: variantId, quantity: line.quantity },
            { onConflict: "user_id,variant_id" },
          )
        : await table.delete().eq("user_id", userId).eq("variant_id", variantId);
      if (error) {
        setError(true);
        setLines(await loadAccountCart(userId));
      }
    },
    [userId],
  );

  // Re-reads the account cart (after a purchase empties it on the server).
  const reload = useCallback(async () => {
    if (userId) setLines(await loadAccountCart(userId).catch(() => []));
  }, [userId]);

  return <CartContext value={{ ready, userId, lines, error, setQuantity, reload }}>{children}</CartContext>;
}
