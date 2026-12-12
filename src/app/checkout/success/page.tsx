import Link from "next/link";
import { OrderStatusRefresh } from "@/components/store/order-status-refresh";
import { getT } from "@/i18n/server";
import { getProfile } from "@/lib/auth";
import { getMoney } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";

export default async function CheckoutSuccess({ searchParams }: PageProps<"/checkout/success">) {
  const { order: orderId } = await searchParams;
  const t = await getT();
  const money = await getMoney();
  const profile = await getProfile();
  const valid = typeof orderId === "string" && /^[0-9a-f-]{36}$/.test(orderId);

  const { data: order } =
    profile && valid
      ? await (await createClient())
          .from("orders")
          .select("id, status, total_cents")
          .eq("id", orderId)
          .eq("user_id", profile.id)
          .maybeSingle()
      : { data: null };

  const paid = order?.status === "paid" || order?.status === "shipped";

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-4 sm:p-8">
      {!order && <p>{t.orderNotFound}</p>}
      {order && paid && (
        <>
          <h1 className="text-2xl font-bold">{t.orderConfirmed}</h1>
          <p>{money(order.total_cents)}</p>
        </>
      )}
      {order?.status === "pending" && <p role="status">{t.orderConfirming}</p>}
      {order?.status === "cancelled" && <p role="alert">{t.orderCancelled}</p>}
      {order && <OrderStatusRefresh done={order.status !== "pending"} />}
      <div className="flex gap-4">
        <Link href="/account" className="underline">
          {t.myOrders}
        </Link>
        <Link href="/products" className="underline">
          {t.products}
        </Link>
      </div>
    </main>
  );
}
