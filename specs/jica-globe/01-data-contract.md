# Data contract

基準日：`2026-03-31`

## 官方來源

- 全體摘要：https://www.jica.go.jp/volunteer/outline/publication/results/
- jocv：https://www.jica.go.jp/volunteer/outline/publication/results/jocv.html
- senior：https://www.jica.go.jp/volunteer/outline/publication/results/sv.html
- nikkeiYouth：https://www.jica.go.jp/volunteer/outline/publication/results/nikkeiseinen.html
- nikkeiSenior：https://www.jica.go.jp/volunteer/outline/publication/results/nikkeisenior.html

官方沒有公開 REST API。頁面是 HTML 表格。

## 鎖定 totals（全體摘要，不可從各國加總回寫）

```
countriesEver: 99
countriesActive: 74
active: 1470
cumulative: 58319
activeFemale: 918
cumulativeFemale: 26223
activeMale: 552
cumulativeMale: 32096
```

四隊官方小計（用於除錯，不是 UI 主 KPI）：

- jocv：active 1343 / cumulative 49310
- senior：active 59 / cumulative 6754
- nikkeiYouth：active 66 / cumulative 1698
- nikkeiSenior：active 2 / cumulative 557

## 解析規則

- 只解析 `h4#r01`（国別派遣実績）之後、`職種別派遣実績` 之前的 `table.table_r01`。
- 地區標題是表格前最近的 `h5`：大洋州地域、北米中南米地域、中東地域、アフリカ地域、欧州地域、東南アジア、東アジア、中央アジア、南アジア。
- 資料列 7 欄：国名、派遣中、女性、帰国、女性、累計、女性。括號內是女性人數。
- 略過 `合計`、`国数`、`総合計`。
- 同一國家出現在多個隊種頁時，依國名加總。
- 派遣中為 0 但累計 > 0 的國家仍保留。

## 輸出

`data/jica-volunteers-2026-03-31.json`

```json
{
  "asOf": "2026-03-31",
  "source": "JICA海外協力隊 事業実績／派遣実績",
  "sourceUrl": "https://www.jica.go.jp/volunteer/outline/publication/results/",
  "fetchedAt": "ISO-8601",
  "usedFallback": false,
  "totals": {},
  "programTotals": {},
  "countries": []
}
```

各國欄位：`nameJa`, `nameZh`, `iso3`, `isoNumeric`, `lat`, `lng`, `region`, `regionJa`, `active`, `returned`, `cumulative`, `activeFemale`, `returnedFemale`, `cumulativeFemale`, `byProgram`。

`nameZh` / ISO / 座標可由後續 geo 階段補齊；擷取階段至少寫入 `nameJa`、地區與人數。

## Gate 1

- `countries.length === 99`
- `sum(cumulative) === 58319`
- `sum(active) === 1470`
- `sum(cumulativeFemale) === 26223`
- `sum(activeFemale) === 918`
- 四隊 `byProgram` 加總等於各國合計
- 必含：ブラジル、カナダ、キューバ、中華人民共和国、シリア、ミャンマー
- 禁止沿用示例肯亞數字作為最終資料來源；肯亞必須是四隊加總
