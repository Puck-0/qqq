import { store, type Locale } from "@/config/store";
import { ar } from "./ar";
import { en, type Dict } from "./en";
import { fr } from "./fr";

export const dictionaries: Record<Locale, Dict> = { en, fr, ar };
export const LOCALE_COOKIE = "locale";

export const isLocale = (v: unknown): v is Locale => store.locales.some((l) => l === v);

/** Translated content from the database; falls back to English when a language is empty. */
export function pick(locale: Locale, text: { en: string; fr?: string | null; ar?: string | null }) {
  return (locale === "fr" ? text.fr : locale === "ar" ? text.ar : text.en)?.trim() || text.en;
}
