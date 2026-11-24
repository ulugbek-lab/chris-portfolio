"use client";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import type { Locale } from "./config";
import type { Messages } from "./messages";
const Context = createContext<{ locale: Locale; messages: Messages } | null>(
  null,
);
export function LocaleProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: ReactNode;
}) {
  useEffect(() => {
    document.cookie = `portfolio_locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }, [locale]);
  return (
    <Context.Provider value={{ locale, messages }}>{children}</Context.Provider>
  );
}
export function useLocale() {
  const context = useContext(Context);
  if (!context) throw new Error("LocaleProvider is required");
  return context;
}
