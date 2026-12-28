"use client";

import { Button } from "@/components/ui/button";
import { METRIC_LABELS, REGIONS, type MetricId } from "@/lib/jica/types";

const METRICS: MetricId[] = ["cumulative", "active", "cumulativeFemale"];

export function ControlPanel({
  metric,
  region,
  query,
  onMetricChange,
  onRegionChange,
  onQueryChange,
  onResetView,
}: {
  metric: MetricId;
  region: string;
  query: string;
  onMetricChange: (metric: MetricId) => void;
  onRegionChange: (region: string) => void;
  onQueryChange: (query: string) => void;
  onResetView: () => void;
}) {
  return (
    <div className="space-y-3 border border-white/10 bg-white/4 p-3">
      <div>
        <p className="mb-2 text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">指標</p>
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
              {METRIC_LABELS[item]}
            </Button>
          ))}
        </div>
      </div>
      <label className="block space-y-1 text-sm">
        <span className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">地區</span>
        <select
          className="h-9 w-full border border-white/15 bg-[#0b1720] px-2 text-sm text-teal-50"
          value={region}
          onChange={(event) => onRegionChange(event.target.value)}
        >
          <option value="all">全部地區</option>
          {REGIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1 text-sm">
        <span className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">搜尋國名</span>
        <input
          className="h-9 w-full border border-white/15 bg-[#0b1720] px-2 text-sm text-teal-50 outline-none placeholder:text-slate-500"
          value={query}
          placeholder="中文或日文，例如 肯亞 / ケニア"
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>
      <Button type="button" variant="outline" className="w-full normal-case tracking-normal" onClick={onResetView}>
        重設視角
      </Button>
    </div>
  );
}
