"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState, type CSSProperties } from "react";
import { GlobeLoader } from "@/components/globe/globe-loader";
import { JicaSidebar, type PanelTab } from "@/components/jica-sidebar";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { SourceNote } from "@/components/panels/source-note";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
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
  return (
    <SidebarProvider
      defaultOpen
      className="h-dvh overflow-hidden"
      style={{ "--sidebar-width": "21.25rem" } as CSSProperties}
    >
      <JicaDashboardShell data={data} error={error} unmapped={unmapped} />
    </SidebarProvider>
  );
}

function JicaDashboardShell({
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
  const { isMobile, setOpenMobile } = useSidebar();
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
    if (isMobile) {
      setOpenMobile(true);
    }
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
    <>
      <SidebarInset className="h-dvh overflow-hidden bg-background text-foreground">
        <header className="shrink-0 px-4 py-4 lg:px-6 border-b">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] tracking-[0.22em] text-primary uppercase">
              {t("kicker")}
            </p>
            <div className="flex items-center gap-2">
              <LocaleSwitcher />
              <SidebarTrigger aria-label={tPanel("toggleSidebar")} />
            </div>
          </div>
          <div className="mt-1 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl lg:text-5xl xl:text-6xl text-foreground">
                {t("titleUp")}
                <br />
                {t("titleDown")}
              </h1>
              <p className="mt-2 lg:mt-3 text-sm text-muted-foreground">
                {t("subtitle", { asOf: formatAsOf(data.asOf, locale) })}
              </p>
            </div>
          </div>
          {unmapped.length > 0 ? (
            <p className="mt-3 text-sm text-destructive">
              {t("unmapped", {
                countries: unmapped.join(locale === "zh-TW" ? "、" : ", "),
              })}
            </p>
          ) : null}
        </header>

        <section className="relative min-h-0 flex-1 overflow-hidden">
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
          <SourceNote
            asOf={data.asOf}
            sourceUrl={data.sourceUrl}
            usedFallback={data.usedFallback}
            error={error}
          />
        </section>
      </SidebarInset>
      <JicaSidebar
        totals={data.totals}
        panelTab={panelTab}
        onPanelTabChange={handlePanelTabChange}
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
        metric={metric}
        onMetricChange={setMetric}
        countries={filtered}
        selectedIso3={selectedIso3}
        selectedCountry={selectedCountry}
        hoverCountry={hoverCountry}
        onSelectCountry={selectCountry}
      />
    </>
  );
}
