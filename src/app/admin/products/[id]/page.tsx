import Image from "next/image";
import { getT } from "@/i18n/server";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { ImageUpload } from "@/components/admin/image-upload";
import { ProductFields } from "@/components/admin/product-fields";
import { SizeStock } from "@/components/admin/size-stock";
import { requireAdminPage } from "@/lib/admin-access";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import type { Product, ProductColor } from "@/lib/types";
import { addColor, addImages, deleteColor, deleteProduct, removeImage, saveStock, updateProduct } from "../actions";

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdminPage();
  const { a } = await getT();
  const settings = await getSettings();

  const { id } = await params;
  const db = await createClient();
  const { data } = await db
    .from("products")
    .select("*, product_colors(id, name, hex, images, variants(id, size, stock))")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const product = data as Product & { product_colors: ProductColor[] };
  const colors = [...product.product_colors].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="flex flex-col gap-8">
      <section>
        <h1 className="mb-4 text-2xl font-bold">{product.name}</h1>
        <ActionForm action={updateProduct.bind(null, product.id)} submit={a.save} className="flex flex-col gap-4">
          <ProductFields product={product} />
        </ActionForm>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">{a.colorsSection}</h2>

        {colors.map((color) => {
          const stock = Object.fromEntries(color.variants.map((v) => [v.size, v.stock]));
          const sizes = [...new Set([...settings.sizes, ...Object.keys(stock)])];
          return (
            <article key={color.id} aria-label={color.name} className="flex flex-col gap-3 rounded border p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-bold">
                  <span className="inline-block size-5 rounded-full border" style={{ background: color.hex }} />
                  {color.name}
                </h3>
                <DeleteButton action={deleteColor.bind(null, color.id)} confirmText={a.deleteColorConfirm(color.name)}>
                  {a.deleteColor}
                </DeleteButton>
              </div>

              <ul className="flex flex-wrap gap-3">
                {color.images.map((url) => (
                  <li key={url} className="flex flex-col items-center gap-1">
                    <span className="relative block size-24 overflow-hidden rounded border">
                      <Image src={url} alt={`${product.name} ${color.name}`} fill sizes="96px" className="object-cover" />
                    </span>
                    <DeleteButton action={removeImage.bind(null, color.id, url)} confirmText={a.removeImageConfirm}>
                      {a.remove}
                    </DeleteButton>
                  </li>
                ))}
              </ul>
              <ImageUpload
                folder={`${product.id}/${color.id}`}
                save={addImages.bind(null, color.id)}
                label={a.addImages}
                multiple
              />

              <ActionForm action={saveStock.bind(null, color.id)} submit={a.saveStock} className="flex flex-col gap-3">
                <SizeStock sizes={sizes} stock={stock} />
              </ActionForm>
            </article>
          );
        })}

        <ActionForm
          action={addColor.bind(null, product.id)}
          submit={a.addColor}
          resetOnSuccess
          className="flex flex-col gap-3 rounded border border-dashed p-4"
        >
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <label>
              {a.newColorName}
              <input name="name" required maxLength={40} className="field" />
            </label>
            <label>
              {a.colorLabel}
              <input name="hex" type="color" defaultValue="#111111" className="field h-10 w-16 p-1" />
            </label>
          </div>
        </ActionForm>
      </section>

      <section className="border-t pt-4">
        <DeleteButton
          action={deleteProduct.bind(null, product.id)}
          confirmText={a.deleteProductConfirm(product.name)}
        >
          {a.deleteProduct}
        </DeleteButton>
      </section>
    </main>
  );
}
