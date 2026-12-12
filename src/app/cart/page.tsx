import { CartView } from "@/components/cart/cart-view";
import { getT } from "@/i18n/server";

export default async function CartPage() {
  const t = await getT();
  return (
    <main className="mx-auto w-full max-w-2xl p-4 sm:p-8">
      <h1 className="mb-4 text-2xl font-bold">{t.cart}</h1>
      <CartView />
    </main>
  );
}
