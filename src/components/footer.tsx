import Link from "next/link";
import { store } from "@/config/store";
import { getT } from "@/i18n/server";
import { getSettings } from "@/lib/settings";

export async function Footer() {
  const t = await getT();
  const settings = await getSettings();
  const col = "flex flex-col gap-2";
  const a = "text-frame-muted hover:text-accent";
  return (
    <footer className="on-frame mt-auto bg-frame text-frame-fg">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-3">
        <div className="flex flex-col gap-3">
          <p className="font-display text-2xl font-bold uppercase tracking-tight">
            {settings.name}
            <span className="text-accent">.</span>
          </p>
          {store.demoMode && <p className="text-sm text-frame-muted">{t.footDemo}</p>}
        </div>
        <nav aria-label={t.footShop} className={col}>
          <h2 className="text-sm font-bold uppercase tracking-wide">{t.footShop}</h2>
          <Link href="/products" className={a}>{t.products}</Link>
          <Link href="/products?sale=1" className={a}>{t.onSale}</Link>
          <Link href="/account" className={a}>{t.myOrders}</Link>
        </nav>
        <nav aria-label={t.footHelp} className={col}>
          <h2 className="text-sm font-bold uppercase tracking-wide">{t.footHelp}</h2>
          <Link href="/shipping-returns" className={a}>{t.shippingReturns}</Link>
          <Link href="/size-guide" className={a}>{t.sizeGuide}</Link>
          <Link href="/faq" className={a}>{t.faq}</Link>
          <Link href="/contact" className={a}>{t.contact}</Link>
          <Link href="/about" className={a}>{t.about}</Link>
          <Link href="/privacy" className={a}>{t.privacy}</Link>
          <Link href="/terms" className={a}>{t.terms}</Link>
        </nav>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-frame-muted">{t.rights(settings.name, new Date().getFullYear())}</p>
    </footer>
  );
}
