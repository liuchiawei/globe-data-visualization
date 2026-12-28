"use client";

import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatNumber } from "@/lib/jica/format";
import type { JicaTotals } from "@/lib/jica/types";

const ITEMS: Array<{
  key: keyof JicaTotals;
  labelKey: "cumulative" | "active" | "countriesEver" | "countriesActive";
}> = [
  { key: "cumulative", labelKey: "cumulative" },
  { key: "active", labelKey: "active" },
  { key: "countriesEver", labelKey: "countriesEver" },
  { key: "countriesActive", labelKey: "countriesActive" },
];

export function KpiStrip({ totals }: { totals: JicaTotals }) {
  const locale = useLocale();
  const t = useTranslations("Kpi");

  return (
    <dl className="grid grid-cols-2 gap-2">
      {ITEMS.map((item) => (
        <Card key={item.key} size="sm" className="gap-1 py-3">
          <CardHeader className="px-3">
            <dt className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
              {t(item.labelKey)}
            </dt>
          </CardHeader>
          <CardContent className="px-3">
            <dd className="font-mono text-2xl text-primary">
              {formatNumber(totals[item.key] ?? 0, locale)}
            </dd>
          </CardContent>
        </Card>
      ))}
    </dl>
  );
}
