"use client";

import { useLocale, useTranslations } from "next-intl";
import { PanelSectionLabel } from "@/components/panels/panel-section";
import { Button } from "@/components/ui/button";
import { regionOptionLabel } from "@/lib/jica/metrics";
import { REGIONS, type MetricId } from "@/lib/jica/types";

const METRICS: MetricId[] = ["cumulative", "active", "cumulativeFemale", "activeFemale"];

export function MetricsPanel({
  metric,
  region,
  regionJa,
  onMetricChange,
  onRegionChange,
}: {
  metric: MetricId;
  region: string;
  regionJa: Record<string, string>;
  onMetricChange: (metric: MetricId) => void;
  onRegionChange: (region: string) => void;
}) {
  const locale = useLocale();
  const t = useTranslations("Controls");
  const tMetrics = useTranslations("Metrics");
  const tRegions = useTranslations("Regions");

  return (
    <div className="border border-border bg-card p-3 rounded-sm">
      <p>
        <PanelSectionLabel>{t("metric")}</PanelSectionLabel>
      </p>
      <div className="mt-2 grid grid-cols-2 gap-1">
        {METRICS.map((item) => (
          <Button
            key={item}
            type="button"
            size="lg"
            variant={metric === item ? "default" : "outline"}
            className="normal-case tracking-normal"
            onClick={() => onMetricChange(item)}
          >
            {tMetrics(item)}
          </Button>
        ))}
      </div>
      <p className="mt-3">
        <PanelSectionLabel>{t("region")}</PanelSectionLabel>
      </p>
      <label className="mt-2 block space-y-1 text-sm">
        <span className="sr-only">{t("region")}</span>
        <select
          className="h-9 w-full border border-input bg-card px-2 text-sm text-foreground"
          value={region}
          onChange={(event) => onRegionChange(event.target.value)}
        >
          <option value="all">{t("allRegions")}</option>
          {REGIONS.map((item) => (
            <option key={item} value={item}>
              {regionOptionLabel(item, locale, regionJa[item], (regionName) =>
                tRegions(regionName as "大洋洲"),
              )}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
