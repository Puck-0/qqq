import Link from "next/link";
import { ProductGrid } from "@/components/store/product-grid";
import { getT } from "@/i18n/server";
import { getCatalog } from "@/lib/catalog";
import { filterCatalog, readQuery } from "@/lib/catalog-filter";
import { getSettings } from "@/lib/settings";

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const t = await getT();
  const settings = await getSettings();
  const query = readQuery(await searchParams);
  const { products, failed } = await getCatalog();
  const results = filterCatalog(products, query);
  const sizes = [...new Set([...settings.sizes, ...products.flatMap((p) => p.product_colors.flatMap((c) => c.variants.map((v) => v.size)))])]
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const colors = [...new Set(products.flatMap((p) => p.product_colors.map((c) => c.name)))].sort();
  const active = [query.size, query.color, query.sale, query.instock, query.max !== null].filter(Boolean).length;

  return (
    <main className="container-page flex flex-col gap-6 py-8 sm:py-10">
      <div className="flex items-end justify-between gap-3 border-b border-foreground pb-3">
        <h1 className="section-title">{query.sale ? t.onSale : t.products}</h1>
        <p className="text-sm text-muted">{results.length}</p>
      </div>

      {/* A plain GET form: the filters live in the address and can be shared. */}
      <form key={JSON.stringify(query)} action="/products" className="flex flex-col gap-3">
        <div className="flex gap-2">
          <input
            name="q"
            type="search"
            aria-label={t.search}
            placeholder={t.searchPlaceholder}
            defaultValue={query.q}
            className="field mt-0! flex-1"
          />
          <select name="sort" aria-label="Sort" defaultValue={query.sort} className="field mt-0! w-auto max-w-[45%]">
            <option value="newest">{t.sortNewest}</option>
            <option value="price-up">{t.sortPriceUp}</option>
            <option value="price-down">{t.sortPriceDown}</option>
          </select>
        </div>

        <details open={active > 0} className="rounded-card border border-line bg-surface">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between px-4 font-bold uppercase tracking-wide">
            <span>
              {t.filters}
              {active > 0 && <span className="ms-2 rounded-full bg-accent px-2 text-xs text-accent-ink">{active}</span>}
            </span>
          </summary>
          <div className="grid grid-cols-2 gap-3 border-t border-line p-4 sm:grid-cols-4">
            <select name="size" aria-label={t.size} defaultValue={query.size} className="field mt-0!">
              <option value="">{t.allSizes}</option>
              {sizes.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
            <select name="color" aria-label={t.color} defaultValue={query.color} className="field mt-0!">
              <option value="">{t.allColors}</option>
              {colors.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input name="max" type="number" min="1" inputMode="decimal" aria-label={t.maxPrice} placeholder={t.maxPrice} defaultValue={query.max ?? ""} className="field mt-0! col-span-2 sm:col-span-1" />
            <div className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-2 sm:col-span-1">
              <label className="flex min-h-11 items-center gap-2">
                <input type="checkbox" name="sale" value="1" defaultChecked={query.sale} className="size-5 accent-foreground" />
                {t.saleOnly}
              </label>
              <label className="flex min-h-11 items-center gap-2">
                <input type="checkbox" name="instock" value="1" defaultChecked={query.instock} className="size-5 accent-foreground" />
                {t.inStockOnly}
              </label>
            </div>
          </div>
        </details>

        <div className="flex items-center gap-4">
          <button type="submit" className="btn-primary">
            {t.apply}
          </button>
          <Link href="/products" className="text-sm font-bold uppercase tracking-wide underline underline-offset-4">
            {t.clear}
          </Link>
        </div>
      </form>

      {failed && <p role="alert" className="text-red-700">{t.loadFailed}</p>}
      {!failed && !results.length && <p className="py-10 text-center text-muted">{t.noResults}</p>}
      <ProductGrid products={results} />
    </main>
  );
}
