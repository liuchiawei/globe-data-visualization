"use client";
// 國家詳情
import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";
import { ProgramBreakdown } from "@/components/panels/program-breakdown";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatNumber } from "@/lib/jica/format";
import { countryMetric, type DispatchMetric } from "@/lib/jica/metrics";
import type { JicaCountry } from "@/lib/jica/types";
import { usePrefersReducedMotion } from "@/lib/jica/use-prefers-reduced-motion";

function genderSplit(value: number, femaleRaw: number) {
  const total = Math.max(0, value);
  const female = Math.min(total, Math.max(0, femaleRaw));
  return { total, female, male: total - female };
}

export function CountryMetricPanel({
  country,
  metric,
}: {
  country: JicaCountry;
  metric: DispatchMetric;
}) {
  const locale = useLocale();
  const t = useTranslations("Country");
  const reducedMotion = usePrefersReducedMotion();
  const { value, female: femaleRaw } = countryMetric(country, metric);
  const { total, female, male } = genderSplit(value, femaleRaw);
  const femaleWidth = total > 0 ? `${(female / total) * 100}%` : "0%";
  const maleWidth = total > 0 ? `${(male / total) * 100}%` : "0%";
  const barMotion = !reducedMotion && "transition-[width] duration-300";
  const genderSummary = `${t(metric)} ${formatNumber(total, locale)} ${t("femaleLabel")} ${formatNumber(female, locale)} ${t("male")} ${formatNumber(male, locale)}`;

  return (
    <div>
      <dl>
        <dt className="text-muted-foreground">{t(metric)}</dt>
        <dd className="font-mono text-foreground flex flex-col items-end">
          <div className="flex gap-1">
            <span className="text-sm text-muted-foreground">{t("total")}</span>
            <span className="font-mono text-xs text-foreground">
              {formatNumber(value, locale)}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            {t("female", { count: formatNumber(female, locale) })}
          </span>
        </dd>
      </dl>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            delay={0}
            render={<div />}
            className="mt-2 flex h-2 rounded-full w-full overflow-hidden bg-muted"
            aria-label={genderSummary}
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
            <p className="font-medium">{t(metric)}</p>
            <div className="flex items-center justify-between gap-4 leading-none">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 shrink-0 rounded-xs bg-primary" />
                {t("femaleLabel")}
              </span>
              <span className="font-mono font-medium tabular-nums">
                {formatNumber(female, locale)}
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
                {formatNumber(male, locale)}
              </span>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <p className="sr-only">{genderSummary}</p>
      <ProgramBreakdown country={country} metric={metric} />
    </div>
  );
}
