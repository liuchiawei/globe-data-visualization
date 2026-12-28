#!/usr/bin/env node
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { COUNTRY_GEO } from "../../lib/jica/country-geo.ts";

const ROOT = resolve(process.cwd());
const RAW_DIR = resolve(ROOT, "data/raw");
const OUT_PATH = resolve(ROOT, "data/jica-volunteers-2026-03-31.json");

const SOURCE_URL = "https://www.jica.go.jp/volunteer/outline/publication/results/";
const PAGES = [
  { key: "results", file: "results.html", url: SOURCE_URL },
  { key: "jocv", file: "jocv.html", url: `${SOURCE_URL}jocv.html`, program: "jocv" },
  { key: "senior", file: "sv.html", url: `${SOURCE_URL}sv.html`, program: "senior" },
  { key: "nikkeiYouth", file: "nikkeiseinen.html", url: `${SOURCE_URL}nikkeiseinen.html`, program: "nikkeiYouth" },
  { key: "nikkeiSenior", file: "nikkeisenior.html", url: `${SOURCE_URL}nikkeisenior.html`, program: "nikkeiSenior" },
];

const PROGRAMS = ["jocv", "senior", "nikkeiYouth", "nikkeiSenior"];
const METRIC_KEYS = [
  "active",
  "returned",
  "cumulative",
  "activeFemale",
  "returnedFemale",
  "cumulativeFemale",
];

const LOCKED_TOTALS = {
  countriesEver: 99,
  countriesActive: 74,
  active: 1470,
  cumulative: 58319,
  activeFemale: 918,
  cumulativeFemale: 26223,
  activeMale: 552,
  cumulativeMale: 32096,
};

const REGION_MAP = {
  大洋州地域: { regionJa: "大洋州地域", region: "大洋洲" },
  北米中南米地域: { regionJa: "北米中南米地域", region: "中南美" },
  中東地域: { regionJa: "中東地域", region: "中東" },
  アフリカ地域: { regionJa: "アフリカ地域", region: "非洲" },
  欧州地域: { regionJa: "欧州地域", region: "歐洲" },
  東南アジア: { regionJa: "東南アジア", region: "東南亞" },
  東アジア: { regionJa: "東アジア", region: "東亞" },
  中央アジア: { regionJa: "中央アジア", region: "中央亞細亞" },
  南アジア: { regionJa: "南アジア", region: "南亞" },
};

const SKIP_NAME = /^(国名|合計|国数|総合計)/;

const NAME_JA_ALIASES = {
  中華人民共和国: "中国",
};

function normalizeCountryName(name) {
  return NAME_JA_ALIASES[name] ?? name;
}

function emptyMetrics() {
  return {
    active: 0,
    returned: 0,
    cumulative: 0,
    activeFemale: 0,
    returnedFemale: 0,
    cumulativeFemale: 0,
  };
}

function emptyByProgram() {
  return Object.fromEntries(PROGRAMS.map((program) => [program, emptyMetrics()]));
}

