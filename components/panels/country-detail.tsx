"use client";

import { useLocale, useTranslations } from "next-intl";
import { CountryFlag } from "@/components/panels/country-flag";
import { ProgramBarChart } from "@/components/panels/program-bar-chart";
import { formatNumber } from "@/lib/jica/format";
import { countryLabel, regionLabel } from "@/lib/jica/metrics";
import { PROGRAMS, type JicaCountry } from "@/lib/jica/types";

export function CountryDetail({
  country,
  hoverCountry,
}: {
  country: JicaCountry | null;
  hoverCountry: JicaCountry | null;
}) {
  const locale = useLocale();
  const t = useTranslations("Country");
  const tPrograms = useTranslations("Programs");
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
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-muted-foreground">{t("active")}</dt>
          <dd className="font-mono text-foreground">
            {formatNumber(current.active, locale)}
            <span className="ml-1 text-xs text-muted-foreground">
              {t("female", { count: formatNumber(current.activeFemale, locale) })}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("cumulative")}</dt>
          <dd className="font-mono text-foreground">
            {formatNumber(current.cumulative, locale)}
            <span className="ml-1 text-xs text-muted-foreground">
              {t("female", { count: formatNumber(current.cumulativeFemale, locale) })}
            </span>
          </dd>
        </div>
      </dl>
      <ProgramBarChart country={current} />
      <div className="mt-3 space-y-2">
        {PROGRAMS.map((program) => {
          const slice = current.byProgram[program];
          return (
            <div key={program} className="border-t border-border pt-2 text-sm">
              <p className="text-muted-foreground">{tPrograms(program)}</p>
              <p className="font-mono text-xs text-primary">
                {t("programLine", {
                  active: formatNumber(slice.active, locale),
                  cumulative: formatNumber(slice.cumulative, locale),
                })}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
