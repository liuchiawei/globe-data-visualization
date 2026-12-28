#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const DATA_PATH = resolve(root, "data/jica-volunteers-2026-03-31.json");
const ATLAS_PATH = resolve(root, "node_modules/world-atlas/countries-50m.json");

const payload = JSON.parse(readFileSync(DATA_PATH, "utf8"));
const atlas = JSON.parse(readFileSync(ATLAS_PATH, "utf8"));
const atlasIds = new Set(
  atlas.objects.countries.geometries.map((geometry) => String(geometry.id).padStart(3, "0")),
);

const unmapped = [];
const missingAtlas = [];

for (const country of payload.countries) {
  const problems = [];
  if (!country.nameZh) problems.push("nameZh");
  if (!country.iso3) problems.push("iso3");
  if (!country.isoNumeric) problems.push("isoNumeric");
  if (typeof country.lat !== "number") problems.push("lat");
  if (typeof country.lng !== "number") problems.push("lng");
  if (!country.region) problems.push("region");
  if (problems.length > 0) {
    unmapped.push(`${country.nameJa} missing ${problems.join(",")}`);
    continue;
  }
  const numeric = String(country.isoNumeric).padStart(3, "0");
  if (!atlasIds.has(numeric)) {
    missingAtlas.push(`${country.nameJa} isoNumeric ${numeric} not in countries-50m`);
  }
}

if (unmapped.length > 0 || missingAtlas.length > 0) {
  console.error("Unmapped or atlas-missing countries:");
  for (const line of [...unmapped, ...missingAtlas]) console.error(`- ${line}`);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      mapped: payload.countries.length,
      unmapped: [],
    },
    null,
    2,
  ),
);
