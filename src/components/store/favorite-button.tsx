"use client";

import { useState } from "react";
import { GoogleSignIn } from "@/components/google-sign-in";
import { useT } from "@/i18n/client";
import { createClient } from "@/lib/supabase/client";

export function FavoriteButton({
  productId,
  slug,
  userId,
  initial,
}: {
  productId: string;
  slug: string;
  userId: string | null;
  initial: boolean;
}) {
  const t = useT();
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(false);

  async function toggle() {
    if (!userId) return setAsked(true);
    setBusy(true);
    const table = createClient().from("favorites");
    const { error } = on
      ? await table.delete().eq("user_id", userId).eq("product_id", productId)
      : await table.insert({ user_id: userId, product_id: productId });
    if (!error) setOn(!on);
    setBusy(false);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" aria-pressed={on} disabled={busy} onClick={toggle} className="rounded border px-4 py-2">
        {on ? `♥ ${t.saved}` : `♡ ${t.save}`}
      </button>
      {asked && (
        <>
          <p className="text-sm">{t.signInToSave}</p>
          <GoogleSignIn next={`/products/${slug}`} />
        </>
      )}
    </div>
  );
}
