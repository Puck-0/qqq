import { ActionForm } from "@/components/admin/action-form";
import { getT } from "@/i18n/server";
import { requireAdminPage } from "@/lib/admin-access";
import { getMoney } from "@/lib/settings";
import { getAdminOrders } from "@/lib/orders";
import { addressLines } from "@/lib/shipping";
import { setOrderStatus } from "./actions";

export default async function OrdersPage() {
  const access = await requireAdminPage();
  const t = await getT();
  const { a } = t;
  const money = await getMoney();
  const { orders, failed } = await getAdminOrders(access);

  return (
    <main className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{a.ordersTitle}</h1>
      {failed && <p role="alert" className="text-red-700">{a.ordersLoadFailed}</p>}
      {!failed && !orders.length && <p>{a.noOrdersYet}</p>}

      <ul className="flex flex-col gap-3">
        {orders.map((o) => (
          <li key={o.id} className="rounded border p-4">
            <details>
              <summary className="cursor-pointer">
                <strong>{o.profiles?.full_name ?? o.profiles?.email}</strong> · {money(o.total_cents)} · {t.status[o.status as keyof typeof t.status] ?? o.status} ·{" "}
                {new Date(o.created_at).toISOString().slice(0, 10)}
              </summary>
              <div className="mt-3 flex flex-col gap-3">
                <p className="text-sm opacity-70">{o.profiles?.email}</p>
                {o.ship_address && (
                  <p className="text-sm">
                    <strong>{t.shipTo}</strong>
                    {addressLines(o.ship_name ?? null, o.ship_address).map((line) => (
                      <span key={line} className="block">{line}</span>
                    ))}
                    {o.ship_phone && <span className="block">{o.ship_phone}</span>}
                  </p>
                )}
                <ul className="text-sm">
                  {o.order_items.map((item) => (
                    <li key={item.id}>
                      {item.quantity} × {item.product_name} ({item.color_name}, {item.size}) ·{" "}
                      {money(item.unit_price_cents)}
                    </li>
                  ))}
                </ul>
                <ActionForm action={setOrderStatus.bind(null, o.id)} submit={a.updateStatus} className="flex flex-col gap-2">
                  <label>
                    {a.statusLabel}
                    <select name="status" defaultValue={o.status} className="field">
                      <option value="pending">{t.status.pending}</option>
                      <option value="paid">{t.status.paid}</option>
                      <option value="shipped">{t.status.shipped}</option>
                      <option value="cancelled">{t.status.cancelled}</option>
                    </select>
                  </label>
                </ActionForm>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </main>
  );
}
