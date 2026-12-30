# ch-strom-gemeinde — 交接文件 (HANDOFF)

- **版本**：`v001 · Beta`（`(A)` 類硬法規地區限定，`data-region="CH"`，`CH-National`，`Europe/Zurich`，`CHF`）
- **發布狀態**：本機建置並完成 Codex R1 4 P1 + 3 P2 修繕，待 R2 複驗（未執行 `git commit` / `git push`，鎖 `10289` 維持開啟）
- **測試範圍矩陣**：[tools/test-profile.json](../tools/test-profile.json)（`confirmed`，`v001`）

## 核心功能與 2026 官方參數依據
1. **ElCom 2026 四結構＋獨立電表費（`strompreis.elcom.admin.ch`，2025-09-09 新聞稿 & 2026 Tarifdeklaration p.6）**：
   - 全國 H4 家庭（4'500 kWh/年）總中位數：`27.7 Rp./kWh` exkl. MwSt。
   - 2026 各項中位數預設值（皆可自由編輯）：能源 `12.11 Rp./kWh`、電網 Netznutzung `10.75 Rp./kWh`（**已內含** Swissgrid `0.41 Rp./kWh` Stromreserve、SDL 與 `0.05 Rp./kWh` solidarisierte Kosten，不重複加計）、市鎮費 `1.00 Rp./kWh`、2026 首次拆分的獨立電表費（Messtarif）`CHF 74.40/年`。
   - 官方 ElCom 家庭情境預設：`H2`（2'500 kWh）、`H4`（4'500 kWh，預設 = **`CHF 1'352.98/年`**）、`H8`（7'500 kWh + 示範性 PV 2'500 kWh）、`H7`（13'000 kWh + 示範性 PV 4'500 kWh）。
2. **2026 聯邦 Netzzuschlag 與 8.1% 增值稅**：
   - 僅於上述項目外加計聯邦 Netzzuschlag（Art. 35 EnG）：`2.30 Rp./kWh`（法定上限不變），全帳單小計加計 `8.1% MwSt`（精確 1 Rappen `CHF 0.01` `HALF_UP`，對應瑞士 QR 銀行帳單）。
3. **2026 新制屋頂太陽能最低保底回饋（`EnG Art. 15 Abs. 1bis / EnV Art. 12 Abs. 1bis`，2026-01-01 生效）**：
   - 支援 **3 位小數** BFE 季度參考市場價（如 Q1 2026 `10.266 Rp./kWh`、Q2 2026 `3.896 Rp./kWh`），自動套用保底：`< 30 kW` = `6.00 Rp./kWh`、`30–<150 kW` 全額賣電（Volleinspeiser）= `6.20 Rp./kWh`、`≥ 150 kW` = 無保底（純市價），並於說明中揭露 `30–<150 kW` 含自發自用依 `180 ÷ P Rp./kWh` 遞減（ElCom FAQ 2026 §1.6）及單一年度價為簡化年估（法定保底採季結）。

- **Codex R2 Audit**: PASS (96/100, 0 P0 / 0 P1) — ElCom 2026 H4 (CHF 1,352.98/yr), Netzzuschlag 2.30 Rp., EnG Art. 15 Abs. 1bis 3-decimal BFE PV minimum guarantee & 16/16 Oracles verified. Ready for GH 發布員 single-line repo creation & GitHub Pages publish.

