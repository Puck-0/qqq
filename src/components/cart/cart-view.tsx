"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { applyCoupon, startCheckout } from "@/app/cart/actions";
import { GoogleSignIn } from "@/components/google-sign-in";
import { useT } from "@/i18n/client";
import { MAX_PER_ITEM, shippingFor } from "@/lib/cart";
import { useMoney, useSettings } from "@/components/settings-provider";
import { finalPrice } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "./cart-provider";

type Detail = {
  id: string;
  size: string;
  stock: number;
  product_colors: {
    name: string;
    images: string[];
    products: { name: string; slug: string; price_cents: number; discount_percent: number; is_published: boolean };
  };
};

export function CartView() {
  const t = useT();
  const money = useMoney();
  const settings = useSettings();
  const { ready, userId, lines, error, setQuantity } = useCart();
  const [details, setDetails] = useState<Record<string, Detail>>();
  const [failed, setFailed] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; percent: number | null; amountCents: number | null } | null>(null);
  const [message, setMessage] = useState<string>();
  const [busy, setBusy] = useState(false);
  const ids = lines.map((l) => l.variantId).sort().join(",");

  // Prices and stock are always read fresh, never from the browser's storage.
  useEffect(() => {
    if (!ready) return;
    let current = true;
    const query = ids
      ? createClient()
          .from("variants")
          .select("id, size, stock, product_colors(name, images, products(name, slug, price_cents, discount_percent, is_published))")
          .in("id", ids.split(","))
      : Promise.resolve({ data: [], error: null });
    query.then(({ data, error }) => {
      if (!current) return;
      setFailed(Boolean(error));
      setDetails(Object.fromEntries(((data ?? []) as unknown as Detail[]).map((d) => [d.id, d])));
    });
    return () => {
      current = false;
    };
  }, [ready, ids]);

  if (!ready || !details) return <p role="status">{t.loading}</p>;
  if (failed) return <p role="alert" className="text-red-700">{t.loadFailed}</p>;
  if (!lines.length) {
    return (
      <p>
        {t.cartEmpty}{" "}
        <Link href="/products" className="underline">
          {t.products}
        </Link>
      </p>
    );
  }

  const rows = lines.map((line) => {
    const detail = details[line.variantId];
    const product = detail?.product_colors.products;
    const available = Boolean(product?.is_published) && detail.stock > 0;
    const price = product ? finalPrice(product.price_cents, product.discount_percent) : 0;
    return { ...line, detail, product, available, price, tooMany: available && line.quantity > detail.stock };
  });
  const subtotal = rows.reduce((sum, r) => sum + (r.available ? r.price * Math.min(r.quantity, r.detail.stock) : 0), 0);
  // Same rule as the database; the order itself is always priced by the database.
  const discount = !coupon
    ? 0
    : coupon.percent != null
      ? Math.round((subtotal * coupon.percent) / 100)
      : Math.min(subtotal, coupon.amountCents ?? 0);
  const shipping = shippingFor(subtotal - discount, settings);
  const canCheckout = Boolean(userId) && rows.every((r) => r.available && !r.tooMany);
  const errorText: Record<string, string> = {
    coupon_invalid: t.couponInvalid,
    coupon_expired: t.couponExpired,
    coupon_used_up: t.couponUsedUp,
    rate_limited: t.tooManyAttempts,
    unavailable: t.cartChanged,
    total_too_small: t.totalTooSmall,
    payments_unavailable: t.paymentsUnavailable,
  };

  async function submitCoupon(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(undefined);
    const result = await applyCoupon(couponInput);
    if (result.ok) {
      setCoupon({ code: result.code, percent: result.percent, amountCents: result.amountCents });
      setCouponInput("");
    } else {
      setMessage(errorText[result.error] ?? t.checkoutFailed);
    }
    setBusy(false);
  }

  async function pay() {
    setBusy(true);
    setMessage(undefined);
    const result = await startCheckout(coupon?.code ?? null);
    if ("url" in result) {
      window.location.assign(result.url);
      return;
    }
    setMessage(errorText[result.error] ?? t.checkoutFailed);
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-6">
      {error && <p role="alert" className="text-red-700">{t.cartFailed}</p>}
      <ul className="divide-y">
        {rows.map((r) => (
          <li key={r.variantId} aria-label={r.product?.name ?? t.unavailable} className="flex gap-3 py-4">
            <span className="relative block size-20 shrink-0 overflow-hidden rounded-card border">
              {r.detail?.product_colors.images[0] && (
                <Image src={r.detail.product_colors.images[0]} alt="" fill sizes="80px" className="object-cover" />
              )}
            </span>
            <div className="flex flex-1 flex-col gap-1">
              {r.product ? (
                <>
                  <Link href={`/products/${r.product.slug}`} className="font-medium">
                    {r.product.name}
                  </Link>
                  <span className="text-sm opacity-70">
                    {r.detail.product_colors.name} · {t.size} {r.detail.size}
                  </span>
                </>
              ) : (
                <span>{t.unavailable}</span>
              )}
              {r.product && !r.available && <span className="text-sm text-red-700">{t.soldOut}</span>}
              {r.tooMany && <span className="text-sm text-red-700">{t.onlyLeft(r.detail.stock)}</span>}
              <div className="flex flex-wrap items-center gap-3">
                {r.available && (
                  <label className="flex items-center gap-2 text-sm">
                    {t.quantity}
                    <select
                      value={Math.min(r.quantity, r.detail.stock, MAX_PER_ITEM)}
                      onChange={(e) => setQuantity(r.variantId, Number(e.target.value))}
                      className="rounded border bg-background px-2 py-1"
                    >
                      {Array.from({ length: Math.min(r.detail.stock, MAX_PER_ITEM) }, (_, i) => (
                        <option key={i + 1}>{i + 1}</option>
                      ))}
                    </select>
                  </label>
                )}
                <button type="button" onClick={() => setQuantity(r.variantId, 0)} className="text-sm underline">
                  {t.remove}
                </button>
              </div>
            </div>
            {r.available && <span className="font-bold">{money(r.price * Math.min(r.quantity, r.detail.stock))}</span>}
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-1 border-t pt-4">
        <div className="flex justify-between">
          <dt>{t.subtotal}</dt>
          <dd>{money(subtotal)}</dd>
        </div>
        {coupon && (
          <div className="flex justify-between">
            <dt>
              {t.discount} ({coupon.code}){" "}
              <button type="button" onClick={() => setCoupon(null)} className="text-sm underline">
                {t.remove}
              </button>
            </dt>
            <dd>-{money(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>{t.shipping}</dt>
          <dd>{shipping ? money(shipping) : t.free}</dd>
        </div>
        <div className="flex justify-between text-lg font-bold">
          <dt>{t.total}</dt>
          <dd>{money(subtotal - discount + shipping)}</dd>
        </div>
      </dl>

      {userId ? (
        <>
          {!coupon && (
            <form onSubmit={submitCoupon} className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="coupon">
                {t.couponLabel}
              </label>
              <input
                id="coupon"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder={t.couponLabel}
                maxLength={40}
                className="field"
              />
              <button type="submit" disabled={busy || !couponInput.trim()} className="rounded border px-4 py-2">
                {t.apply}
              </button>
            </form>
          )}
          {message && (
            <p role="alert" className="text-red-700">
              {message}
            </p>
          )}
          <button type="button" disabled={!canCheckout || busy} onClick={pay} className="btn-primary">
            {busy ? t.redirecting : t.checkout}
          </button>
        </>
      ) : (
        <div className="flex flex-col items-start gap-2">
          <p>{t.signInToCheckout}</p>
          <GoogleSignIn next="/cart" />
        </div>
      )}
    </div>
  );
}
