import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FavoriteButton } from "@/components/store/favorite-button";
import { Price } from "@/components/store/price";
import { ProductView } from "@/components/store/product-view";
import type { Locale } from "@/config/store";
import { pick } from "@/i18n";
import { getLocale } from "@/i18n/server";
import { isFavorite } from "@/lib/account";
import { getProfile } from "@/lib/auth";
import { getProduct } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

const describe = (p: { description_en: string; description_fr: string | null; description_ar: string | null }, locale: Locale) =>
  pick(locale, { en: p.description_en, fr: p.description_fr, ar: p.description_ar });

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: `${product.name} · ${(await getSettings()).name}`, description: describe(product, await getLocale()) } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const locale = await getLocale();
  const profile = await getProfile();
  const favorite = profile ? await isFavorite(profile.id, product.id) : false;
  const colors = [...product.product_colors].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="container-page py-8 sm:py-10">
      <ProductView
        name={product.name}
        colors={colors}
        extra={
          <FavoriteButton
            key={product.id}
            productId={product.id}
            slug={product.slug}
            userId={profile?.id ?? null}
            initial={favorite}
          />
        }
      >
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-bold uppercase leading-tight tracking-tight sm:text-4xl">{product.name}</h1>
          <Price cents={product.price_cents} discount={product.discount_percent} />
          <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{describe(product, locale)}</p>
        </div>
      </ProductView>
    </main>
  );
}
