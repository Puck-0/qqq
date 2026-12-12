"use client";

import { createContext, useContext } from "react";

const DemoContext = createContext(false);

export function DemoProvider({ demo, children }: { demo: boolean; children: React.ReactNode }) {
  return <DemoContext value={demo}>{children}</DemoContext>;
}

export const useIsDemo = () => useContext(DemoContext);
