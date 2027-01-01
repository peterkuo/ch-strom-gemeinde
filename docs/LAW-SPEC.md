# LAW-SPEC — `ch-strom-gemeinde` (`Switzerland` `2027` + Historical `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ch-strom-gemeinde`
- **Primary Model / Region**: `M02` · `CH` (`timeZone`: `Europe/Zurich`)
- **Active Law Window**: `2027-01-01` to `2027-12-31` (`reviewDue`: `2028-01-01`; historical `ch-elcom-2026` preserved separately for `2026-01-01` to `2026-12-31`)
- **R0 Status**: `R0-VERIFIED`（獨立雙核通過 · Checked At: `2027-01-01`）
- **Rule pin**: `CH.STROM_PV.2027.v1` (with `CH.STROM_PV.2026.v1` preserved separately without backfilling). Offline parameter snapshot SHA-256 (UTF-8, no newline) `a613c73399d61f4393234e3de2f278c9aff33e9e912eb12f33b6d68701e11cad` over `CH.STROM_PV.2027.v1|2027|H4:4500|Rp:11.35,10.94,1,2.3|meterCHF:78.48|reserve:0.17|sdl:0.19|solid:0.19|VAT:8.1%|PV2026Q1:10.266|PV2026Q2:3.896|PV2026Q3:8.540|PV2026Q4:due2027-01-15|P<30:6|30<=P<150:self180/P,full6.2|150+:market`.
- **Review**: Primary sources verified on `2027-01-01` for ElCom 2027 national medians (8 September 2026 release), Swissgrid 2027 tariffs (17 March 2026 release), Art. 35 EnG Netzzuschlag, ESTV 8.1% VAT, and EnG Art. 15 Abs. 1bis / EnV Art. 12a (2027 quarter-hourly spot market transition with quarterly BFE difference premium floor). Independent hand calculations reproduce all 2027 and historical 2026 spot checks. BFE Q4 2026 PV reference market price is officially scheduled for `2027-01-15` 12:00 CET and is disclosed as pending in scope without estimation.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | ElCom press release „Leicht sinkende Strompreise 2027“ (8 September 2026) & municipal tariff portal (`strompreis.elcom.admin.ch`) | `2027-01-01` – `2027-12-31` | `in-force` | `https://www.strompreis.elcom.admin.ch/` |
| S2 | ElCom tariff release for 2026 (9 September 2025), H4 component medians (historical) | `2026-01-01` – `2026-12-31` | `historical` | `https://www.admin.ch/de/newnsb/8nuE_fvwnfqCu8OHNOwKu` |
| S3 | ElCom tariff declaration instructions, household profile definitions H1–H8 pp. 5–6 | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.elcom.admin.ch/dam/elcom/de/dokumente/2024/wegleitung-tarifdeklaration.pdf.download.pdf/Wegleitung%20zur%20Tarifdeklaration.pdf` |
| S4 | Swissgrid tariff release & historical tariff table (17 March 2026): 2026 & 2027 columns for Stromreserve, SDL, and solidarisierte Kosten | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.swissgrid.ch/dam/swissgrid/customers/topics/tariffs/Tabelle-Tarife-de.pdf` |
| S5 | Federal Tax Administration (ESTV), Swiss VAT normal rate 8.1% (MWSTG, unchanged 2024–2027) | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz` |
| S6 | Energieverordnung (EnV, SR 730.01) Art. 12 / Art. 12a & EnG Art. 15 Abs. 1bis (Mantelerlass PV minimum remuneration & 2027 quarter-hourly spot transition) | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.fedlex.admin.ch/eli/cc/2017/763/de` |
| S7 | ElCom FAQ on EnG art. 15(1–2,4), EnV arts. 10, 12(1bis), 12a, 13 (Mantelerlass update) | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.elcom.admin.ch/dam/de/sd-web/weRgj22ICsTE/FAQ%20ES2050%20ab%20Mantelerlass_Update%20vom%2010.02.2026.pdf` |
| S8 | BFE official PV reference market price publications & quarterly release schedule (Q4 2026 due `2027-01-15` 12:00 CET) | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.bfe.admin.ch/de/referenz-marktpreise` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (2026 Historical vs 2027 Active — Strictly Separated)

