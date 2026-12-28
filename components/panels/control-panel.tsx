"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { REGIONS, type MetricId } from "@/lib/jica/types";

const METRICS: MetricId[] = ["cumulative", "active", "cumulativeFemale"];

export function ControlPanel({
  metric,
  region,
  query,
  regionJa,
  onMetricChange,
  onRegionChange,
  onQueryChange,
  onResetView,
}: {
  metric: MetricId;
  region: string;
  query: string;
  regionJa: Record<string, string>;
  onMetricChange: (metric: MetricId) => void;
  onRegionChange: (region: string) => void;
  onQueryChange: (query: string) => void;
  onResetView: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations("Controls");
  const tMetrics = useTranslations("Metrics");
  const tRegions = useTranslations("Regions");

  return (
    <div className="space-y-3 border border-border bg-card p-3">
      <div>
        <p className="mb-2 text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{t("metric")}</p>
        <div className="flex flex-wrap gap-2">
          {METRICS.map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={metric === item ? "default" : "outline"}
              className="normal-case tracking-normal"
              onClick={() => onMetricChange(item)}
            >
              {tMetrics(item)}
            </Button>
          ))}
        </div>
      </div>
      <label className="block space-y-1 text-sm">
        <span className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{t("region")}</span>
        <select
          className="h-9 w-full border border-input bg-card px-2 text-sm text-foreground"
          value={region}
          onChange={(event) => onRegionChange(event.target.value)}
        >
          <option value="all">{t("allRegions")}</option>
          {REGIONS.map((item) => (
            <option key={item} value={item}>
              {locale === "ja"
                ? (regionJa[item] ?? tRegions(item))
                : locale === "zh-TW"
                  ? item
                  : tRegions(item)}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1 text-sm">
        <span className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{t("search")}</span>
        <input
          className="h-9 w-full border border-input bg-card px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          value={query}
          placeholder={t("searchPlaceholder")}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>
      <Button type="button" variant="outline" className="w-full normal-case tracking-normal" onClick={onResetView}>
        {t("resetView")}
      </Button>
    </div>
  );
}
