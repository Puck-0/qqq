// Storefront reads. Filters are explicit because RLS lets admins see hidden rows.
import { createClient } from "./supabase/server";
import type { CatalogProduct, StoreEvent } from "./types";

const FIELDS = "*, product_colors(id, name, hex, images, variants(id, size, stock))";

export async function getCatalog() {
  const db = await createClient();
  const { data, error } = await db
    .from("products")
    .select(FIELDS)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(500);
  return { products: (data ?? []) as CatalogProduct[], failed: Boolean(error) };
}

export async function getProduct(slug: string) {
  const db = await createClient();
  const { data } = await db.from("products").select(FIELDS).eq("slug", slug).eq("is_published", true).maybeSingle();
  return data as CatalogProduct | null;
}

export async function getLiveEvents() {
  const db = await createClient();
  const now = new Date().toISOString();
  const { data } = await db
    .from("events")
    .select("*")
    .eq("is_active", true)
    .lte("starts_at", now)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .order("starts_at", { ascending: false })
    .limit(5);
  return (data ?? []) as StoreEvent[];
}
