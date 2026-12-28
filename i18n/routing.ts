import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "zh-TW", "ja"],
  defaultLocale: "zh-TW",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];

export const HTML_LANG: Record<AppLocale, string> = {
  en: "en",
  "zh-TW": "zh-Hant",
  ja: "ja",
};

export function isAppLocale(value: string | undefined): value is AppLocale {
  return routing.locales.includes(value as AppLocale);
}
