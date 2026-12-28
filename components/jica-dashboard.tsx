"use client";

import { useMemo, useState } from "react";
import { GlobeLoader } from "@/components/globe/globe-loader";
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

  const selectedCountry =
    data.countries.find((country) => country.iso3 === selectedIso3) ?? null;

  function selectCountry(country: JicaCountry) {
    setSelectedIso3(country.iso3);
  }

  function clearSelection() {
    setSelectedIso3(null);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#071018] text-slate-100 lg:h-dvh lg:overflow-hidden">
      <header className="shrink-0 border-b border-white/10 px-4 py-4 lg:px-6">
        <p className="text-[11px] tracking-[0.22em] text-teal-200/70 uppercase">JICA Volunteer Flows</p>
        <div className="mt-1 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-teal-50 lg:text-3xl">JICA 海外協力隊派遣實績</h1>
            <p className="mt-1 text-sm text-slate-300">
              基準日 {formatAsOf(data.asOf)} · 日本派往各國的人數、流向與規模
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
          <p className="mt-3 text-sm text-amber-200">對不到座標的國家：{unmapped.join("、")}</p>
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
        <aside className="space-y-3 border-t border-white/10 p-4 lg:min-h-0 lg:overflow-y-auto lg:border-t-0 lg:border-l">
          <ControlPanel
            metric={metric}
            region={region}
            query={query}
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
