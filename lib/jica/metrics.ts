import type { JicaCountry, MetricId } from "@/lib/jica/types";

export function metricValue(country: JicaCountry, metric: MetricId) {
  return country[metric];
}

export function isVisibleForMetric(country: JicaCountry, metric: MetricId) {
  return metricValue(country, metric) > 0;
}

export function countryLabel(country: Pick<JicaCountry, "nameZh" | "nameJa">) {
  return `${country.nameZh}（${country.nameJa}）`;
}

export function matchesQuery(country: JicaCountry, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    country.nameZh.toLowerCase().includes(normalized) ||
    country.nameJa.toLowerCase().includes(normalized) ||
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
