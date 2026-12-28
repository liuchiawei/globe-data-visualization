# VerifyAgent

## 目標

唯讀檢查與瀏覽器操作，回報失敗，不改產品邏輯。

## 只准讀

- 整個專案原始碼與本機頁面
- specs/jica-globe/*

## 只准跑

- pnpm data:verify
- pnpm geo:verify
- pnpm lint
- pnpm exec tsc --noEmit
- pnpm gates
- 瀏覽器：切換指標、點國家、篩選地區、搜尋、重設視角、手機寬度

## 禁止

- 修改產品邏輯或資料數字
