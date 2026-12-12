import Image from "next/image";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { requireAdminPage } from "@/lib/admin-access";
import { getMoney } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import type { Product, ProductColor } from "@/lib/types";

type Row = Product & { product_colors: ProductColor[] };

export default async function ProductsPage() {
  await requireAdminPage();
  const { a } = await getT();
  const money = await getMoney();

  const db = await createClient();
  const { data, error } = await db
    .from("products")
    .select("*, product_colors(id, name, hex, images, variants(id, size, stock))")
    .order("created_at", { ascending: false });
  const products = (data ?? []) as Row[];

  return (
    <main>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{a.productsTitle}</h1>
        <Link href="/admin/products/new" className="btn-primary">{a.newProduct}</Link>
      </div>

      {error && <p role="alert" className="mt-4 text-red-700">{a.productsLoadFailed}</p>}
      {!error && !products.length && <p className="mt-4">{a.noProducts}</p>}

      <ul className="mt-4 divide-y">
        {products.map((p) => {
          const image = p.product_colors.flatMap((c) => c.images)[0];
          const stock = p.product_colors.flatMap((c) => c.variants).reduce((sum, v) => sum + v.stock, 0);
          return (
            <li key={p.id}>
              <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 py-3">
                <span className="relative block size-14 shrink-0 overflow-hidden rounded border">
                  {image && <Image src={image} alt="" fill sizes="56px" className="object-cover" />}
                </span>
                <span className="flex-1">
                  <span className="block font-medium">{p.name}</span>
                  <span className="block text-sm opacity-70">
                    {money(p.price_cents)}
                    {p.discount_percent > 0 && ` · -${p.discount_percent}%`} · {a.stock(stock)}
                  </span>
                </span>
                <span className="text-sm">{p.is_published ? a.published : a.hidden}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
