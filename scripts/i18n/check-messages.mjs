#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const locales = ["en", "zh-TW", "ja"];
const CJK = /[\u3040-\u30ff\u3400-\u9fff]/;
const KANA_OR_KANJI = /[\u3040-\u30ff\u3400-\u9fff]/;
const HAN = /[\u3400-\u9fff]/;

function flatten(value, prefix = "") {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value).flatMap(([key, child]) =>
      flatten(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [[prefix, value]];
}

function load(locale) {
  const file = resolve(root, `messages/${locale}.json`);
  return JSON.parse(readFileSync(file, "utf8"));
}

function fail(message) {
  console.error(`i18n check failed: ${message}`);
  process.exit(1);
}

const catalogs = Object.fromEntries(locales.map((locale) => [locale, flatten(load(locale))]));
const baseline = catalogs["zh-TW"].map(([key]) => key).sort();

for (const locale of locales) {
  const entries = catalogs[locale];
  const keys = entries.map(([key]) => key).sort();
  if (keys.join("\n") !== baseline.join("\n")) {
    const missing = baseline.filter((key) => !keys.includes(key));
    const extra = keys.filter((key) => !baseline.includes(key));
    fail(`${locale} key mismatch. missing=${missing.join(",")} extra=${extra.join(",")}`);
  }

  for (const [key, value] of entries) {
    if (typeof value !== "string" || value.trim() === "") {
      fail(`${locale}.${key} is empty or not a string`);
    }
  }
}

for (const [key, value] of catalogs.en) {
  if (CJK.test(value)) fail(`en.${key} contains CJK: ${value}`);
}

if (!catalogs.ja.some(([, value]) => KANA_OR_KANJI.test(value))) {
  fail("ja.json must contain kana or kanji");
}

if (!catalogs["zh-TW"].some(([, value]) => HAN.test(value))) {
  fail("zh-TW.json must contain Han characters");
}

const placeholders = (text) => [...text.matchAll(/\{[a-zA-Z]+\}/g)].map((match) => match[0]).sort().join(",");
for (const [key, zhValue] of catalogs["zh-TW"]) {
  const expected = placeholders(zhValue);
  for (const locale of ["en", "ja"]) {
    const actual = placeholders(catalogs[locale].find(([item]) => item === key)[1]);
    if (actual !== expected) {
      fail(`${locale}.${key} placeholders ${actual} != ${expected}`);
    }
  }
}

console.log("i18n message catalogs passed");
