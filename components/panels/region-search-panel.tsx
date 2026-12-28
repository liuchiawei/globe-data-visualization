"use client";

import { useLocale, useTranslations } from "next-intl";
import { PanelSectionLabel } from "@/components/panels/panel-section";
import { Button } from "@/components/ui/button";
import { REGIONS } from "@/lib/jica/types";

export function RegionSearchPanel({
  region,
  query,
  regionJa,
  onRegionChange,
  onQueryChange,
  onResetView,
}: {
  region: string;
  query: string;
  regionJa: Record<string, string>;
  onRegionChange: (region: string) => void;
  onQueryChange: (query: string) => void;
  onResetView: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations("Controls");
  const tRegions = useTranslations("Regions");

  return (
    <div className="border border-border bg-card p-3 rounded-sm">
      <p>
        <PanelSectionLabel>{t("region")}</PanelSectionLabel>
      </p>
      <div className="mt-2 space-y-3">
        <label className="block space-y-1 text-sm">
          <span className="sr-only">{t("region")}</span>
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
    </div>
  );
}
