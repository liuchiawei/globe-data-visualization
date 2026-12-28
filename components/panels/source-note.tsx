"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatAsOf } from "@/lib/jica/format";

export function SourceNote({
  asOf,
  sourceUrl,
  usedFallback,
  error,
}: {
  asOf: string;
  sourceUrl: string;
  usedFallback: boolean;
  error: string | null;
}) {
  const locale = useLocale();
  const t = useTranslations("Source");
  const formattedAsOf = formatAsOf(asOf, locale);

  return (
    <div className="fixed bottom-4 inset-x-4 space-y-1 text-[12px] leading-5 text-muted-foreground z-10">
      <p>{t("citation", { asOf: formattedAsOf })}</p>
      <p>
        <a className="text-primary underline underline-offset-2" href={sourceUrl} target="_blank" rel="noreferrer">
          {t("officialPage")}
        </a>
      </p>
      {usedFallback ? (
        <p className="text-destructive">{t("fallback", { asOf: formattedAsOf })}</p>
      ) : null}
      {error && usedFallback ? <p className="text-muted-foreground">{t("reason", { error })}</p> : null}
    </div>
  );
}
