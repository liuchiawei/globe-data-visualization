"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/lib/jica/format";
import { programMetric, type DispatchMetric } from "@/lib/jica/metrics";
import { PROGRAMS, type JicaCountry } from "@/lib/jica/types";

export function ProgramBreakdown({
  country,
  metric,
}: {
  country: JicaCountry;
  metric: DispatchMetric;
}) {
  const locale = useLocale();
  const t = useTranslations("Country");
  const tPrograms = useTranslations("Programs");
  const tShort = useTranslations("ProgramsShort");
  const rows = PROGRAMS.map((program) => ({
    program,
    ...programMetric(country.byProgram[program], metric),
  }));
  const max = Math.max(0, ...rows.map((row) => row.value));

  return (
    <div className="mt-3">
      <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{t("programChart")}</p>
      <ul className="mt-2 space-y-2">
        {rows.map((row) => {
          const width = max > 0 ? (row.value / max) * 100 : 0;
          return (
            <li key={row.program} className="grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-2">
              <span className="truncate text-xs text-muted-foreground" title={tPrograms(row.program)}>
                {tShort(row.program)}
              </span>
              <div className="h-1.5 bg-muted" aria-hidden="true">
                <div className="h-full bg-primary" style={{ width: `${width}%` }} />
              </div>
              <span className="text-right font-mono text-xs text-foreground tabular-nums">
                {formatNumber(row.value, locale)}
                <span className="ml-1 text-muted-foreground">
                  {t("female", { count: formatNumber(row.female, locale) })}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
