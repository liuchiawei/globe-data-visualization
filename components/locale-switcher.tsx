"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { MouseEvent } from "react";
import { useLocaleSwitch } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HTML_LANG, isAppLocale, routing, type AppLocale } from "@/i18n/routing";

const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "EN",
  "zh-TW": "繁中",
  ja: "日本語",
};

function isModifiedClick(event: {
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  button?: number;
}) {
  return Boolean(
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0,
  );
}

export function LocaleSwitcher() {
  const locale = useLocale();
  const { setLocale } = useLocaleSwitch();
  const t = useTranslations("LocaleSwitcher");

  function onLocaleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (isModifiedClick(event)) {
      return;
    }
    event.preventDefault();
  }

  function onLocaleChange(value: unknown, eventDetails: { event: Event; cancel: () => void }) {
    if (eventDetails.event instanceof MouseEvent && isModifiedClick(eventDetails.event)) {
      eventDetails.cancel();
      return;
    }
    if (typeof value === "string" && isAppLocale(value)) {
      setLocale(value);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={t("label")} />}
      >
        <Languages />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-36">
        <DropdownMenuRadioGroup value={locale} onValueChange={onLocaleChange}>
          {routing.locales.map((item) => (
            <DropdownMenuRadioItem
              key={item}
              value={item}
              closeOnClick
              className="normal-case tracking-normal"
              render={
                <a
                  href={`/${item}`}
                  hrefLang={HTML_LANG[item]}
                  onClick={onLocaleClick}
                />
              }
            >
              {LOCALE_LABELS[item]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
