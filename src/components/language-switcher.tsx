"use client";

import { useTransition } from "react";
import { store } from "@/config/store";
import { setLocale } from "@/i18n/actions";
import { useLocale, useT } from "@/i18n/client";

const names = { en: "English", fr: "Français", ar: "العربية" } as const;

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useT();
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={t.language}
      value={locale}
      disabled={pending}
      onChange={(e) => start(() => setLocale(e.target.value))}
      className="field mt-0"
    >
      {store.locales.map((l) => (
        <option key={l} value={l}>
          {names[l]}
        </option>
      ))}
    </select>
  );
}
