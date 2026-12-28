"use client";

import { useTranslations } from "next-intl";
import { CHOROPLETH_GRADIENT } from "@/lib/jica/theme";
import type { MetricId } from "@/lib/jica/types";

export function Legend({ metric }: { metric: MetricId }) {
  const t = useTranslations("Legend");
  const tMetrics = useTranslations("Metrics");

  return (
    <div className="border border-border bg-card p-3">
      <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
        {t("title", { metric: tMetrics(metric) })}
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
