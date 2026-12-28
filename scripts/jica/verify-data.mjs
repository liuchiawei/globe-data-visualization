#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const DATA_PATH = resolve(import.meta.dirname, "../../data/jica-volunteers-2026-03-31.json");
const PROGRAMS = ["jocv", "senior", "nikkeiYouth", "nikkeiSenior"];
const REQUIRED_COUNTRIES = ["ブラジル", "カナダ", "キューバ", "中華人民共和国", "シリア", "ミャンマー"];
const LOCKED = {
  countriesEver: 99,
  countriesActive: 74,
  active: 1470,
  cumulative: 58319,
  activeFemale: 918,
  cumulativeFemale: 26223,
};

function fail(message) {
  console.error(`data:verify failed: ${message}`);
  process.exit(1);
}

function sum(countries, key) {
  return countries.reduce((total, country) => total + Number(country[key] ?? 0), 0);
}

let payload;
try {
  payload = JSON.parse(readFileSync(DATA_PATH, "utf8"));
} catch (error) {
  fail(`cannot read ${DATA_PATH}: ${error instanceof Error ? error.message : error}`);
}

if (payload.asOf !== "2026-03-31") fail(`unexpected asOf ${payload.asOf}`);
if (!Array.isArray(payload.countries)) fail("countries must be an array");
if (payload.countries.length !== 99) fail(`expected 99 countries, got ${payload.countries.length}`);

for (const [key, value] of Object.entries(LOCKED)) {
  if (payload.totals?.[key] !== value) {
    fail(`totals.${key} must stay official ${value}, got ${payload.totals?.[key]}`);
  }
}

const names = new Set(payload.countries.map((country) => country.nameJa));
if (names.size !== payload.countries.length) fail("duplicate nameJa values");

for (const name of REQUIRED_COUNTRIES) {
  if (!names.has(name)) fail(`missing required country ${name}`);
}

const kenya = payload.countries.find((country) => country.nameJa === "ケニア");
if (!kenya) fail("missing ケニア");
if (kenya.cumulative === 1787 && kenya.byProgram?.senior?.cumulative === 0) {
  fail("Kenya looks like JOCV-only example data; must sum all programs");
}

for (const country of payload.countries) {
  if (!country.nameJa) fail("country missing nameJa");
  if (typeof country.cumulative !== "number" || typeof country.active !== "number") {
    fail(`${country.nameJa} missing numeric active/cumulative`);
  }
  if (country.active === 0 && country.cumulative <= 0) {
    fail(`${country.nameJa} has neither active nor cumulative volunteers`);
  }
  if (!country.byProgram) fail(`${country.nameJa} missing byProgram`);

  for (const program of PROGRAMS) {
    const slice = country.byProgram[program];
    if (!slice) fail(`${country.nameJa} missing byProgram.${program}`);
  }

  const programActive = PROGRAMS.reduce((total, program) => total + country.byProgram[program].active, 0);
  const programCumulative = PROGRAMS.reduce(
    (total, program) => total + country.byProgram[program].cumulative,
    0,
  );
  if (programActive !== country.active) {
    fail(`${country.nameJa} active ${country.active} != byProgram sum ${programActive}`);
  }
  if (programCumulative !== country.cumulative) {
    fail(`${country.nameJa} cumulative ${country.cumulative} != byProgram sum ${programCumulative}`);
  }
}

const checks = [
  ["cumulative", LOCKED.cumulative],
  ["active", LOCKED.active],
  ["cumulativeFemale", LOCKED.cumulativeFemale],
  ["activeFemale", LOCKED.activeFemale],
];

for (const [key, expected] of checks) {
  const actual = sum(payload.countries, key);
  if (actual !== expected) {
    fail(`sum(${key})=${actual} does not match official ${expected}; do not rewrite official totals`);
  }
}

const activeCountries = payload.countries.filter((country) => country.active > 0).length;
if (activeCountries !== LOCKED.countriesActive) {
  fail(`active country count ${activeCountries} != official ${LOCKED.countriesActive}`);
}

const zeroActiveKept = payload.countries.filter(
  (country) => country.active === 0 && country.cumulative > 0,
);
if (zeroActiveKept.length === 0) fail("expected to keep countries with active=0 and cumulative>0");

console.log(
  JSON.stringify(
    {
      ok: true,
      countries: payload.countries.length,
      sumActive: sum(payload.countries, "active"),
      sumCumulative: sum(payload.countries, "cumulative"),
      sumActiveFemale: sum(payload.countries, "activeFemale"),
      sumCumulativeFemale: sum(payload.countries, "cumulativeFemale"),
      kenya: {
        active: kenya.active,
        cumulative: kenya.cumulative,
        byProgram: kenya.byProgram,
      },
    },
    null,
    2,
  ),
);
