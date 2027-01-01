# ch-strom-gemeinde — 交接文件 (HANDOFF)

- **版本**：`v003 · Beta`（自 `v002` 依 MAINT-0101 Inbox #659 升級；`(A)` 類硬法規地區限定，`data-region="CH"`，`CH-National`，`Europe/Zurich`，`CHF`）
- **生效視窗**：`2027-01-01` – `2027-12-31`（`reviewDue`: `2028-01-01`）；歷史 `ch-elcom-2026`（`2026-01-01` – `2026-12-31`）獨立保留、不回填 2027 數值
- **R0 規格狀態**：`docs/LAW-SPEC.md` 已升級為 `R0-VERIFIED`（`2027-01-01` 一次官方法源查核通過，6 筆獨立手算算例＋21 筆 Oracles 全數吻合）
- **發布狀態**：已完成本機修繕、全套本機自動化驗收與本機 `git commit`（**未執行 `git push`、未發布 Pages、未送 `directory-queue`**）。**待 Codex ThinkTank-2 / Maintenance Control / Independent Verification Center 獨立複驗（未自簽 Codex 獨立驗收）。**
- **測試範圍矩陣**：[tools/test-profile.json](../tools/test-profile.json)（`confirmed`）

## 核心功能與 2027（對比 2026）官方參數依據
1. **ElCom 2027 四結構＋獨立電表費（2026-09-08 新聞稿「Leicht sinkende Strompreise 2027」& `strompreis.elcom.admin.ch`）**：
   - 全國 H4 家庭（4'500 kWh/年）總中位數：`26.5 Rp./kWh` exkl. MwSt（~`CHF 1'194/年`，較 2026 年 `27.7 Rp./kWh` 降約 4%）。
   - 2027 各項中位數預設值（皆可自由編輯）：能源 `11.35 Rp./kWh`（2026: `12.11`）、電網 Netznutzung `10.94 Rp./kWh`（2026: `10.75`；**已內含** Swissgrid 2027 `0.17 Rp./kWh` Stromreserve、`0.19 Rp./kWh` SDL 與 `0.19 Rp./kWh` solidarisierte Kosten = `0.55 Rp./kWh`，絕不重複加計）、市鎮費 `1.00 Rp./kWh`、獨立電表費（Messtarif）`CHF 78.48/年`（2026: `CHF 74.40/年`）。
   - 官方 ElCom 家庭情境預設：`H2`（2'500 kWh = `CHF 776.41/年`）、`H4`（4'500 kWh，2027 預設 = **`CHF 1'329.66/年`**；2026 歷史規則仍維持 `CHF 1'352.98/年`）、`H8`（7'500 kWh + 示範性 PV 2'500 kWh = `CHF 2'009.55/年`）、`H7`（13'000 kWh + 示範性 PV 4'500 kWh = `CHF 3'411.00/年`）。
2. **2027 聯邦 Netzzuschlag 與 8.1% 增值稅（不變）**：
   - 聯邦 Netzzuschlag（Art. 35 EnG）：`2.30 Rp./kWh`；瑞士標準增值稅（ESTV MWSTG）：`8.1% MwSt`（精確 1 Rappen `CHF 0.01` `HALF_UP`）。
3. **2027 屋頂太陽能回饋與法定最低保底（`EnG Art. 15 Abs. 1bis / EnV Art. 12a`，2027-01-01 生效）**：
   - 2027 起智慧電表（Smart Meter）法定預設改採「15 分鐘（Viertelstunden）Day-Ahead 現貨價」（無智慧電表舊案於 2027 過渡期沿用季均參考價；2026 歷史規則維持季均參考價）。
   - 法定最低保底於 `EnV Art. 12a` 採「季末差額補貼」（依 BFE 季度 `Referenz-Marktpreis`）：`< 30 kW` = `6.00 Rp./kWh`、`30–<150 kW` 全額賣電（Volleinspeiser）= `6.20 Rp./kWh`、`≥ 150 kW` = 無保底（`30–<150 kW` 含自發自用 `180 ÷ P Rp./kWh` 於說明揭露）。
   - **BFE Q4 2026 參考市場價待公布揭露**：依 BFE 公告時程（`bfe.admin.ch/de/referenz-marktpreise`），Q4 2026 訂於 `2027-01-15` 12:00 CET 公布，截至 `2027-01-01` 尚未正式發布，本案不猜測並明確揭露（已公布：Q1 2026 `10.266`、Q2 `3.896`、Q3 `8.540 Rp./kWh`）。

## 歷史稽核紀錄
- `v001` Codex R2 Audit: PASS (96/100, 0 P0 / 0 P1) — 2026 baseline.
- `v003` MAINT-0101 (2027-01-01): Local remediation complete (`check-law-spec --require-r0-verified`, `verify-calc-app` 21/21 Oracles + 8/8 R230 probes + `verify.mjs`, `stability-lint --strict` 0/0, `stability-smoke` 8/8). Pending Codex independent re-verification.
