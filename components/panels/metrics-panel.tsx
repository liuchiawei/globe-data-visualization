"use client";

import { useTranslations } from "next-intl";
import { PanelSectionLabel } from "@/components/panels/panel-section";
import { Button } from "@/components/ui/button";
import type { MetricId } from "@/lib/jica/types";

const METRICS: MetricId[] = ["cumulative", "active", "cumulativeFemale"];

export function MetricsPanel({
  metric,
  onMetricChange,
}: {
  metric: MetricId;
  onMetricChange: (metric: MetricId) => void;
}) {
  const t = useTranslations("Controls");
  const tMetrics = useTranslations("Metrics");

  return (
    <div className="border border-border bg-card p-3 rounded-sm">
      <p>
        <PanelSectionLabel>{t("metric")}</PanelSectionLabel>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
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
  );
}
