#!/usr/bin/env node
import { execSync } from "node:child_process";

const stage = process.argv[2];

const ALLOWLIST = {
  data: [
    "scripts/jica/fetch-and-build.mjs",
    "data/jica-volunteers-2026-03-31.json",
    "data/raw/",
  ],
  geo: [
    "lib/jica/country-geo.ts",
    "scripts/jica/verify-geo.mjs",
    "data/jica-volunteers-2026-03-31.json",
  ],
  globe: ["components/globe/"],
  panel: [
    "components/panels/",
    "components/jica-dashboard.tsx",
    "app/page.tsx",
    "app/layout.tsx",
    "app/globals.css",
    "lib/jica/format.ts",
    "lib/jica/metrics.ts",
    "lib/jica/types.ts",
    "lib/jica/load-data.ts",
  ],
};

if (!stage || !ALLOWLIST[stage]) {
  console.error("Usage: node scripts/jica/verify-allowlist.mjs <data|geo|globe|panel>");
  process.exit(1);
}

function listChangedFiles() {
  try {
    const out = execSync("git diff --name-only HEAD && git ls-files --others --exclude-standard", {
      encoding: "utf8",
    });
    return [...new Set(out.split("\n").map((line) => line.trim()).filter(Boolean))];
  } catch {
    return [];
  }
}

function allowed(file, prefixes) {
  return prefixes.some((prefix) => file === prefix || file.startsWith(prefix));
}

const changed = listChangedFiles();
const extras = changed.filter((file) => !allowed(file, ALLOWLIST[stage]));

if (extras.length > 0) {
  console.error(`Allowlist violation for stage "${stage}":`);
  for (const file of extras) console.error(`- ${file}`);
  process.exit(1);
}

console.log(`Allowlist OK for stage "${stage}" (${changed.length} changed files).`);
