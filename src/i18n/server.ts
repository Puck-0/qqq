import { cookies } from "next/headers";
import { cache } from "react";
import { store, type Locale } from "@/config/store";
import { getProfile } from "@/lib/auth";
import { dictionaries, isLocale, LOCALE_COOKIE } from ".";

/** Visitor's choice (cookie), else the language saved on their account, else the default. */
export const getLocale = cache(async (): Promise<Locale> => {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  const profileLocale = (await getProfile())?.locale;
  return isLocale(profileLocale) ? profileLocale : store.defaultLocale;
});

export async function getT() {
  return dictionaries[await getLocale()];
}
