import Link from "next/link";
import { pick } from "@/i18n";
import { getLocale, getT } from "@/i18n/server";
import type { StoreEvent } from "@/lib/types";
import { HeroSlider } from "./hero-slider";

/** The home hero: the admin's live events as slides, or a default poster when there are none. */
export async function EventBanners({ events }: { events: StoreEvent[] }) {
  const locale = await getLocale();
  const t = await getT();
  if (!events.length) {
    return (
      <div className="flex aspect-[2/1] flex-col items-start justify-end gap-3 rounded-card bg-frame p-4 sm:gap-4 sm:p-10">
        <h1 className="max-w-[70%] font-display text-2xl font-bold uppercase leading-tight tracking-tight text-frame-fg sm:text-6xl">{t.heroTitle}</h1>
        <p className="hidden max-w-md text-frame-muted sm:block">{t.heroSub}</p>
        <Link href="/products" className="btn-primary min-h-9! px-3! text-xs! sm:min-h-11! sm:px-5! sm:text-sm!">
          {t.shopNow}
        </Link>
      </div>
    );
  }
  const slides = events.map((e) => ({
    id: e.id,
    title: pick(locale, { en: e.title_en, fr: e.title_fr, ar: e.title_ar }),
    image: e.image_url,
    href: e.link,
  }));
  return <HeroSlider slides={slides} cta={t.shopNow} />;
}
