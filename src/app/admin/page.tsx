import Link from "next/link";
import { getT } from "@/i18n/server";
import { requireAdminPage } from "@/lib/admin-access";
import { getMoney } from "@/lib/settings";
import { getAdminOrders } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";

const LOW_STOCK = 3;

export default async function AdminPage() {
  const access = await requireAdminPage();
  const t = await getT();
  const { a } = t;
  const money = await getMoney();
  const db = await createClient();
  const [{ data: products }, { data: low }, { orders }] = await Promise.all([
    db.from("products").select("id, is_published"),
    db.from("variants").select("id, size, stock, product_colors(name, products(id, name))").lte("stock", LOW_STOCK).order("stock").limit(10),
    getAdminOrders(access),
  ]);
  const sales = orders.filter((o) => o.status === "paid" || o.status === "shipped");

  const cards = [
    { label: a.statProducts, value: products?.length ?? 0, href: "/admin/products" },
    { label: a.statPublished, value: products?.filter((p) => p.is_published).length ?? 0, href: "/admin/products" },
    { label: a.statOrders, value: orders.length, href: "/admin/orders" },
    { label: a.statSales, value: money(sales.reduce((sum, o) => sum + o.total_cents, 0)), href: "/admin/orders" },
  ];
  const lowStock = (low ?? []) as unknown as {
    id: string;
    size: string;
    stock: number;
    product_colors: { name: string; products: { id: string; name: string } };
  }[];

  return (
    <main className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{a.overview}</h1>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((card) => (
          <li key={card.label}>
            <Link href={card.href} className="block rounded border p-4">
              <span className="block text-sm opacity-70">{card.label}</span>
              <span className="text-2xl font-bold">{card.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section>
        <h2 className="mb-2 font-bold">{a.lowStock}</h2>
        {!lowStock.length && <p className="text-sm opacity-70">{a.nothingLow}</p>}
        <ul className="divide-y">
          {lowStock.map((v) => (
            <li key={v.id}>
              <Link href={`/admin/products/${v.product_colors.products.id}`} className="flex justify-between gap-3 py-2">
                <span>
                  {v.product_colors.products.name} · {v.product_colors.name} · {v.size}
                </span>
                <span className={v.stock === 0 ? "text-red-700" : ""}>{v.stock === 0 ? t.soldOut : a.left(v.stock)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
