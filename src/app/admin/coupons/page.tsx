import { ActionForm } from "@/components/admin/action-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { getT } from "@/i18n/server";
import type { Dict } from "@/i18n/en";
import { requireAdminPage } from "@/lib/admin-access";
import { toDay } from "@/lib/marketing-input";
import { demoCoupons } from "@/lib/demo-data";
import { getMoney, getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import type { Coupon } from "@/lib/types";
import { deleteCoupon, saveCoupon } from "./actions";

function status(a: Dict["a"], c: Coupon, now: string) {
  if (!c.is_active) return a.couponOff;
  if (c.expires_at && new Date(c.expires_at).toISOString() < now) return a.couponExpired;
  if (c.max_uses !== null && c.used_count >= c.max_uses) return a.couponUsedUp;
  return a.couponActive;
}

function CouponFields({ a, currency, coupon }: { a: Dict["a"]; currency: string; coupon?: Coupon }) {
  return (
    <>
      <label>
        {a.fCode}
        <input name="code" required maxLength={30} defaultValue={coupon?.code} className="field uppercase" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          {a.fType}
          <select name="type" defaultValue={coupon?.amount_off_cents ? "amount" : "percent"} className="field">
            <option value="percent">{a.typePercent}</option>
            <option value="amount">{a.typeAmount(currency)}</option>
          </select>
        </label>
        <label>
          {a.fValue}
          <input
            name="value"
            required
            inputMode="decimal"
            defaultValue={coupon?.percent_off ?? (coupon?.amount_off_cents ? coupon.amount_off_cents / 100 : "")}
            className="field"
          />
        </label>
        <label>
          {a.fExpires}
          <input name="expires" type="date" defaultValue={toDay(coupon?.expires_at)} className="field" />
        </label>
        <label>
          {a.fMaxUses}
          <input name="max_uses" type="number" min={1} defaultValue={coupon?.max_uses ?? ""} className="field" />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <input name="is_active" type="checkbox" defaultChecked={coupon?.is_active ?? true} />
        {a.fActive}
      </label>
    </>
  );
}

export default async function CouponsPage() {
  const access = await requireAdminPage();
  const { a } = await getT();
  const money = await getMoney();
  const { currency } = await getSettings();

  // Real coupon codes stay private: demo visitors see samples.
  const { data, error } =
    access === "demo"
      ? { data: demoCoupons, error: null }
      : await (await createClient()).from("coupons").select("*").order("code");
  const coupons = (data ?? []) as Coupon[];
  const now = new Date().toISOString();

  return (
    <main className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{a.couponsTitle}</h1>
      {error && <p role="alert" className="text-red-700">{a.couponsLoadFailed}</p>}

      <ul className="flex flex-col gap-3">
        {coupons.map((c) => (
          <li key={c.id} aria-label={c.code} className="rounded border p-4">
            <details>
              <summary className="cursor-pointer">
                <strong>{c.code}</strong> · -{c.percent_off ? `${c.percent_off}%` : money(c.amount_off_cents!)} ·{" "}
                {status(a, c, now)} · {a.couponUsed(c.used_count, c.max_uses)}
              </summary>
              <div className="mt-4 flex flex-col gap-3">
                <ActionForm action={saveCoupon.bind(null, c.id)} submit={a.save} className="flex flex-col gap-3">
                  <CouponFields a={a} currency={currency} coupon={c} />
                </ActionForm>
                <div>
                  <DeleteButton action={deleteCoupon.bind(null, c.id)} confirmText={a.deleteCouponConfirm(c.code)}>
                    {a.delete}
                  </DeleteButton>
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>

      <section className="rounded border border-dashed p-4">
        <h2 className="mb-3 font-bold">{a.newCoupon}</h2>
        <ActionForm
          action={saveCoupon.bind(null, null)}
          submit={a.createCoupon}
          resetOnSuccess
          className="flex flex-col gap-3"
        >
          <CouponFields a={a} currency={currency} />
        </ActionForm>
      </section>
    </main>
  );
}
