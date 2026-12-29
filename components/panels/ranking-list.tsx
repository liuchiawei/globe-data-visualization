"use client";

import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";
import { CountryFlag } from "@/components/panels/country-flag";
import { PanelSectionLabel } from "@/components/panels/panel-section";
import { formatNumber } from "@/lib/jica/format";
import { countryLabel, metricValue, topCountries } from "@/lib/jica/metrics";
import type { JicaCountry, MetricId } from "@/lib/jica/types";
import { usePrefersReducedMotion } from "@/lib/jica/use-prefers-reduced-motion";

export function RankingList({
  countries,
  metric,
  selectedIso3,
  onSelectCountry,
}: {
  countries: JicaCountry[];
  metric: MetricId;
  selectedIso3: string | null;
  onSelectCountry: (country: JicaCountry) => void;
}) {
  const locale = useLocale();
  const t = useTranslations("Ranking");
  const tMetrics = useTranslations("Metrics");
  const reducedMotion = usePrefersReducedMotion();
  const ranking = topCountries(countries, metric, 10);
  const maxValue = Math.max(1, ...ranking.map((country) => metricValue(country, metric)));
  const barMotion = !reducedMotion && "transition-[width] duration-300";

  return (
    <div className="border border-border bg-card p-3 rounded-sm">
      <p>
        <PanelSectionLabel>{t("title", { metric: tMetrics(metric) })}</PanelSectionLabel>
      </p>
      {ranking.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ol className="mt-2 space-y-2">
          {ranking.map((country, index) => {
            const value = metricValue(country, metric);
            const barWidth = `${(value / maxValue) * 100}%`;

            return (
              <li key={country.iso3}>
                <button
                  type="button"
                  className={`flex w-full flex-col p-1.5 gap-1 text-left text-sm ${
                    selectedIso3 === country.iso3 ? "bg-accent text-accent-foreground" : "hover:bg-muted"
                  }`}
                  onClick={() => onSelectCountry(country)}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="w-4 shrink-0 font-mono text-xs text-muted-foreground">{index + 1}</span>
                      <CountryFlag iso3={country.iso3} />
                      <span className="truncate">{countryLabel(country, locale)}</span>
                    </span>
                    <span className="shrink-0 font-mono text-primary tabular-nums">
                      {formatNumber(value, locale)}
                    </span>
                  </span>
                  <span className="block h-0.5 rounded-full w-full overflow-hidden bg-muted" aria-hidden>
                    <span
                      className={cn("block h-full bg-primary", barMotion)}
                      style={{ width: barWidth }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
