import type { Metadata } from "next";
import { CartProvider } from "@/components/cart/cart-provider";
import { LocaleProvider } from "@/i18n/client";
import { getLocale } from "@/i18n/server";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SettingsProvider } from "@/components/settings-provider";
import { store } from "@/config/store";
import { getProfile } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getSettings()).name, description: store.description };
}

// Layout stays left-to-right in every language, including Arabic.
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const userId = (await getProfile())?.id ?? null;
  const locale = await getLocale();
  const settings = await getSettings();

  return (
    <html lang={locale} dir="ltr">
      <body className="flex min-h-screen flex-col antialiased">
        <LocaleProvider value={locale}>
          <SettingsProvider value={settings}>
            <CartProvider key={userId ?? "guest"} userId={userId}>
              <Header />
              {children}
              <Footer />
            </CartProvider>
          </SettingsProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
