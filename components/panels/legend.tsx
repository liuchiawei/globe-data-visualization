"use client";

import { useTranslations } from "next-intl";
import { CHOROPLETH_GRADIENT } from "@/lib/jica/theme";

export function Legend() {
  const t = useTranslations("Legend");

  return (
    <div className="border border-border bg-card p-3 rounded-sm">
      <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
        {t("title")}
      </p>
      <div className="mt-2 h-2 w-full" style={{ background: CHOROPLETH_GRADIENT }} />
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
        <span>{t("less")}</span>
        <span>{t("more")}</span>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">{t("note")}</p>
    </div>
  );
}
