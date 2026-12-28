import { COUNTRY_GEO } from "@/lib/jica/country-geo";
import type { JicaCountry, JicaDataset, LoadResult } from "@/lib/jica/types";

function collectUnmapped(countries: JicaCountry[]) {
  return countries
    .filter((country) => {
      const geo = COUNTRY_GEO[country.nameJa];
      return !geo || typeof country.lat !== "number" || typeof country.lng !== "number";
    })
    .map((country) => country.nameJa);
}

async function readSavedDataset(): Promise<JicaDataset> {
  const saved = await import("@/data/jica-volunteers-2026-03-31.json");
  return saved.default as JicaDataset;
}

export async function loadJicaData(): Promise<LoadResult> {
  let saved: JicaDataset | null = null;

  try {
    saved = await readSavedDataset();
  } catch (error) {
    const message = error instanceof Error ? error.message : null;
    return { data: null, error: message, errorCode: "read-failed", unmapped: [] };
  }

  try {
    const { fetchLivePayload } = await import("@/scripts/jica/fetch-and-build.mjs");
    const live = (await fetchLivePayload({ persist: false })) as JicaDataset;
    const unmapped = collectUnmapped(live.countries);
    if (process.env.NODE_ENV !== "production" && unmapped.length > 0) {
      console.warn("對不到座標的國家：", unmapped.join("、"));
    }
    return { data: live, error: null, errorCode: null, unmapped };
  } catch (error) {
    const unmapped = collectUnmapped(saved.countries);
    if (process.env.NODE_ENV !== "production" && unmapped.length > 0) {
      console.warn("對不到座標的國家：", unmapped.join("、"));
    }
    const message = error instanceof Error ? error.message : null;
    return {
      data: { ...saved, usedFallback: true },
      error: message,
      errorCode: "fetch-failed",
      unmapped,
    };
  }
}