S1–S5. ElCom H4 medians are independent national statistics across ~580 Swiss DSOs, not binding municipal prices. Published all-in H4 tariff medians (`27.7 Rp./kWh` / `CHF 1,247/yr` in 2026; `26.5 Rp./kWh` / `CHF 1,194/yr` in 2027, excl. VAT) are separate statistics, not algebraic sums of independently selected component medians. The published Grid Usage (`Netznutzung`) component **already includes** upstream Swissgrid charges (Stromreserve, SDL, and solidarisierte Kosten); never add Swissgrid charges on top of Grid Usage.

| Parameter (H4 4,500 kWh benchmark, excl. VAT) | `ch-elcom-2026` (`2026-01-01` – `2026-12-31`) | `ch-elcom-2027` (`2027-01-01` – `2027-12-31`) |
|---|---:|---:|
| Energy (`Energie`) median | `12.11 Rp./kWh` | `11.35 Rp./kWh` |
| Grid Usage (`Netznutzung`) median (incl. Swissgrid) | `10.75 Rp./kWh` | `10.94 Rp./kWh` |
| — memo: Swissgrid Stromreserve (included in Grid) | `0.41 Rp./kWh` | `0.17 Rp./kWh` |
| — memo: Swissgrid SDL (included in Grid) | `0.27 Rp./kWh` | `0.19 Rp./kWh` |
| — memo: Swissgrid solidarisierte Kosten (included in Grid) | `0.05 Rp./kWh` | `0.19 Rp./kWh` |
| Municipal Levies (`Abgaben an Gemeinwesen`) median | `1.00 Rp./kWh` | `1.00 Rp./kWh` |
| Federal Grid Surcharge (`Netzzuschlag`, Art. 35 EnG) | `2.30 Rp./kWh` | `2.30 Rp./kWh` |
| Unbundled Metering Fee (`Messtarif` / `Messentgelt`) median | `CHF 74.40/yr` (~`1.65 Rp./kWh`) | `CHF 78.48/yr` (~`1.74 Rp./kWh`) |
| Standard Swiss VAT (`MwSt`, ESTV) | `8.1%` | `8.1%` |

Official ElCom household consumption profiles (S3, pp. 5–6):

| ElCom household | H1 | H2 | H3 | H4 | H5 | H6 | H7 | H8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| kWh/year | 1600 | 2500 | 4500 | 4500 | 7500 | 25000 | 13000 | 7500 |

Statutory PV minimum remuneration floors (S6–S7; `EnV Art. 12 Abs. 1bis` in 2026, `EnV Art. 12a` in 2027, Rp./kWh):

| Plant size `P` (kW) | With own use (`Eigenverbrauch`) | Without own use (`Volleinspeiser`) |
|---|---:|---:|
| `0 < P < 30` | `6.00` | `6.00` |
| `30 ≤ P < 150` | `180 / P` (disclosed in scope) | `6.20` |
| `P ≥ 150` | no statutory minimum | no statutory minimum |

BFE quarterly PV reference market prices excl. VAT (`CHF/MWh ÷ 10 = Rp./kWh`, S8):
- **2026 Q1**: `102.66 CHF/MWh` (`10.266 Rp./kWh`)
- **2026 Q2**: `38.96 CHF/MWh` (`3.896 Rp./kWh`)
- **2026 Q3**: `85.40 CHF/MWh` (`8.540 Rp./kWh`)
- **2026 Q4**: officially scheduled for publication on `2027-01-15` at 12:00 CET (pending as of `2027-01-01`; user-editable 3-decimal field accepts exact published value without guessing).

### 3.2 Formula, Calculation Order & Statutory Rounding

