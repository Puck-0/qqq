import Link from "next/link";
import { store } from "@/config/store";
import { getT } from "@/i18n/server";
import { getProfile } from "@/lib/auth";
import { getMoney, getSettings } from "@/lib/settings";
import { CartLink } from "./cart/cart-link";
import { GoogleSignIn } from "./google-sign-in";
import { LanguageSwitcher } from "./language-switcher";

const link = "rounded px-2 py-2 hover:bg-background";

export async function Header() {
  const profile = await getProfile();
  const t = await getT();
  const settings = await getSettings();
  const money = await getMoney();

  return (
    <>
      {settings.freeShippingFromCents > 0 && (
        <p className="bg-accent px-4 py-2 text-center text-xs font-semibold text-accent-ink">
          {t.announce(money(settings.freeShippingFromCents))}
        </p>
      )}
      <header className="on-frame sticky top-0 z-40 bg-frame text-frame-fg">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Link href="/" className="whitespace-nowrap font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
            {settings.name}
            <span className="text-accent">.</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-medium uppercase tracking-wide md:flex">
            <Link href="/products" className="hover:text-accent">
              {t.shop}
            </Link>
            <Link href="/products?sale=1" className="hover:text-accent">
              {t.saleNav}
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <CartLink />
            {profile ? (
              <Link
                href="/account"
                aria-label={profile.full_name ?? profile.email ?? "Account"}
                className="grid size-11 place-items-center rounded-full border border-frame-muted/60 text-sm font-bold uppercase hover:border-accent hover:text-accent"
              >
                {(profile.full_name ?? profile.email ?? "?").trim().charAt(0)}
              </Link>
            ) : (
              <GoogleSignIn compact className="inline-flex min-h-11 items-center justify-center rounded-card border border-frame-fg px-3 text-sm font-bold uppercase tracking-wide hover:bg-accent hover:text-accent-ink sm:px-4" />
            )}

            <details className="group relative">
              <summary
                aria-label={t.menu}
                className="grid size-11 cursor-pointer list-none place-items-center rounded-card hover:text-accent [&::-webkit-details-marker]:hidden"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </summary>
              <div className="absolute end-0 top-full mt-2 flex w-64 flex-col gap-1 rounded-card border border-line bg-surface p-3 text-foreground shadow-lg">
                <Link href="/products" className={link}>
                  {t.products}
                </Link>
                <Link href="/products?sale=1" className={link}>
                  {t.onSale}
                </Link>
                {profile && (
                  <Link href="/account" className={link}>
                    {t.myOrders}
                  </Link>
                )}
                {profile?.role === "admin" && (
                  <Link href="/admin" className={link}>
                    {t.admin}
                  </Link>
                )}
                {profile?.role !== "admin" && store.demoMode && (
                  <Link href="/admin" className={link}>
                    {t.adminDemo}
                  </Link>
                )}
                <div className="my-1 border-t border-line" />
                <LanguageSwitcher />
                {profile && (
                  <form action="/auth/signout" method="post" className="mt-1">
                    <button type="submit" className="btn-outline w-full">
                      {t.signOut}
                    </button>
                  </form>
                )}
              </div>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}
