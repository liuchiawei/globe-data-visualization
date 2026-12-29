"use client";

import { LayoutGrid, MapPin, ListSortDescending } from "lucide-react";
import { useTranslations } from "next-intl";
import { CountryDetail } from "@/components/panels/country-detail";
import { KpiStrip } from "@/components/panels/kpi-strip";
import { Legend } from "@/components/panels/legend";
import { MetricsPanel } from "@/components/panels/metrics-panel";
import { RankingList } from "@/components/panels/ranking-list";
import { SearchPanel } from "@/components/panels/search-panel";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { JicaCountry, JicaTotals, MetricId } from "@/lib/jica/types";

export type PanelTab = "general" | "rank" | "country";

export function JicaSidebar({
  totals,
  panelTab,
  onPanelTabChange,
  region,
  query,
  regionJa,
  onRegionChange,
  onQueryChange,
  onResetView,
  metric,
  onMetricChange,
  countries,
  selectedIso3,
  selectedCountry,
  hoverCountry,
  onSelectCountry,
}: {
  totals: JicaTotals;
  panelTab: PanelTab;
  onPanelTabChange: (value: unknown) => void;
  region: string;
  query: string;
  regionJa: Record<string, string>;
  onRegionChange: (region: string) => void;
  onQueryChange: (query: string) => void;
  onResetView: () => void;
  metric: MetricId;
  onMetricChange: (metric: MetricId) => void;
  countries: JicaCountry[];
  selectedIso3: string | null;
  selectedCountry: JicaCountry | null;
  hoverCountry: JicaCountry | null;
  onSelectCountry: (country: JicaCountry) => void;
}) {
  const tPanel = useTranslations("Panel");

  return (
    <Sidebar side="right" collapsible="offcanvas">
      <Tabs
        value={panelTab}
        onValueChange={onPanelTabChange}
        className="flex min-h-0 flex-1 flex-col gap-0"
      >
        <SidebarHeader className="border-b border-sidebar-border p-3">
          <TabsList className="w-full shrink-0 border *:focus:bg-card/90">
            <TabsTrigger
              value="general"
              className="px-2 normal-case tracking-normal"
            >
              <LayoutGrid aria-hidden />
              <span className="max-md:sr-only">{tPanel("general")}</span>
            </TabsTrigger>
            <TabsTrigger
              value="rank"
              className="px-2 normal-case tracking-normal"
            >
              <ListSortDescending aria-hidden />
              <span className="max-md:sr-only">{tPanel("rank")}</span>
            </TabsTrigger>
            <TabsTrigger
              value="country"
              className="px-2 normal-case tracking-normal"
            >
              <MapPin aria-hidden />
              <span className="max-md:sr-only">{tPanel("country")}</span>
            </TabsTrigger>
          </TabsList>
        </SidebarHeader>
        <SidebarContent className="gap-0 p-0">
          <TabsContent value="general" keepMounted className="space-y-3 p-3">
            <KpiStrip totals={totals} />
            <Legend />
            <SearchPanel
              query={query}
              onQueryChange={onQueryChange}
              onResetView={onResetView}
            />
          </TabsContent>
          <TabsContent value="rank" keepMounted className="space-y-3 p-3">
            <MetricsPanel
              metric={metric}
              region={region}
              regionJa={regionJa}
              onMetricChange={onMetricChange}
              onRegionChange={onRegionChange}
            />
            <RankingList
              countries={countries}
              metric={metric}
              selectedIso3={selectedIso3}
              onSelectCountry={onSelectCountry}
            />
          </TabsContent>
          <TabsContent value="country" keepMounted className="p-3">
            <CountryDetail
              country={selectedCountry}
              hoverCountry={hoverCountry}
            />
          </TabsContent>
        </SidebarContent>
      </Tabs>
      <SidebarRail />
    </Sidebar>
  );
}
