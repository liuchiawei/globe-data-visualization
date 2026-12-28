"use client";

import { useLocale, useTranslations } from "next-intl";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { HTML_LANG, routing, type AppLocale } from "@/i18n/routing";

const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "EN",
  "zh-TW": "繁中",
  ja: "日本語",
};

export function LocaleSwitcher() {
  const locale = useLocale();
  const t = useTranslations("LocaleSwitcher");

  return (
    <ToggleGroup
      aria-label={t("label")}
      value={[locale]}
      spacing={0}
      variant="outline"
      size="sm"
      className="border border-white/15"
    >
      {routing.locales.map((item) => (
        <ToggleGroupItem
          key={item}
          value={item}
          nativeButton={false}
          aria-label={LOCALE_LABELS[item]}
          className="normal-case tracking-normal text-teal-50 hover:bg-white/8 data-pressed:bg-teal-400/20 data-pressed:text-teal-50"
          render={<a href={`/${item}`} hrefLang={HTML_LANG[item]} />}
          onClick={() => {
            window.localStorage.setItem("locale", item);
          }}
        >
          {LOCALE_LABELS[item]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
