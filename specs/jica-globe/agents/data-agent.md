# DataAgent

## 目標

抓取官方 HTML、解析國別表、依國名加總、寫入 JSON。

## 只准讀

- specs/jica-globe/01-data-contract.md
- scripts/jica/fetch-and-build.mjs
- scripts/jica/verify-data.mjs
- 官方 URL（見資料契約）

## 只准寫

- scripts/jica/fetch-and-build.mjs
- data/jica-volunteers-2026-03-31.json
- data/raw/*.html

## 禁止

- 改 UI、地球元件、layout
- 手寫假資料
- 改官方 totals
