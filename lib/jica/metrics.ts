import type { JicaCountry, MetricId, ProgramMetrics } from "@/lib/jica/types";

export type DispatchMetric = Extract<MetricId, "active" | "cumulative">;

export function metricValue(country: JicaCountry, metric: MetricId) {
  return country[metric];
}

export function programMetric(slice: ProgramMetrics, metric: DispatchMetric) {
  return {
    value: slice[metric],
    female: metric === "active" ? slice.activeFemale : slice.cumulativeFemale,
  };
}

export function countryMetric(country: JicaCountry, metric: DispatchMetric) {
  return {
    value: country[metric],
    female: metric === "active" ? country.activeFemale : country.cumulativeFemale,
  };
}

export function isVisibleForMetric(country: JicaCountry, metric: MetricId) {
  return metricValue(country, metric) > 0;
}

export function countryLabel(
  country: Pick<JicaCountry, "nameZh" | "nameJa" | "atlasName">,
  locale: string,
) {
  if (locale === "ja") return country.nameJa;
  if (locale === "en") return country.atlasName;
  return country.nameZh;
}

export function regionLabel(
  country: Pick<JicaCountry, "region" | "regionJa">,
  locale: string,
  translateRegion: (region: string) => string,
) {
  if (locale === "ja") return country.regionJa || country.region;
  if (locale === "en") return translateRegion(country.region);
  return country.region;
}

export function regionOptionLabel(
  region: string,
  locale: string,
  regionJa: string | undefined,
  translateRegion: (region: string) => string,
) {
  if (locale === "ja") return regionJa ?? translateRegion(region);
  if (locale === "zh-TW") return region;
  return translateRegion(region);
}

export function regionJaMap(countries: Pick<JicaCountry, "region" | "regionJa">[]) {
  const labels: Record<string, string> = {};
  for (const country of countries) {
    if (!labels[country.region] && country.regionJa) {
      labels[country.region] = country.regionJa;
    }
  }
  return labels;
}

export function matchesQuery(country: JicaCountry, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    country.nameZh.toLowerCase().includes(normalized) ||
    country.nameJa.toLowerCase().includes(normalized) ||
    country.atlasName.toLowerCase().includes(normalized) ||
    country.iso3.toLowerCase().includes(normalized)
  );
}

export function filterCountries(
  countries: JicaCountry[],
  options: { region: string; query: string },
) {
  return countries.filter((country) => {
    if (options.region !== "all" && country.region !== options.region) return false;
    return matchesQuery(country, options.query);
  });
}

export function topCountries(countries: JicaCountry[], metric: MetricId, limit = 10) {
  return [...countries]
    .filter((country) => metricValue(country, metric) > 0)
    .sort((a, b) => metricValue(b, metric) - metricValue(a, metric))
    .slice(0, limit);
}
