import type { MetricId } from "@/lib/jica/types";
import { METRIC_LABELS } from "@/lib/jica/types";

export function Legend({ metric }: { metric: MetricId }) {
  return (
    <div className="border border-white/10 bg-white/4 p-3">
      <p className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">圖例 · {METRIC_LABELS[metric]}</p>
      <div className="mt-2 h-2 w-full bg-[linear-gradient(90deg,#d0f0c0,#7bccc4,#2b8cbe,#08589e)]" />
      <div className="mt-1 flex justify-between text-[11px] text-slate-300">
        <span>較少</span>
        <span>較多</span>
      </div>
      <p className="mt-2 text-[11px] text-slate-400">無資料國家維持低調中性色。弧線由日本出發。</p>
    </div>
  );
}
