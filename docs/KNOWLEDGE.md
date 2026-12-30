# ch-strom-gemeinde — 專案知識庫 (KNOWLEDGE)

## 🎯 願景、憲法與真人原話
- 打造瑞士 2026 ElCom 市鎮電價（4 結構＋獨立電表費＋8.1% MwSt）與新制 `EnG Art. 15 Abs. 1bis / EnV Art. 12 Abs. 1bis` 太陽能最低保底回饋的 100% 離線精算工具（`M02` 能源帳單家族）。
- 嚴守 R266 防線：純 `BigInt` 整數 Rappen 運算（零浮點）、所有衍生欄位與 `traceRuleVal` 原子撤回、預設拒絕分享隱私（`privacy.share: "none"`＋手動勾選 `#shareIncludeScenarioBtn`）。

## 💡 給人看的技術真相與決策依據
- **Netznutzung 已內含 Stromreserve（避免重複計費）**：依 ElCom（`elcom.admin.ch/de/tarif-und-produktstrukturen`）與 Swissgrid，電網費（中位數 `10.75 Rp./kWh`）已包含 `0.41 Rp./kWh` 冬季備用電力費（Stromreserve）、SDL 及 `0.05 Rp./kWh` solidarisierte Kosten；僅聯邦 Netzzuschlag（`2.30 Rp./kWh`, Art. 35 EnG）外加，H4 預設年費為 `CHF 1'352.98`（淨單價 `27.81 Rp./kWh`）。
- **ElCom 官方家庭代碼**：依 ElCom 2026 Tarifdeklaration p.6：`H2 = 2'500 kWh`、`H4 = 4'500 kWh`、`H8 = 7'500 kWh`、`H7 = 13'000 kWh`（`H6` 為 25'000 kWh）。
- **BFE 3 位小數參考價**：BFE 季度參考市場價精確至 3 位小數（如 Q1 2026 `10.266 Rp./kWh`、Q2 2026 `3.896 Rp./kWh`），底層以 milli-Rappen（`mRp`, scale 3）精算。

## ⭐ 核心決策與踩坑解法
- `[de, en]` 雙語介面，並附完整 18 語 `tools/directory-names.json`。
- `computeSwissStrom()` 對外 descriptor 鍵（如 `energyRp: 12`）與字串 `"12.00"` 採統一主單位口徑，內部縮放整數僅保留於內部 state key。

## 📥 近期收件區
- `v001 · Beta` 完成 Codex R1 4 P1 + 3 P2 全數修繕，待 R2 複驗。
