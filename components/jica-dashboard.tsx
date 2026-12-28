"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { GlobeLoader } from "@/components/globe/globe-loader";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ControlPanel } from "@/components/panels/control-panel";
import { CountryDetail } from "@/components/panels/country-detail";
import { KpiStrip } from "@/components/panels/kpi-strip";
import { Legend } from "@/components/panels/legend";
import { RankingList } from "@/components/panels/ranking-list";
import { SourceNote } from "@/components/panels/source-note";
import { formatAsOf } from "@/lib/jica/format";
import { filterCountries } from "@/lib/jica/metrics";
import type { JicaCountry, JicaDataset, MetricId } from "@/lib/jica/types";
import { usePrefersReducedMotion } from "@/lib/jica/use-prefers-reduced-motion";

export function JicaDashboard({
  data,
  error,
  unmapped,
}: {
  data: JicaDataset;
  error: string | null;
  unmapped: string[];
}) {
  const locale = useLocale();
  const t = useTranslations("Dashboard");
  const reducedMotion = usePrefersReducedMotion();
  const [metric, setMetric] = useState<MetricId>("cumulative");
  const [region, setRegion] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedIso3, setSelectedIso3] = useState<string | null>(null);
  const [hoverCountry, setHoverCountry] = useState<JicaCountry | null>(null);
  const [resetToken, setResetToken] = useState(0);

  const filtered = useMemo(
    () => filterCountries(data.countries, { region, query }),
    [data.countries, region, query],
  );

  const regionJa = useMemo(() => {
    const labels: Record<string, string> = {};
    for (const country of data.countries) {
      if (!labels[country.region] && country.regionJa) {
        labels[country.region] = country.regionJa;
      }
    }
    return labels;
  }, [data.countries]);

  const selectedCountry =
    data.countries.find((country) => country.iso3 === selectedIso3) ?? null;

  function selectCountry(country: JicaCountry) {
    setSelectedIso3(country.iso3);
  }

  function clearSelection() {
    setSelectedIso3(null);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground lg:h-dvh lg:overflow-hidden">
      <header className="shrink-0 border-b border-border px-4 py-4 lg:px-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] tracking-[0.22em] text-primary uppercase">{t("kicker")}</p>
          <LocaleSwitcher />
        </div>
        <div className="mt-1 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground lg:text-3xl">{t("title")}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("subtitle", { asOf: formatAsOf(data.asOf, locale) })}
            </p>
          </div>
          <SourceNote
            asOf={data.asOf}
            sourceUrl={data.sourceUrl}
            usedFallback={data.usedFallback}
            error={error}
          />
        </div>
        <div className="mt-4">
          <KpiStrip totals={data.totals} />
        </div>
        {unmapped.length > 0 ? (
          <p className="mt-3 text-sm text-destructive">
            {t("unmapped", {
              countries: unmapped.join(locale === "zh-TW" ? "、" : ", "),
            })}
          </p>
        ) : null}
      </header>

      <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="relative h-[52vh] min-h-[320px] overflow-hidden lg:h-full lg:min-h-0">
          <GlobeLoader
            countries={filtered}
            metric={metric}
            selectedIso3={selectedIso3}
            reducedMotion={reducedMotion}
            resetToken={resetToken}
            onHoverCountry={setHoverCountry}
            onSelectCountry={selectCountry}
            onClearSelection={clearSelection}
          />
        </section>
        <aside className="space-y-3 border-t border-border p-4 lg:min-h-0 lg:overflow-y-auto lg:border-t-0 lg:border-l">
          <ControlPanel
            metric={metric}
            region={region}
            query={query}
            regionJa={regionJa}
            onMetricChange={setMetric}
            onRegionChange={setRegion}
            onQueryChange={setQuery}
            onResetView={() => {
              clearSelection();
              setResetToken((value) => value + 1);
            }}
          />
          <Legend metric={metric} />
          <RankingList
            countries={filtered}
            metric={metric}
            selectedIso3={selectedIso3}
            onSelectCountry={selectCountry}
          />
          <CountryDetail country={selectedCountry} hoverCountry={hoverCountry} />
        </aside>
      </div>
    </div>
  );
}