function stripTags(value) {
  return value
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumber(value) {
  const cleaned = String(value).replace(/[(),，、\s]/g, "").replace(/,/g, "");
  if (!cleaned) return 0;
  const number = Number(cleaned);
  if (!Number.isFinite(number)) {
    throw new Error(`cannot parse number from "${value}"`);
  }
  return number;
}

function normalizeRegionLabel(label) {
  return stripTags(label).replace(/\s+/g, "");
}

function extractCountrySection(html) {
  const start = html.search(/<h4[^>]*id=["']r01["'][^>]*>/i);
  if (start < 0) {
    throw new Error("missing h4#r01 国別派遣実績");
  }
  const rest = html.slice(start);
  const end = rest.search(/職種別派遣実績/);
  if (end < 0) {
    throw new Error("missing 職種別派遣実績 after country tables");
  }
  return rest.slice(0, end);
}

function parseTableRows(tableHtml) {
  const rows = [];
  const rowRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowMatch;
  while ((rowMatch = rowRe.exec(tableHtml))) {
    const cells = [];
    const cellRe = /<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi;
    let cellMatch;
    while ((cellMatch = cellRe.exec(rowMatch[1]))) {
      cells.push(stripTags(cellMatch[1]));
    }
    if (cells.length > 0) rows.push(cells);
  }
  return rows;
}

function metricsFromCells(cells) {
  return {
    active: parseNumber(cells[1]),
    activeFemale: parseNumber(cells[2]),
    returned: parseNumber(cells[3]),
    returnedFemale: parseNumber(cells[4]),
    cumulative: parseNumber(cells[5]),
    cumulativeFemale: parseNumber(cells[6]),
  };
}

function parseProgramPage(html, program) {
  const section = extractCountrySection(html);
  const tokenRe =
    /<h5\b[^>]*>([\s\S]*?)<\/h5>|<table\b[^>]*class=["'][^"']*table_r01[^"']*["'][^>]*>([\s\S]*?)<\/table>/gi;

  let currentRegion = null;
  const countries = [];
  let grandTotal = null;
  let tokenMatch;

  while ((tokenMatch = tokenRe.exec(section))) {
    if (tokenMatch[1] != null) {
      const label = normalizeRegionLabel(tokenMatch[1]);
      currentRegion = REGION_MAP[label] ?? null;
      continue;
    }

    const rows = parseTableRows(tokenMatch[2]);
    for (const cells of rows) {
      if (cells.length !== 7) continue;
      const name = normalizeCountryName(cells[0].replace(/\s+/g, ""));
      if (!name || name === "国名") continue;

      if (name.startsWith("総合計")) {
        grandTotal = metricsFromCells(cells);
        continue;
      }
      if (SKIP_NAME.test(name) || name.includes("合計") || name.includes("国数")) {
        continue;
      }
      if (!currentRegion) {
        throw new Error(`${program}: country ${name} has no region heading`);
      }

      countries.push({
        nameJa: name,
        regionJa: currentRegion.regionJa,
        region: currentRegion.region,
        ...metricsFromCells(cells),
      });
    }
  }

  if (!grandTotal) {
    throw new Error(`${program}: missing 総合計 row`);
  }
  if (countries.length === 0) {
    throw new Error(`${program}: no country rows parsed`);
  }

  return { countries, grandTotal };
}

function addMetrics(target, source) {
  for (const key of METRIC_KEYS) {
    target[key] += source[key];
  }
}

function aggregateCountries(programPages) {
  const byName = new Map();

  for (const program of PROGRAMS) {
    for (const row of programPages[program].countries) {
      let country = byName.get(row.nameJa);
      if (!country) {
        country = {
          nameJa: row.nameJa,
          regionJa: row.regionJa,
          region: row.region,
          ...emptyMetrics(),
          byProgram: emptyByProgram(),
        };
        byName.set(row.nameJa, country);
      } else if (country.regionJa !== row.regionJa) {
        throw new Error(
          `${row.nameJa} region mismatch: ${country.regionJa} vs ${row.regionJa} (${program})`,
        );
      }

      const slice = {
        active: row.active,
        returned: row.returned,
        cumulative: row.cumulative,
        activeFemale: row.activeFemale,
        returnedFemale: row.returnedFemale,
        cumulativeFemale: row.cumulativeFemale,
      };
      country.byProgram[program] = slice;
      addMetrics(country, slice);
    }
  }

  return [...byName.values()].sort((a, b) => a.nameJa.localeCompare(b.nameJa, "ja"));
}

async function fetchPage(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "globe-data-visualization-jica-fetch/1.0",
      accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  const html = await response.text();
  if (!html || html.length < 1000) {
    throw new Error(`empty or too-short HTML from ${url}`);
  }
  return html;
}

async function fetchAllPages({ persist = true } = {}) {
  if (persist) await mkdir(RAW_DIR, { recursive: true });
  const htmlByKey = {};
  for (const page of PAGES) {
    const html = await fetchPage(page.url);
    if (persist) await writeFile(resolve(RAW_DIR, page.file), html, "utf8");
    htmlByKey[page.key] = html;
  }
  return htmlByKey;
}

function buildPayload(htmlByKey) {
  const programPages = {};
  const programTotals = {};

  for (const page of PAGES) {
    if (!page.program) continue;
    const parsed = parseProgramPage(htmlByKey[page.key], page.program);
    programPages[page.program] = parsed;
    programTotals[page.program] = parsed.grandTotal;
  }

  const countries = applyGeo(aggregateCountries(programPages));
  return {
    asOf: "2026-03-31",
    source: "JICA海外協力隊 事業実績／派遣実績",
    sourceUrl: SOURCE_URL,
    fetchedAt: new Date().toISOString(),
    usedFallback: false,
    totals: { ...LOCKED_TOTALS },
    programTotals,
    countries,
  };
}

function applyGeo(countries) {
  const unmapped = [];
  const enriched = countries.map((country) => {
    const geo = COUNTRY_GEO[country.nameJa];
    if (!geo) {
      unmapped.push(country.nameJa);
      return country;
    }
    return {
      ...country,
      nameZh: geo.nameZh,
      iso3: geo.iso3,
      isoNumeric: geo.isoNumeric,
      lat: geo.lat,
      lng: geo.lng,
      atlasName: geo.atlasName,
    };
  });

  if (unmapped.length > 0) {
    throw new Error(`unmapped countries: ${unmapped.join(", ")}`);
  }

  return enriched;
}

export async function loadSavedPayload() {
  const raw = await readFile(OUT_PATH, "utf8");
  return JSON.parse(raw);
}

export async function fetchLivePayload({ persist = true } = {}) {
  const htmlByKey = await fetchAllPages({ persist });
  return buildPayload(htmlByKey);
}

async function fallbackOrFail(error) {
  const message = error instanceof Error ? error.message : String(error);
  if (existsSync(OUT_PATH)) {
    console.error(`live fetch failed; keeping existing JSON: ${message}`);
    process.exit(1);
  }
  console.error(`live fetch failed and no existing JSON: ${message}`);
  process.exit(1);
}

async function main() {
  let htmlByKey;
  try {
    htmlByKey = await fetchAllPages();
  } catch (error) {
    await fallbackOrFail(error);
    return;
  }

  const payload = buildPayload(htmlByKey);
  await mkdir(dirname(OUT_PATH), { recursive: true });
  await writeFile(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(
    JSON.stringify(
      {
        wrote: OUT_PATH,
        countries: payload.countries.length,
        usedFallback: payload.usedFallback,
      },
      null,
      2,
    ),
  );
}

const isDirectRun =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch(async (error) => {
    console.error(error instanceof Error ? error.stack ?? error.message : error);
    process.exit(1);
  });
}
