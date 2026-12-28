"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatNumber } from "@/lib/jica/format";
import { PROGRAMS, type JicaCountry } from "@/lib/jica/types";

export function ProgramBarChart({ country }: { country: JicaCountry }) {
  const locale = useLocale();
  const t = useTranslations("Country");
  const tPrograms = useTranslations("Programs");
  const tShort = useTranslations("ProgramsShort");

  const chartConfig = {
    active: {
      label: t("active"),
      color: "var(--chart-4)",
    },
    cumulative: {
      label: t("cumulative"),
      color: "var(--chart-5)",
    },
  } satisfies ChartConfig;

  const data = PROGRAMS.map((program) => ({
    program,
    short: tShort(program),
    name: tPrograms(program),
    active: country.byProgram[program].active,
    cumulative: country.byProgram[program].cumulative,
  }));

  return (
    <div className="mt-3">
      <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{t("programChart")}</p>
      <ChartContainer
        config={chartConfig}
        className="mt-2 aspect-auto h-52 w-full"
        initialDimension={{ width: 300, height: 208 }}
      >
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 8, left: 4, bottom: 0 }}>
          <CartesianGrid horizontal={false} />
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="short"
            tickLine={false}
            axisLine={false}
            width={88}
            tickMargin={4}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => {
                  const item = payload?.[0]?.payload as { name?: string } | undefined;
                  return item?.name ?? "";
                }}
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="text-muted-foreground">
                      {chartConfig[name as keyof typeof chartConfig]?.label ?? name}
                    </span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {formatNumber(Number(value), locale)}
                    </span>
                  </div>
                )}
              />
            }
          />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="active" fill="var(--color-active)" radius={2} />
          <Bar dataKey="cumulative" fill="var(--color-cumulative)" radius={2} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
