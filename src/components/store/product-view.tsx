"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { useT } from "@/i18n/client";
import { MAX_PER_ITEM } from "@/lib/cart";
import type { ProductColor } from "@/lib/types";

const bySize = (a: { size: string }, b: { size: string }) => a.size.localeCompare(b.size, "en", { numeric: true });

/** Color, image and size selection. `children` is the title and price. */
export function ProductView({
  name,
  colors,
  children,
  extra,
}: {
  name: string;
  colors: ProductColor[];
  children: React.ReactNode;
  extra?: React.ReactNode;
}) {
  const t = useT();
  const [colorId, setColorId] = useState(
    () => (colors.find((c) => c.variants.some((v) => v.stock > 0)) ?? colors[0])?.id,
  );
  const [size, setSize] = useState<string>();
  const [imageIndex, setImageIndex] = useState(0);
  const [addedId, setAddedId] = useState<string>();
  const cart = useCart();

  const color = colors.find((c) => c.id === colorId);
  const image = color?.images[imageIndex] ?? color?.images[0];
  const sizes = [...(color?.variants ?? [])].sort(bySize);
  const variant = sizes.find((v) => v.size === size && v.stock > 0);
  const inCart = cart.lines.find((l) => l.variantId === variant?.id)?.quantity ?? 0;
  const atMax = Boolean(variant) && inCart >= Math.min(variant!.stock, MAX_PER_ITEM);
  const soldOut = !colors.some((c) => c.variants.some((v) => v.stock > 0));

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      <div className="flex flex-col gap-3">
        <div className="relative aspect-square overflow-hidden rounded-card border border-line bg-surface">
          {image && (
            <Image src={image} alt={`${name} ${color?.name}`} fill preload sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          )}
        </div>
        {color && color.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {color.images.map((url, i) => (
              <button
                key={url}
                type="button"
                aria-label={`${i + 1}`}
                aria-pressed={url === image}
                onClick={() => setImageIndex(i)}
                className="relative size-16 shrink-0 overflow-hidden rounded-card border border-line bg-surface aria-pressed:border-2 aria-pressed:border-foreground"
              >
                <Image src={url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6 md:sticky md:top-24 md:self-start">
        {children}

        {colors.length > 0 && (
          <fieldset>
            <legend className="mb-3 text-sm font-bold uppercase tracking-wide">
              {t.color}: <span className="font-normal normal-case">{color?.name}</span>
            </legend>
            <div className="flex flex-wrap gap-3">
              {colors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={c.id === colorId}
                  onClick={() => {
                    setColorId(c.id);
                    setSize(undefined);
                    setImageIndex(0);
                  }}
                  className="size-11 rounded-full border border-black/20 outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-foreground"
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </fieldset>
        )}

        {sizes.length > 0 && (
          <fieldset>
            <legend className="mb-3 flex w-full items-baseline justify-between text-sm font-bold uppercase tracking-wide">
              {t.size}
              <Link href="/size-guide" className="text-xs font-normal normal-case underline underline-offset-4">
                {t.sizeGuide}
              </Link>
            </legend>
            <div className="flex flex-wrap gap-2">
              {sizes.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={v.stock === 0}
                  aria-pressed={v.size === size}
                  onClick={() => setSize(v.size)}
                  className="min-h-11 min-w-14 rounded-card border border-line bg-surface px-3 py-2 font-medium hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background disabled:line-through disabled:opacity-40 disabled:hover:border-line"
                >
                  {v.size}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <p role="status" className="text-sm text-muted">
          {soldOut ? t.soldOut : variant ? (variant.stock <= 3 ? t.onlyLeft(variant.stock) : t.inStock) : t.chooseSize}
        </p>

        <button
          type="button"
          disabled={!variant || !cart.ready || atMax}
          onClick={async () => {
            await cart.setQuantity(variant!.id, inCart + 1);
            setAddedId(variant!.id);
          }}
          className="btn-primary min-h-14 text-base"
        >
          {t.addToCart}
        </button>
        {cart.error && <p role="alert" className="text-red-700">{t.cartFailed}</p>}
        {atMax && <p className="text-sm">{t.maxReached}</p>}
        {!cart.error && addedId && addedId === variant?.id && (
          <p role="status" className="text-green-800">
            {t.added}{" "}
            <Link href="/cart" className="underline">
              {t.viewCart}
            </Link>
          </p>
        )}
        {extra}
        <Link href="/shipping-returns" className="border-t border-line pt-4 text-sm underline underline-offset-4">
          {t.shippingReturns}
        </Link>
      </div>
    </div>
  );
}