- **Import bill formula (BigInt exact Rappen, `HALF_UP`)**:
  - `energyNet = round_half_up(annualKwh × energyCRp / 100)`
  - `gridNet = round_half_up(annualKwh × gridCRp / 100)`
  - `abgabenNet = round_half_up(annualKwh × abgabenCRp / 100)`
  - `federalNet = round_half_up(annualKwh × 230 / 100)`
  - `totalAnnualNet = energyNet + gridNet + abgabenNet + federalNet + meterFeeAnnualRappen`
  - `vatAnnual = round_half_up(totalAnnualNet × 81 / 1000)`
  - `grossTotalAnnual = totalAnnualNet + vatAnnual`
  - `grossMonthly = round_half_up(grossTotalAnnual / 12)`
- **PV feed-in credit formula (exact milli-Rappen `mRp`, scale 3, `HALF_UP`)**:
  - `effectivePvRateMRp = max(pvFloorMRp, pvRefPriceMRp)`
  - `pvCreditAnnual = round_half_up(pvExportKwh × effectivePvRateMRp / 1000)`
  - `pvFloorBonusAnnual = round_half_up(pvExportKwh × max(pvFloorMRp - pvRefPriceMRp, 0) / 1000)`
  - `netAnnualBill = grossTotalAnnual - pvCreditAnnual`
  - `netMonthlyBill = round_half_up(netAnnualBill / 12)`
- **Rounding**: Exact Swiss Rappen (`CHF 0.01`, `HALF_UP`), matching Swiss bank/QR-bill invoicing (no 5-Rappen cash rounding inferred). Private non-VAT-registered producer; PV export credit is settled excl. VAT separately from import VAT.

### 3.3 Eligibility, Exceptions & Exclusions

- **2026 vs 2027 PV Fallback Distinction (DO NOT BACKFILL)**:
  - **2026 (`ch-elcom-2026`)**: Fallback feed-in uses the quarterly harmonized BFE `Referenz-Marktpreis` (`EnV Art. 12 Abs. 1bis`), backed by the quarterly statutory floor.
  - **2027 (`ch-elcom-2027`, effective `2027-01-01`)**: Statutory fallback feed-in shifts to the **quarter-hourly (`Viertelstunden`) Day-Ahead spot market price** at the time of actual export for Smart Meter installations (existing plants without Smart Meter retain the quarterly reference price during the 2027 transition). Under `EnV Art. 12a`, the statutory minimum acts as a **quarterly difference premium** based on the BFE quarterly `Referenz-Marktpreis` (`max(floor - refPrice, 0)`), not a floor on every negative 15-minute interval. Entering a single user-editable reference price in this simulator is a simplified annual estimate and does not model 15-minute load/generation profiles or automatic quarterly settlement.
