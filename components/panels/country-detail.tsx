"use client";

import { useLocale, useTranslations } from "next-intl";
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
      <div className="border border-white/10 bg-white/4 p-3 text-sm text-slate-400">
        {t("hint")}
      </div>
    );
  }

  return (
    <div className="border border-white/10 bg-white/4 p-3">
      <p className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">{t("title")}</p>
      <h2 className="mt-1 text-lg text-teal-50">{countryLabel(current, locale)}</h2>
      <p className="text-sm text-slate-300">
        {regionLabel(current, locale, (region) => tRegions(region as "大洋洲"))}
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-slate-400">{t("active")}</dt>
          <dd className="font-mono text-teal-50">
            {formatNumber(current.active, locale)}
            <span className="ml-1 text-xs text-slate-400">
              {t("female", { count: formatNumber(current.activeFemale, locale) })}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">{t("cumulative")}</dt>
          <dd className="font-mono text-teal-50">
            {formatNumber(current.cumulative, locale)}
            <span className="ml-1 text-xs text-slate-400">
              {t("female", { count: formatNumber(current.cumulativeFemale, locale) })}
            </span>
          </dd>
        </div>
      </dl>
      <div className="mt-3 space-y-2">
        {PROGRAMS.map((program) => {
          const slice = current.byProgram[program];
          return (
            <div key={program} className="border-t border-white/8 pt-2 text-sm">
              <p className="text-slate-300">{tPrograms(program)}</p>
              <p className="font-mono text-xs text-teal-100">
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
