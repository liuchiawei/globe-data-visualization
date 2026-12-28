#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const locales = [
  { locale: "en", lang: "en" },
  { locale: "zh-TW", lang: "zh-Hant" },
  { locale: "ja", lang: "ja" },
];

function fail(message) {
  console.error(`i18n export verify failed: ${message}`);
  process.exit(1);
}

function readHtml(candidates) {
  for (const relative of candidates) {
    const file = resolve(root, relative);
    if (existsSync(file)) return { file, html: readFileSync(file, "utf8") };
  }
  fail(`missing HTML among ${candidates.join(", ")}`);
}

const rootPage = readHtml(["out/index.html"]);
if (!rootPage.html.includes("localStorage.getItem(\"locale\")") && !rootPage.html.includes("localStorage.getItem('locale')")) {
  fail("out/index.html is missing the locale redirect script");
}
for (const { locale } of locales) {
  if (!rootPage.html.includes(`href="/${locale}"`)) {
    fail(`out/index.html is missing href="/${locale}"`);
  }
}

for (const { locale, lang } of locales) {
  const messages = JSON.parse(readFileSync(resolve(root, `messages/${locale}.json`), "utf8"));
  const page = readHtml([`out/${locale}/index.html`, `out/${locale}.html`]);
  if (!page.html.includes(`lang="${lang}"`)) {
    fail(`${page.file} is missing lang="${lang}"`);
  }
  if (!page.html.includes(messages.Meta.title)) {
    fail(`${page.file} is missing title ${messages.Meta.title}`);
  }
  if (!page.html.includes(messages.Dashboard.title)) {
    fail(`${page.file} is missing dashboard title ${messages.Dashboard.title}`);
  }
  for (const other of locales) {
    if (!page.html.includes(`href="/${other.locale}"`)) {
      fail(`${page.file} is missing switcher href="/${other.locale}"`);
    }
  }
}

console.log("i18n static export passed");