- **Scope boundaries**: Contractual feed-in agreements take priority over statutory fallback. DSO purchase obligation applies to plants `≤ 3 MW` or net annual export `≤ 5,000 MWh` not participating in Art. 19 EnG support. The middle PV tier selector explicitly models `30–<150 kW` full feed-in (`6.20 Rp./kWh`); `30–<150 kW` systems with self-consumption (`180 ÷ P Rp./kWh`) are disclosed in text and excluded from the fixed-tier selector. HT/NT time-of-use windows, power demand tariffs (`Leistungstarife`), HKN/GO certificates, and business VAT registration are excluded.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (2027 H4 4,500 kWh, no PV, `ch-elcom-2027`)**: `4,500 × (11.35 + 10.94 + 1.00 + 2.30) / 100 + 78.48` = `510.75 + 492.30 + 45.00 + 103.50 + 78.48` = `CHF 1,230.03` net; VAT `round_half_up(123003 × 81 / 1000)` = `CHF 99.63` → **`CHF 1,329.66/yr`** (`CHF 110.81/mo`, `29.55 Rp./kWh` gross, `27.33 Rp./kWh` net).
2. **Case 2 (2027 H2 2,500 kWh, no PV, `ch-elcom-2027`)**: `2,500 × 25.59 / 100 + 78.48` = `639.75 + 78.48` = `CHF 718.23` net; VAT `round_half_up(71823 × 81 / 1000)` = `CHF 58.18` → **`CHF 776.41/yr`** (`CHF 64.70/mo`, `31.06 Rp./kWh` gross).
3. **Case 3 (2027 H8 7,500 kWh + 2,500 kWh PV `< 30 kW`, `5.500 Rp.` ref price, `ch-elcom-2027`)**: Import net `7,500 × 0.2559 + 78.48` = `CHF 1,997.73`; VAT `CHF 161.82` → Gross `CHF 2,159.55`. PV floor `max(5.500, 6.000) = 6.000 Rp./kWh` → `CHF 150.00` credit (`+CHF 12.50` floor bonus) → Net bill **`CHF 2,009.55/yr`** (`CHF 167.46/mo`).
4. **Case 4 (2027 H7 13,000 kWh + 4,500 kWh PV `< 30 kW`, `5.500 Rp.` ref price, `ch-elcom-2027`)**: Import net `13,000 × 0.2559 + 78.48` = `CHF 3,405.18`; VAT `CHF 275.82` → Gross `CHF 3,681.00`. PV credit `4,500 × 6.000 / 100` = `CHF 270.00` → Net bill **`CHF 3,411.00/yr`** (`CHF 284.25/mo`).
5. **Case 5 (2027 0 kWh meter-only, `ch-elcom-2027`)**: Net `CHF 78.48`; VAT `round_half_up(7848 × 81 / 1000)` = `CHF 6.36` → Gross **`CHF 84.84/yr`** (`CHF 7.07/mo`, effective unit guarded at `0`).
6. **Case 6 (Historical 2026 H4 4,500 kWh preservation, `ch-elcom-2026`)**: `4,500 × (12.11 + 10.75 + 1.00 + 2.30) / 100 + 74.40` = `CHF 1,251.60` net; VAT `CHF 101.38` → **`CHF 1,352.98/yr`** (unchanged; 2027 tariffs never backfilled into 2026).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | 2026 residential tariffs and PV floors | `verified-enacted-in-force` | S2–S8 | Recorded 2026 official medians and PV floor rules in `ch-elcom-2026`. |
| `2026-12-31` | Component sum differs from national overall median | `misread-or-false-alarm` | S1, S2, S5 | Independent component medians plus VAT reproduce H4 spot checks; overall median is a separate statistic. |
| `2026-12-31` | 30–<150 kW own-use floor versus full export | `misread-or-false-alarm` | S6, S7 FAQ 1.6 | Distinct `180/P` formula disclosed; selector explicitly restricted to full feed-in `6.20 Rp./kWh`. |
| `2027-01-01` | 2027 ElCom H4 component medians (Energy `11.35`, Grid `10.94`, Meter `CHF 78.48/yr`), Swissgrid 2027 (`0.17` reserve, `0.19` SDL, `0.19` solid.), unchanged `2.30` Netzzuschlag & `8.1%` VAT | `verified-enacted-in-force` | S1, S4, S5 | Added separate `ch-elcom-2027` ruleSet (`2027-01-01` to `2027-12-31`, `reviewDue: 2028-01-01`), preserved `ch-elcom-2026` intact, updated defaults, presets, oracles, and UI copy. |
| `2027-01-01` | 2027 EnG Art. 15 / EnV Art. 12a quarter-hourly (`Viertelstunden`) spot fallback with quarterly BFE difference floor (`6.00` / `6.20` Rp.) | `verified-enacted-in-force` | S6, S7, S8 | Documented 2027 regime separately from 2026 in LAW-SPEC and UI copy without backfilling into 2026; retained editable annual estimate disclosure. |
| `2027-01-01` | BFE Q4 2026 PV reference market price publication schedule | `insufficient-evidence` | S8 | Officially scheduled for `2027-01-15` 12:00 CET; disclosed as pending in scope without guessing or hardcoding an unverified Q4 rate. |
