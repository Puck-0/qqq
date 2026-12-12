import Image from "next/image";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { inStock } from "@/lib/catalog-filter";
import type { CatalogProduct } from "@/lib/types";
import { Price } from "./price";

export async function ProductGrid({ products }: { products: CatalogProduct[] }) {
  const t = await getT();
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-4">
      {products.map((p) => {
        const first = p.product_colors[0];
        const image = p.product_colors.flatMap((c) => c.images)[0];
        const hover = first?.images[1];
        const colors = p.product_colors.slice(0, 5);
        return (
          <li key={p.id} className="group">
            <Link href={`/products/${p.slug}`} className="flex flex-col gap-3">
              <span className="relative block aspect-square overflow-hidden rounded-card border border-line bg-surface">
                {image && (
                  <Image src={image} alt="" fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                )}
                {hover && (
                  <Image src={hover} alt="" fill sizes="(max-width: 768px) 50vw, 25vw" className="hidden object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block" />
                )}
                <span className="absolute start-2 top-2 flex flex-col items-start gap-1 text-xs font-bold uppercase">
                  {p.discount_percent > 0 && <span className="rounded-sm bg-accent px-2 py-1 text-accent-ink">-{p.discount_percent}%</span>}
                  {!inStock(p) && <span className="rounded-sm bg-foreground px-2 py-1 text-background">{t.soldOut}</span>}
                </span>
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-display font-semibold leading-snug">{p.name}</span>
                {colors.length > 1 && (
                  <span className="flex items-center gap-1" aria-hidden>
                    {colors.map((c) => (
                      <span key={c.id} className="size-3 rounded-full border border-black/20" style={{ background: c.hex }} />
                    ))}
                    {p.product_colors.length > colors.length && <span className="text-xs text-muted">+{p.product_colors.length - colors.length}</span>}
                  </span>
                )}
                <Price cents={p.price_cents} discount={p.discount_percent} />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
