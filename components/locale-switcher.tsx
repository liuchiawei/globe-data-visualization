"use client";

import { useLocale, useTranslations } from "next-intl";
import type { MouseEvent } from "react";
import { useLocaleSwitch } from "@/components/locale-provider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { HTML_LANG, routing, type AppLocale } from "@/i18n/routing";

const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "EN",
  "zh-TW": "繁中",
  ja: "日本語",
};

export function LocaleSwitcher() {
  const locale = useLocale();
  const { setLocale } = useLocaleSwitch();
  const t = useTranslations("LocaleSwitcher");

  function onLocaleClick(event: MouseEvent<HTMLAnchorElement>, next: AppLocale) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    setLocale(next);
  }

  return (
    <ToggleGroup
      aria-label={t("label")}
      value={[locale]}
      spacing={0}
      variant="outline"
      size="sm"
      className="border border-border"
    >
      {routing.locales.map((item) => (
        <ToggleGroupItem
          key={item}
          value={item}
          nativeButton={false}
          aria-label={LOCALE_LABELS[item]}
          className="normal-case tracking-normal text-foreground hover:bg-muted data-pressed:bg-accent data-pressed:text-accent-foreground"
          render={
            <a
              href={`/${item}`}
              hrefLang={HTML_LANG[item]}
              onClick={(event) => onLocaleClick(event, item)}
            />
          }
        >
          {LOCALE_LABELS[item]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
