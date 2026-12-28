"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/lib/jica/format";
import { countryLabel, metricValue, topCountries } from "@/lib/jica/metrics";
import type { JicaCountry, MetricId } from "@/lib/jica/types";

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
  const ranking = topCountries(countries, metric, 10);

  return (
    <div className="border border-white/10 bg-white/4 p-3">
      <p className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">
        {t("title", { metric: tMetrics(metric) })}
      </p>
      {ranking.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">{t("empty")}</p>
      ) : (
        <ol className="mt-2 space-y-1">
          {ranking.map((country, index) => (
            <li key={country.iso3}>
              <button
                type="button"
                className={`flex w-full items-center justify-between px-2 py-1.5 text-left text-sm ${
                  selectedIso3 === country.iso3 ? "bg-teal-400/15 text-teal-50" : "hover:bg-white/6"
                }`}
                onClick={() => onSelectCountry(country)}
              >
                <span>
                  <span className="mr-2 font-mono text-xs text-slate-400">{index + 1}</span>
                  {countryLabel(country, locale)}
                </span>
                <span className="font-mono text-teal-100">
                  {formatNumber(metricValue(country, metric), locale)}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
