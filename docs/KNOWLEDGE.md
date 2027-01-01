# ch-strom-gemeinde — 專案知識庫 (KNOWLEDGE)

## 🎯 願景、憲法與真人原話
- 打造瑞士 ElCom 市鎮電價（4 結構＋獨立電表費＋8.1% MwSt）與 `EnG Art. 15 Abs. 1bis / EnV Art. 12a` 太陽能最低保底回饋的 100% 離線精算工具（`M02` 能源帳單家族），嚴格區隔 2026 歷史規則與 2027 現行規則，絕不將新年度費率回填覆寫舊年度。
- 嚴守 R266 防線：純 `BigInt` 整數 Rappen 運算（零浮點）、所有衍生欄位與 `traceRuleVal` 原子撤回、預設拒絕分享隱私（`privacy.share: "none"`＋手動勾選 `#shareIncludeScenarioBtn`）。

## 💡 給人看的技術真相與決策依據
- **Netznutzung 已內含 Swissgrid 費用（絕不重複計費）**：
  - 2026（`ch-elcom-2026`）：電網費中位數 `10.75 Rp./kWh` 已含 `0.41` Stromreserve + `0.27` SDL + `0.05` solidarisierte Kosten（共 `0.73 Rp.`），電表費 `CHF 74.40/年`，H4 預設年費 `CHF 1'352.98`。
  - 2027（`ch-elcom-2027`）：電網費中位數 `10.94 Rp./kWh` 已含 Swissgrid 2027（2026-03-17 公告）`0.17` Stromreserve + `0.19` SDL + `0.19` solidarisierte Kosten（共 `0.55 Rp.`），電表費 `CHF 78.48/年`，能源降為 `11.35 Rp./kWh`，H4 預設年費 `CHF 1'329.66`。
- **2026 vs 2027 PV 法規差異（不可混淆）**：
  - 2026 採季均 BFE `Referenz-Marktpreis`（`EnV Art. 12 Abs. 1bis`）；2027-01-01 起智慧電表案場改採 15 分鐘 Day-Ahead 現貨價，`EnV Art. 12a` 最低保底（`6.00` / `6.20 Rp.`）改以季度差額補貼方式運作（非每 15 分鐘負電價保底）。
  - BFE Q4 2026 參考市場價訂於 `2027-01-15` 12:00 CET 公布，在正式發布前不猜測、維持可編輯 3 位小數欄位與明確揭露。
- **ElCom 官方家庭代碼**：`H2 = 2'500 kWh`、`H4 = 4'500 kWh`、`H8 = 7'500 kWh`、`H7 = 13'000 kWh`（`H6 = 25'000 kWh`）。

## ⭐ 核心決策與踩坑解法
- `[de, en]` 雙語介面，並附完整 18 語 `tools/directory-names.json`。
- `computeSwissStrom()` 對外 descriptor 鍵（如 `energyRp: 12`）與字串 `"12.00"` 採統一主單位口徑，內部縮放整數僅保留於內部 state key。
- 多年度 `ruleSets`（`ch-elcom-2026` + `ch-elcom-2027`）由 `regional-calc.mjs --descriptor ... --oracles ... --upgrade ch-strom-gemeinde` 單源編譯產出，確保 `calc-descriptor.js` 與 lockfile 位元組 100% 一致。

## 📥 近期收件區
- `2027-01-01` (`v003`, MAINT-0101 Inbox #659)：完成 2027 一次官方法源核實、`docs/LAW-SPEC.md` 升至 `R0-VERIFIED`、新增 `ch-elcom-2027` 規則與 5 筆 2027 Oracles（共 21 筆），通過全套本機驗收，待 Codex 獨立複驗。
