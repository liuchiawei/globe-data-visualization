"use client";
// 國家詳細隊種別圖表
import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatNumber } from "@/lib/jica/format";
import { programMetric, type DispatchMetric } from "@/lib/jica/metrics";
import { PROGRAMS, type JicaCountry, type ProgramId } from "@/lib/jica/types";
import { usePrefersReducedMotion } from "@/lib/jica/use-prefers-reduced-motion";

type ProgramChartRow = {
  program: ProgramId;
  label: string;
  female: number;
  male: number;
  total: number;
};

function genderSplit(value: number, femaleRaw: number) {
  const total = Math.max(0, value);
  const female = Math.min(total, Math.max(0, femaleRaw));
  return { total, female, male: total - female };
}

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
  const reducedMotion = usePrefersReducedMotion();
  const rows: ProgramChartRow[] = PROGRAMS.map((program) => {
    const slice = programMetric(country.byProgram[program], metric);
    return {
      program,
      label: tShort(program),
      ...genderSplit(slice.value, slice.female),
    };
  });
  const maxTotal = Math.max(1, ...rows.map((row) => row.total));

  return (
    <div className="mt-3">
      <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{t("programChart")}</p>
      <TooltipProvider>
        <div className="mt-2 space-y-2.5">
          {rows.map((row) => {
            const femaleWidth = `${(row.female / maxTotal) * 100}%`;
            const maleWidth = `${(row.male / maxTotal) * 100}%`;
            const barMotion = !reducedMotion && "transition-[width] duration-300";

            return (
              <div key={row.program}>
                <div className="flex items-baseline justify-between gap-3 text-xs">
                  <span className="min-w-0 truncate text-muted-foreground">{row.label}</span>
                  <span className="shrink-0 font-mono text-foreground tabular-nums">
                    {formatNumber(row.total, locale)}
                  </span>
                </div>
                <Tooltip>
                  <TooltipTrigger
                    delay={0}
                    render={<div />}
                    className="mt-1 flex h-1 rounded-full w-full overflow-hidden bg-muted"
                    aria-label={`${tPrograms(row.program)} ${formatNumber(row.total, locale)} ${t("femaleLabel")} ${formatNumber(row.female, locale)} ${t("male")} ${formatNumber(row.male, locale)}`}
                  >
                    <div
                      className={cn("h-full bg-primary", barMotion)}
                      style={{ width: femaleWidth }}
                    />
                    <div
                      className={cn("h-full", barMotion)}
                      style={{ width: maleWidth, backgroundColor: "var(--chart-1)" }}
                    />
                  </TooltipTrigger>
                  <TooltipContent
                    hideArrow
                    className="grid min-w-32 gap-1.5 bg-popover px-2.5 py-1.5 text-popover-foreground shadow-sm ring-1 ring-foreground/10"
                  >
                    <p className="font-medium">{tPrograms(row.program)}</p>
                    <div className="flex items-center justify-between gap-4 leading-none">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="h-2 w-2 shrink-0 rounded-xs bg-primary" />
                        {t("femaleLabel")}
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatNumber(row.female, locale)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 leading-none">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span
                          className="h-2 w-2 shrink-0 rounded-xs"
                          style={{ backgroundColor: "var(--chart-1)" }}
                        />
                        {t("male")}
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatNumber(row.male, locale)}
                      </span>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </div>
            );
          })}
        </div>
      </TooltipProvider>
      <div className="mt-2 flex items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 shrink-0 rounded-xs bg-primary" />
          {t("femaleLabel")}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 shrink-0 rounded-xs" style={{ backgroundColor: "var(--chart-1)" }} />
          {t("male")}
        </div>
      </div>
      <ul className="sr-only">
        {rows.map((row) => (
          <li key={row.program}>
            {tPrograms(row.program)} {formatNumber(row.total, locale)} {t("femaleLabel")}{" "}
            {formatNumber(row.female, locale)} {t("male")} {formatNumber(row.male, locale)}
          </li>
        ))}
      </ul>
    </div>
  );
}
