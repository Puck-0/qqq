"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getT } from "@/i18n/server";
import { adminDb, demoResult } from "@/lib/admin-access";
import { parseWhole, readProduct, slugify } from "@/lib/product-input";
import { removeFiles } from "@/lib/remove-files";
import { storagePath } from "@/lib/storage";
import type { FormState } from "@/components/admin/action-form";

const failed = async (): Promise<FormState> => ({ error: (await getT()).a.errors.failed });
const refresh = () => revalidatePath("/", "layout");

export async function createProduct(_: FormState, form: FormData): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const input = readProduct(form);
  if (input.error !== undefined) return { error: (await getT()).a.errors[input.error] };

  const slug = slugify(input.data.name) || `product-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error } = await db.from("products").insert({ ...input.data, slug }).select("id").single();
  if (error) return error.code === "23505" ? { error: (await getT()).a.errors.nameExists } : failed();

  refresh();
  redirect(`/admin/products/${data.id}`);
}

export async function updateProduct(id: string, _: FormState, form: FormData): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const input = readProduct(form);
  if (input.error !== undefined) return { error: (await getT()).a.errors[input.error] };

  const { data, error } = await db.from("products").update(input.data).eq("id", id).select("id");
  if (error || !data.length) return failed();
  refresh();
  return { ok: (await getT()).a.msgSaved };
}

export async function deleteProduct(id: string): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const { data: colors } = await db.from("product_colors").select("images").eq("product_id", id);
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) return failed();

  await removeFiles(db, (colors ?? []).flatMap((c) => c.images as string[]));
  refresh();
  redirect("/admin/products");
}

export async function addColor(productId: string, _: FormState, form: FormData): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const name = String(form.get("name") ?? "").trim();
  const hex = String(form.get("hex") ?? "");
  const { a } = await getT();
  if (!name || name.length > 40) return { error: a.errors.colorName };
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return { error: a.errors.colorPick };

  const { error } = await db.from("product_colors").insert({ product_id: productId, name, hex });
  if (error) return error.code === "23505" ? { error: a.errors.colorExists } : failed();
  refresh();
  return { ok: a.msgColorAdded };
}

export async function deleteColor(colorId: string): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const { data, error } = await db.from("product_colors").delete().eq("id", colorId).select("images");
  if (error) return failed();

  await removeFiles(db, (data ?? []).flatMap((c) => c.images as string[]));
  refresh();
  return {};
}

export async function addImages(colorId: string, urls: string[]): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  if (urls.some((url) => storagePath(url) === null)) return failed();

  const { data: color } = await db.from("product_colors").select("images").eq("id", colorId).single();
  if (!color) return failed();
  const { error } = await db
    .from("product_colors")
    .update({ images: [...(color.images as string[]), ...urls] })
    .eq("id", colorId);
  if (error) return failed();
  refresh();
  return { ok: (await getT()).a.msgUploaded };
}

export async function removeImage(colorId: string, url: string): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const { data: color } = await db.from("product_colors").select("images").eq("id", colorId).single();
  if (!color) return failed();

  const { error } = await db
    .from("product_colors")
    .update({ images: (color.images as string[]).filter((u) => u !== url) })
    .eq("id", colorId);
  if (error) return failed();
  await removeFiles(db, [url]);
  refresh();
  return {};
}

/** An empty field means the size is not offered; 0 means sold out. */
export async function saveStock(colorId: string, _: FormState, form: FormData): Promise<FormState> {
  const db = await adminDb();
  if (!db) return demoResult();
  const { a } = await getT();
  const keep: { color_id: string; size: string; stock: number }[] = [];
  const drop: string[] = [];

  for (const [key, value] of form.entries()) {
    if (!key.startsWith("size:")) continue;
    const size = key.slice(5);
    if (String(value).trim() === "") {
      drop.push(size);
      continue;
    }
    const stock = parseWhole(String(value), 0, 100000);
    if (stock === null) return { error: a.stockWhole(size) };
    keep.push({ color_id: colorId, size, stock });
  }

  if (keep.length) {
    const { error } = await db.from("variants").upsert(keep, { onConflict: "color_id,size" });
    if (error) return failed();
  }
  if (drop.length) {
    const { error } = await db.from("variants").delete().eq("color_id", colorId).in("size", drop);
    if (error) return failed();
  }
  refresh();
  return { ok: a.msgStockSaved };
}
