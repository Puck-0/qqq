import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getT } from "@/i18n/server";
import { getProfile } from "@/lib/auth";
import { fulfillOrder } from "@/lib/fulfill";
import { getProvider } from "@/lib/payments";
import { getMoney } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { store } from "@/config/store";

async function loadOrder(orderId: string) {
  const profile = await getProfile();
  if (!profile || getProvider()?.name !== "mock") return null;
  const db = await createClient();
  const { data } = await db
    .from("orders")
    .select("id, total_cents, status, currency")
    .eq("id", orderId)
    .eq("user_id", profile.id)
    .maybeSingle();
  return data?.status === "pending" ? data : null;
}

export default async function MockPayment({ params }: PageProps<"/checkout/mock/[orderId]">) {
  const { orderId } = await params;
  const order = await loadOrder(orderId);
  if (!order) notFound();
  const t = await getT();
  const money = await getMoney();

  async function pay() {
    "use server";
    const current = await loadOrder(orderId);
    if (!current) notFound();
    await fulfillOrder({
      orderId,
      sessionId: `mock_${orderId}`,
      amountCents: current.total_cents,
      currency: current.currency ?? store.currency,
      paymentRef: null,
      shipping: {
        name: "Demo Customer",
        phone: "+1 555 0100",
        address: { line1: "1 Demo Street", line2: "", city: "Demo City", state: "", postal_code: "00000", country: "US" },
      },
    });
    redirect(`/checkout/success?order=${orderId}`);
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-4 sm:p-8">
      <h1 className="text-2xl font-bold">{t.mockTitle}</h1>
      <p>{t.mockNote}</p>
      <p className="text-xl font-bold">{money(order.total_cents)}</p>
      <form action={pay} className="flex gap-3">
        <button type="submit" className="btn-primary">
          {t.payNow}
        </button>
        <Link href="/cart" className="btn-outline">
          {t.cancel}
        </Link>
      </form>
    </main>
  );
}
