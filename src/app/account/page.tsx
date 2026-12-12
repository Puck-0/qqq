import { GoogleSignIn } from "@/components/google-sign-in";
import { ProductGrid } from "@/components/store/product-grid";
import { getT } from "@/i18n/server";
import { getFavorites, getOrders } from "@/lib/account";
import { getProfile } from "@/lib/auth";
import { getMoney } from "@/lib/settings";
import { addressLines } from "@/lib/shipping";

export default async function AccountPage() {
  const t = await getT();
  const money = await getMoney();
  const profile = await getProfile();

  if (!profile) {
    return (
      <main className="mx-auto w-full max-w-2xl p-4 sm:p-8">
        <h1 className="mb-4 text-2xl font-bold">{t.myAccount}</h1>
        <GoogleSignIn next="/account" />
      </main>
    );
  }

  const [favorites, orders] = await Promise.all([getFavorites(profile.id), getOrders(profile.id)]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 p-4 sm:p-8">
      <section>
        <h1 className="text-2xl font-bold">{t.myAccount}</h1>
        <p>{profile.full_name}</p>
        <p className="opacity-70">{profile.email}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{t.favorites}</h2>
        {favorites.length ? <ProductGrid products={favorites} /> : <p>{t.noFavorites}</p>}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{t.myOrders}</h2>
        {!orders.length && <p>{t.noOrders}</p>}
        <ul className="flex flex-col gap-3">
          {orders.map((o) => (
            <li key={o.id} className="rounded-card border p-4">
              <p className="font-medium">
                {new Date(o.created_at).toISOString().slice(0, 10)} · {money(o.total_cents)} · {t.status[o.status]}
              </p>
              <ul className="text-sm opacity-80">
                {o.order_items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.product_name} ({item.color_name}, {item.size})
                  </li>
                ))}
              </ul>
              {o.ship_address && (
                <p className="mt-2 text-sm opacity-80">
                  {t.shipTo}: {addressLines(o.ship_name ?? null, o.ship_address).join(", ")}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
