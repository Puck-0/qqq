import { getT } from "@/i18n/server";
import { getSettings } from "@/lib/settings";
import type { Product } from "@/lib/types";

export async function ProductFields({ product }: { product?: Product }) {
  const { a } = await getT();
  const { currency } = await getSettings();
  return (
    <>
      <label>
        {a.fName}
        <input name="name" required maxLength={120} defaultValue={product?.name} className="field" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          {a.fPrice(currency)}
          <input
            name="price"
            required
            inputMode="decimal"
            defaultValue={product ? (product.price_cents / 100).toFixed(2) : ""}
            className="field"
          />
        </label>
        <label>
          {a.fDiscount}
          <input
            name="discount"
            type="number"
            min={0}
            max={90}
            defaultValue={product?.discount_percent ?? 0}
            className="field"
          />
        </label>
      </div>
      <label>
        {a.fDescEn}
        <textarea name="description_en" required rows={3} defaultValue={product?.description_en} className="field" />
      </label>
      <label>
        {a.fDescFr}
        <textarea name="description_fr" rows={3} defaultValue={product?.description_fr ?? ""} className="field" />
      </label>
      <label>
        {a.fDescAr}
        <textarea name="description_ar" rows={3} dir="auto" defaultValue={product?.description_ar ?? ""} className="field" />
      </label>
      <label className="flex items-center gap-2">
        <input name="is_published" type="checkbox" defaultChecked={product?.is_published} />
        {a.fPublished}
      </label>
    </>
  );
}
