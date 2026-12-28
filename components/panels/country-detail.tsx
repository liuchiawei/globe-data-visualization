"use client";

import { useLocale, useTranslations } from "next-intl";
import { CountryFlag } from "@/components/panels/country-flag";
import { CountryMetricPanel } from "@/components/panels/country-metric-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { countryLabel, regionLabel, type DispatchMetric } from "@/lib/jica/metrics";
import type { JicaCountry } from "@/lib/jica/types";

const DETAIL_METRICS: DispatchMetric[] = ["active", "cumulative"];

export function CountryDetail({
  country,
  hoverCountry,
}: {
  country: JicaCountry | null;
  hoverCountry: JicaCountry | null;
}) {
  const locale = useLocale();
  const t = useTranslations("Country");
  const tRegions = useTranslations("Regions");
  const current = country ?? hoverCountry;

  if (!current) {
    return (
      <div className="border border-border bg-card p-3 text-sm text-muted-foreground">
        {t("hint")}
      </div>
    );
  }

  return (
    <div className="border border-border bg-card p-3">
      <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{t("title")}</p>
      <h2 className="mt-1 flex items-center gap-2 text-lg text-foreground">
        <CountryFlag iso3={current.iso3} size="md" />
        <span>{countryLabel(current, locale)}</span>
      </h2>
      <p className="text-sm text-muted-foreground">
        {regionLabel(current, locale, (region) => tRegions(region as "大洋洲"))}
      </p>
      <Tabs defaultValue="cumulative" className="mt-3">
        <TabsList className="w-full">
          {DETAIL_METRICS.map((metric) => (
            <TabsTrigger key={metric} value={metric} className="normal-case tracking-normal">
              {t(metric)}
            </TabsTrigger>
          ))}
        </TabsList>
        {DETAIL_METRICS.map((metric) => (
          <TabsContent key={metric} value={metric}>
            <CountryMetricPanel country={current} metric={metric} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
