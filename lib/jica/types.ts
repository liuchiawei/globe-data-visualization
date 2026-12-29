export const PROGRAMS = ["jocv", "senior", "nikkeiYouth", "nikkeiSenior"] as const;

export type ProgramId = (typeof PROGRAMS)[number];

export type MetricId = "active" | "cumulative" | "cumulativeFemale" | "activeFemale";

export type ProgramMetrics = {
  active: number;
  returned: number;
  cumulative: number;
  activeFemale: number;
  returnedFemale: number;
  cumulativeFemale: number;
};

export type JicaCountry = {
  nameJa: string;
  nameZh: string;
  iso3: string;
  isoNumeric: string;
  lat: number;
  lng: number;
  atlasName: string;
  region: string;
  regionJa: string;
  active: number;
  returned: number;
  cumulative: number;
  activeFemale: number;
  returnedFemale: number;
  cumulativeFemale: number;
  byProgram: Record<ProgramId, ProgramMetrics>;
};

export type JicaTotals = {
  countriesEver: number;
  countriesActive: number;
  active: number;
  cumulative: number;
  activeFemale: number;
  cumulativeFemale: number;
  activeMale?: number;
  cumulativeMale?: number;
};

export type JicaDataset = {
  asOf: string;
  source: string;
  sourceUrl: string;
  fetchedAt: string;
  usedFallback: boolean;
  totals: JicaTotals;
  programTotals: Record<ProgramId, ProgramMetrics>;
  countries: JicaCountry[];
};

export type LoadErrorCode = "read-failed" | "fetch-failed";

export type LoadResult = {
  data: JicaDataset | null;
  error: string | null;
  errorCode: LoadErrorCode | null;
  unmapped: string[];
};

export const REGIONS = [
  "大洋洲",
  "中南美",
  "中東",
  "非洲",
  "歐洲",
  "東南亞",
  "東亞",
  "中央亞細亞",
  "南亞",
] as const;
