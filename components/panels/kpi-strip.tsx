"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/lib/jica/format";
import type { JicaTotals } from "@/lib/jica/types";

const ITEMS: Array<{ key: keyof JicaTotals; labelKey: "cumulative" | "active" | "countriesEver" | "countriesActive" }> = [
  { key: "cumulative", labelKey: "cumulative" },
  { key: "active", labelKey: "active" },
  { key: "countriesEver", labelKey: "countriesEver" },
  { key: "countriesActive", labelKey: "countriesActive" },
];

export function KpiStrip({ totals }: { totals: JicaTotals }) {
  const locale = useLocale();
  const t = useTranslations("Kpi");

  return (
    <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {ITEMS.map((item) => (
        <div key={item.key} className="border border-white/10 bg-white/4 px-3 py-2">
          <dt className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">{t(item.labelKey)}</dt>
          <dd className="mt-1 font-mono text-2xl text-teal-50">
            {formatNumber(totals[item.key] ?? 0, locale)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
