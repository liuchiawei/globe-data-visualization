# PanelAgent

## 目標

實作 KPI、指標切換、地區篩選、搜尋、Top 10、詳情、圖例、來源標註，並取代預設首頁。

## 只准讀

- specs/jica-globe/03-ui-contract.md
- components/ui/*
- lib/jica/*
- data/jica-volunteers-2026-03-31.json
- app/layout.tsx
- app/globals.css
- app/page.tsx

## 只准寫

- components/panels/*
- components/jica-dashboard.tsx
- app/page.tsx
- app/layout.tsx
- app/globals.css
- lib/jica/format.ts
- lib/jica/metrics.ts
- lib/jica/types.ts
- lib/jica/load-data.ts

## 禁止

- 改擷取腳本
- 把頁面做成行銷頁或戰爭情報地圖
