"use client";

import { createContext, useContext } from "react";
import { formatCurrency } from "@/lib/money";
import { defaultSettings, type Settings } from "@/lib/settings-shared";

const SettingsContext = createContext<Settings>(defaultSettings);

export const SettingsProvider = SettingsContext.Provider;
export const useSettings = () => useContext(SettingsContext);

/** A price formatter in the store's currency, for Client Components. */
export function useMoney() {
  const settings = useContext(SettingsContext);
  return (cents: number) => formatCurrency(cents, settings);
}
