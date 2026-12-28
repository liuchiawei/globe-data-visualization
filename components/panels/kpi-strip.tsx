import { formatNumber } from "@/lib/jica/format";
import type { JicaTotals } from "@/lib/jica/types";

const ITEMS: Array<{ key: keyof JicaTotals; label: string }> = [
  { key: "cumulative", label: "累計隊員" },
  { key: "active", label: "派遣中" },
  { key: "countriesEver", label: "累計派遣國" },
  { key: "countriesActive", label: "派遣中國家" },
];

export function KpiStrip({ totals }: { totals: JicaTotals }) {
  return (
    <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {ITEMS.map((item) => (
        <div key={item.key} className="border border-white/10 bg-white/4 px-3 py-2">
          <dt className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">{item.label}</dt>
          <dd className="mt-1 font-mono text-2xl text-teal-50">{formatNumber(totals[item.key] ?? 0)}</dd>
        </div>
      ))}
    </dl>
  );
}
