"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { GlobeLoader } from "@/components/globe/globe-loader";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { CountryDetail } from "@/components/panels/country-detail";
import { KpiStrip } from "@/components/panels/kpi-strip";
import { Legend } from "@/components/panels/legend";
import { MetricsPanel } from "@/components/panels/metrics-panel";
import { RankingList } from "@/components/panels/ranking-list";
import { RegionSearchPanel } from "@/components/panels/region-search-panel";
import { SourceNote } from "@/components/panels/source-note";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatAsOf } from "@/lib/jica/format";
import { filterCountries } from "@/lib/jica/metrics";
import type { JicaCountry, JicaDataset, MetricId } from "@/lib/jica/types";
import { usePrefersReducedMotion } from "@/lib/jica/use-prefers-reduced-motion";

type PanelTab = "general" | "rank" | "country";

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
  const tPanel = useTranslations("Panel");
  const reducedMotion = usePrefersReducedMotion();
  const [metric, setMetric] = useState<MetricId>("cumulative");
  const [region, setRegion] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedIso3, setSelectedIso3] = useState<string | null>(null);
  const [hoverCountry, setHoverCountry] = useState<JicaCountry | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [panelTab, setPanelTab] = useState<PanelTab>("general");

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
    setPanelTab("country");
  }

  function clearSelection() {
    setSelectedIso3(null);
  }

  function handlePanelTabChange(value: unknown) {
    if (value === "general" || value === "rank" || value === "country") {
      setPanelTab(value);
    }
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
        <section className="relative h-[52vh] min-h-80 overflow-hidden lg:h-full lg:min-h-0">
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
        <aside className="flex min-h-0 flex-col border-t border-border p-4 lg:overflow-hidden lg:border-t-0 lg:border-l">
          <Tabs
            value={panelTab}
            onValueChange={handlePanelTabChange}
            className="flex min-h-0 flex-1 flex-col gap-3"
          >
            <TabsList className="w-full shrink-0">
              <TabsTrigger value="general" className="normal-case tracking-normal">
                {tPanel("general")}
              </TabsTrigger>
              <TabsTrigger value="rank" className="normal-case tracking-normal">
                {tPanel("rank")}
              </TabsTrigger>
              <TabsTrigger value="country" className="normal-case tracking-normal">
                {tPanel("country")}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="general" keepMounted className="min-h-0 space-y-3 overflow-y-auto">
              <Legend />
              <MetricsPanel metric={metric} onMetricChange={setMetric} />
              <RegionSearchPanel
                region={region}
                query={query}
                regionJa={regionJa}
                onRegionChange={setRegion}
                onQueryChange={setQuery}
                onResetView={() => {
                  clearSelection();
                  setResetToken((value) => value + 1);
                  setPanelTab("general");
                }}
              />
            </TabsContent>
            <TabsContent value="rank" keepMounted className="min-h-0 overflow-y-auto">
              <RankingList
                countries={filtered}
                metric={metric}
                selectedIso3={selectedIso3}
                onSelectCountry={selectCountry}
              />
            </TabsContent>
            <TabsContent value="country" keepMounted className="min-h-0 overflow-y-auto">
              <CountryDetail country={selectedCountry} hoverCountry={hoverCountry} />
            </TabsContent>
          </Tabs>
        </aside>
      </div>
    </div>
  );
}
