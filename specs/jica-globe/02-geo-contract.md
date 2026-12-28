# Geo contract

國名是日文，需對應 ISO 3166-1、經緯度，以及 `world-atlas` **countries-50m.json**。

110m 缺少吉里巴斯、馬紹爾、密克羅尼西亞、東加、薩摩亞、帛琉、多米尼克、聖露西亞、聖文森、馬爾地夫，choropleth 不可用 110m。

`world-atlas` 的 `country.id` 是 ISO 3166-1 numeric（字串，例如 `"404"`）。`properties.name` 是 Natural Earth 英文名，常為縮寫（例如 `Marshall Is.`、`Dominican Rep.`）。

## 必處理別名

- 中国（來源名：中華人民共和国） → China / CHN / 156
- ミクロネシア → Micronesia / FSM / 583
- ドミニカ → Dominica / DMA / 212
- ドミニカ共和国 → Dominican Republic / DOM / 214
- 南アフリカ共和国 → South Africa / ZAF / 710
- 東ティモール → Timor-Leste / TLS / 626
- セントビンセント → Saint Vincent and the Grenadines / VCT / 670
- ジョージア → Georgia / GEO / 268
- マーシャル → Marshall Islands / MHL / 584
- ソロモン → Solomon Islands / SLB / 090
- セントルシア → Saint Lucia / LCA / 662
- コートジボワール → Côte d'Ivoire / CIV / 384
- エスワティニ → Eswatini / SWZ / 748

日本原點：lat 35.6762, lng 139.6503。

## 地區（官方 9 類 → 繁中）

- 大洋州地域 → 大洋洲
- 北米中南米地域 → 中南美
- 中東地域 → 中東
- アフリカ地域 → 非洲
- 欧州地域 → 歐洲
- 東南アジア → 東南亞
- 東アジア → 東亞
- 中央アジア → 中央亞細亞
- 南アジア → 南亞

## Gate 2

每國都有 `iso3`、`isoNumeric`、`lat`、`lng`、`nameZh`。
unmapped 清單必須為空。
每個 `isoNumeric` 都必須出現在 countries-50m.json。
對不到時列出日文國名並以非 0 結束，不可靜默丟棄。
