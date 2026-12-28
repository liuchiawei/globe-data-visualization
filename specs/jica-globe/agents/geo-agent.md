# GeoAgent

## 目標

把日文國名對到 ISO、經緯度、繁中國名與 50m atlas。

## 只准讀

- specs/jica-globe/02-geo-contract.md
- data/jica-volunteers-2026-03-31.json
- node_modules/world-atlas/README.md
- node_modules/world-atlas/countries-50m.json
- scripts/jica/verify-geo.mjs

## 只准寫

- lib/jica/country-geo.ts
- scripts/jica/verify-geo.mjs
- data/jica-volunteers-2026-03-31.json（只補 geo 欄位，不改人數）

## 禁止

- 改人數
- 丟棄對不到的國家
