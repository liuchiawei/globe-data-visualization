"use client";

import { NextIntlClientProvider } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { HTML_LANG, isAppLocale, type AppLocale } from "@/i18n/routing";

type MessageCatalog = Record<string, unknown>;

type LocaleSwitchValue = {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
};

const LocaleSwitchContext = createContext<LocaleSwitchValue | null>(null);

function localeFromPath(pathname: string): AppLocale | null {
  const segment = pathname.replace(/\/+$/, "").split("/").filter(Boolean)[0];
  return isAppLocale(segment) ? segment : null;
}

function applyDocumentLocale(locale: AppLocale, title: string) {
  document.documentElement.lang = HTML_LANG[locale];
  document.title = title;
  window.localStorage.setItem("locale", locale);
}

export function LocaleProvider({
  initialLocale,
  catalogs,
  children,
}: {
  initialLocale: AppLocale;
  catalogs: Record<AppLocale, MessageCatalog>;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState(initialLocale);

  const commitLocale = useCallback(
    (next: AppLocale, mode: "push" | "none") => {
      setLocaleState(next);
      const title = catalogs[next].Meta;
      const metaTitle =
        title && typeof title === "object" && "title" in title && typeof title.title === "string"
          ? title.title
          : document.title;
      applyDocumentLocale(next, metaTitle);
      if (mode === "push" && window.location.pathname !== `/${next}`) {
        window.history.pushState({ locale: next }, "", `/${next}`);
      }
    },
    [catalogs],
  );

  const setLocale = useCallback(
    (next: AppLocale) => {
      if (next === locale) return;
      commitLocale(next, "push");
    },
    [commitLocale, locale],
  );

  useEffect(() => {
    const onPopState = () => {
      const next = localeFromPath(window.location.pathname);
      if (next) commitLocale(next, "none");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [commitLocale]);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);

  return (
    <LocaleSwitchContext.Provider value={value}>
      <NextIntlClientProvider locale={locale} messages={catalogs[locale]} timeZone="UTC">
        {children}
      </NextIntlClientProvider>
    </LocaleSwitchContext.Provider>
  );
}

export function useLocaleSwitch() {
  const context = useContext(LocaleSwitchContext);
  if (!context) {
    throw new Error("useLocaleSwitch must be used within LocaleProvider");
  }
  return context;
}
