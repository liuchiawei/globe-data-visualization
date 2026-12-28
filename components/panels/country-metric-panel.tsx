"use client";
// 國家詳情
import { useLocale, useTranslations } from "next-intl";
import { ProgramBreakdown } from "@/components/panels/program-breakdown";
import { formatNumber } from "@/lib/jica/format";
import { countryMetric, type DispatchMetric } from "@/lib/jica/metrics";
import type { JicaCountry } from "@/lib/jica/types";

export function CountryMetricPanel({
  country,
  metric,
}: {
  country: JicaCountry;
  metric: DispatchMetric;
}) {
  const locale = useLocale();
  const t = useTranslations("Country");
  const { value, female } = countryMetric(country, metric);

  return (
    <div>
      <dl className="text-sm">
        <dt className="text-muted-foreground">{t(metric)}</dt>
        <dd className="font-mono text-foreground">
          {formatNumber(value, locale)}
          <span className="ml-1 text-xs text-muted-foreground">
            {t("female", { count: formatNumber(female, locale) })}
          </span>
        </dd>
      </dl>
      <ProgramBreakdown country={country} metric={metric} />
    </div>
  );
}
