"use client";

import { useTranslations } from "next-intl";
import type { MetricId } from "@/lib/jica/types";

export function Legend({ metric }: { metric: MetricId }) {
  const t = useTranslations("Legend");
  const tMetrics = useTranslations("Metrics");

  return (
    <div className="border border-white/10 bg-white/4 p-3">
      <p className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">
        {t("title", { metric: tMetrics(metric) })}
      </p>
      <div className="mt-2 h-2 w-full bg-[linear-gradient(90deg,#d0f0c0,#7bccc4,#2b8cbe,#08589e)]" />
      <div className="mt-1 flex justify-between text-[11px] text-slate-300">
        <span>{t("less")}</span>
        <span>{t("more")}</span>
      </div>
      <p className="mt-2 text-[11px] text-slate-400">{t("note")}</p>
    </div>
  );
}
