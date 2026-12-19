"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { defaultLocale, loadMessages, supportedLocales, type Locale } from "../../messages";
import { getRouteNamespaces } from "./route-namespaces";
import { htmlLangFor } from "./locale-codes";
import { NextIntlClientProvider } from "next-intl";
import enCommon from "../../messages/en/common.json";
import enMeta from "../../messages/en/meta.json";
import enImageDashboard from "../../messages/en/tools/ImageDashboard.json";
import enPdfDashboard from "../../messages/en/tools/PdfDashboard.json";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  children,
  initialMessages,
  initialKey,
}: {
  children: React.ReactNode;
  /** Translations the server already loaded for this route (see app/layout.tsx). */
  initialMessages?: Record<string, any>;
  /** "<locale>:<pathname>" the initialMessages belong to. */
  initialKey?: string;
}) {
  const pathname = usePathname() || "/";
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const [locale, setLocaleState] = useState<Locale>(() => {
    const pathLocale = pathname.split("/")[1] as Locale;
    return isAdminPath || !supportedLocales.includes(pathLocale) ? defaultLocale : pathLocale;
  });
  const [messages, setMessages] = useState<Record<string, any>>(initialMessages ?? {
    ...enCommon,
    ...enMeta,
    Tools: {
      ImageDashboard: enImageDashboard,
      PdfDashboard: enPdfDashboard,
    },
  });
  // When the server supplied the translations, the page can render (and be
  // sent as HTML) immediately instead of waiting for a browser-side load.
  const [loadedKey, setLoadedKey] = useState<string | null>(initialMessages && initialKey ? initialKey : null);
  const messageKey = `${locale}:${pathname}`;

  // Sync locale state with URL changes
  useEffect(() => {
    if (isAdminPath) return;
    const pathLocale = pathname.split("/")[1] as Locale;
    if (supportedLocales.includes(pathLocale) && pathLocale !== locale) {
      setLocaleState(pathLocale);
      window.localStorage.setItem("techtools-locale", pathLocale);
      document.documentElement.lang = htmlLangFor(pathLocale);
    }
  }, [pathname, isAdminPath, locale]);

  useEffect(() => {
    // First visit: the server already delivered these translations.
    if (initialKey && messageKey === initialKey && loadedKey === initialKey) return;
    let active = true;
    setLoadedKey(null);
    const namespaces = getRouteNamespaces(pathname);
    loadMessages(locale, namespaces).then((loaded) => {
      if (active) {
        setMessages(loaded);
        setLoadedKey(messageKey);
      }
    });
    return () => { active = false; };
  }, [locale, pathname]);

  useEffect(() => {
    if (isAdminPath) return;
    const saved = window.localStorage.getItem("techtools-locale");
    if (!saved || !supportedLocales.includes(saved as Locale)) return;
    const savedLocale = saved as Locale;
    if (savedLocale !== locale) {
      setLocaleState(savedLocale);
      document.documentElement.lang = htmlLangFor(savedLocale);
    }
  }, [isAdminPath, locale]);

  const value = useMemo(() => ({
    locale,
    setLocale: (nextLocale: Locale) => {
      window.localStorage.setItem("techtools-locale", nextLocale);
      // Remembered for one year so "/" can send this visitor to their language.
      // Written only on an explicit switch, never on ordinary page views.
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `techtools-locale=${nextLocale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax${secure}`;
      setLocaleState(nextLocale);
      document.documentElement.lang = htmlLangFor(nextLocale);
    },
  }), [locale]);

  return (
    <LocaleContext.Provider value={value}>
      <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
        {loadedKey === messageKey ? children : null}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used inside LocaleProvider");
  return context;
}
