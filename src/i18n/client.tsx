"use client";

import { createContext, useContext } from "react";
import type { Locale } from "@/config/store";
import { dictionaries } from ".";

const LocaleContext = createContext<Locale>("en");

export const LocaleProvider = LocaleContext.Provider;
export const useLocale = () => useContext(LocaleContext);
export const useT = () => dictionaries[useContext(LocaleContext)];
