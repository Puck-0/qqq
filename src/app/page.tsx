import Link from "next/link";
import { EventBanners } from "@/components/store/event-banners";
import { ProductGrid } from "@/components/store/product-grid";
import { getT } from "@/i18n/server";
import { getCatalog, getLiveEvents } from "@/lib/catalog";
import { getMoney, getSettings } from "@/lib/settings";

const icons = {
  ship: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  back: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
};

export default async function Home({ searchParams }: PageProps<"/">) {
  const t = await getT();
  const settings = await getSettings();
  const money = await getMoney();
  const [{ error }, events, { products, failed }] = await Promise.all([searchParams, getLiveEvents(), getCatalog()]);
  const sections = [
    { title: t.newArrivals, items: products.slice(0, 4), href: "/products" },
    { title: t.onSale, items: products.filter((p) => p.discount_percent > 0).slice(0, 4), href: "/products?sale=1" },
  ];
  const trust = [
    { icon: icons.ship, title: settings.freeShippingFromCents > 0 ? t.trust1(money(settings.freeShippingFromCents)) : t.trust1Sub, sub: t.trust1Sub },
    { icon: icons.lock, title: t.trust2, sub: t.trust2Sub },
    { icon: icons.back, title: t.trust3, sub: t.trust3Sub },
  ];

  return (
    <main className="flex flex-col gap-10 pb-12 sm:gap-14">
      <div className="container-page flex flex-col gap-4 pt-4 sm:pt-6">
        {error === "auth" && (
          <p role="alert" className="text-red-700">
            {t.signInFailed}
          </p>
        )}
        <EventBanners events={events} />
      </div>

      <ul className="container-page grid gap-3 sm:grid-cols-3">
        {trust.map((x) => (
          <li key={x.sub} className="flex items-center gap-3 rounded-card border border-line bg-surface p-4">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
              <path d={x.icon} />
            </svg>
            <span className="flex flex-col">
              <strong className="text-sm">{x.title}</strong>
              <span className="text-sm text-muted">{x.sub}</span>
            </span>
          </li>
        ))}
      </ul>

      {failed && (
        <p role="alert" className="container-page text-red-700">
          {t.loadFailed}
        </p>
      )}
      {sections.map(
        (section) =>
          section.items.length > 0 && (
            <section key={section.title} className="container-page flex flex-col gap-5">
              <div className="flex items-end justify-between gap-3 border-b border-foreground pb-3">
                <h2 className="section-title">{section.title}</h2>
                <Link href={section.href} className="text-sm font-bold uppercase tracking-wide underline underline-offset-4">
                  {t.viewAll}
                </Link>
              </div>
              <ProductGrid products={section.items} />
            </section>
          ),
      )}
    </main>
  );
}
