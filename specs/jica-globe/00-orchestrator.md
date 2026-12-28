# Orchestrator

主對話擔任 orchestrator。不得把整份需求一次交給單一代理。

## 階段

1. 寫入規格與 CLI 關卡（本目錄與 `scripts/jica/`）。
2. Gate 0：規格檔存在，且資料契約含鎖定 totals。
3. DataAgent 擷取官方 HTML、加總、寫入 JSON。
4. Gate 1：`pnpm data:verify`。
5. Human Gate 1：提交資料報告。
6. GeoAgent 建立國名對照。
7. Gate 2：`pnpm geo:verify`。unmapped 必須為空。
8. Human Gate 2：僅在別名衝突、atlas 缺國、官方頁結構改變時停下。
9. GlobeAgent 與 PanelAgent 可並行，但不得改擷取腳本。
10. Gate 3：`pnpm lint` 與 `pnpm exec tsc --noEmit`。
11. VerifyAgent 以瀏覽器操作頁面。
12. Human Gate 3：驗收後由使用者決定是否收工。不自動 commit。

## 隔離

每次子代理 prompt 只附該階段 allowlist。階段結束後用 `git diff --name-only` 或 `scripts/jica/verify-allowlist.mjs` 比對，越界即退回。

客觀對錯交給 CLI，不靠子代理自評。

## 禁止

- 捏造隊員個人資料
- 呼叫不存在的 JICA API
- 只畫青年海外協力隊卻標成全體 58,319
- 自行改官方 totals
- 靜默丟棄對不到座標的國家
- 把頁面做成戰爭或即時情報地圖
