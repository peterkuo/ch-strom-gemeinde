# LAW-SPEC — `ch-strom-gemeinde` (`Switzerland` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ch-strom-gemeinde`
- **Primary Model / Region**: `M02` · `CH` (`timeZone`: `Europe/Zurich`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `DRAFT`（獨立雙核通過後改為 `R0-VERIFIED` · Checked At: `2026-12-31`）
- **Rule pin**: CH.STROM_PV.2026.v1 / entitlement (§3.1), payment (§3.2), exclusions (§3.3). Require matching LAW_META, service, dates and primary evidence before use. Offline parameter snapshot SHA-256 (UTF-8, no newline) `f79603d24eaf585072491073b268cd04e874e66cb9da014c0d4b21d1d413e84b` over `CH.STROM_PV.2026.v1|2026|H4:4500|Rp:12.11,10.75,1,2.3|meterCHF:74.4|reserve:0.41|solid:0.05|VAT:8.1%|PVQ1:10.266|PVQ2:3.896|PVQ3:8.540|Q4:pending|P<30:6|30<=P<150:self180/P,full6.2|150+:market`.
- **Review**: Independent checks reproduced the five examples within the available scope. Q4 remains unverified. Swiss residential ground supply, synthetic municipal comparator and quarterly solar fallback. Confirm municipality, product, generation capacity, self-consumption, contract, meter and tax treatment. Recheck BFE quarterly publications and the next regime before extending past December.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | ElCom tariff release for 2026, 9 September 2025, H4 component medians | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.admin.ch/de/newnsb/8nuE_fvwnfqCu8OHNOwKu` |
| S2 | ElCom tariff declaration instructions, household definitions pp. 5–6 | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.elcom.admin.ch/dam/elcom/de/dokumente/2024/wegleitung-tarifdeklaration.pdf.download.pdf/Wegleitung%20zur%20Tarifdeklaration.pdf` |
| S3 | Swissgrid historical tariff table, 2026 column, reserve and solidarity | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.swissgrid.ch/dam/swissgrid/customers/topics/tariffs/Tabelle-Tarife-de.pdf` |
| S4 | Federal Tax Administration ESTV, normal VAT rate since 2024 | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz` |
| S5 | ElCom FAQ on EnG art. 15(1–2,4), EnV arts. 10, 12(1bis), 13, update 10 February 2026 | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.elcom.admin.ch/dam/de/sd-web/weRgj22ICsTE/FAQ%20ES2050%20ab%20Mantelerlass_Update%20vom%2010.02.2026.pdf` |
| S6 | BFE EnFV art. 15 PV reference price publication, quarterly CHF/MWh | `2026-01-01` – `2026-09-30` | `in-force` | `https://pubdb.bfe.admin.ch/de/publication/download/11515` |
| S7 | BFE official quarterly release dates and 2026 period for harmonised price | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.bfe.admin.ch/de/referenz-marktpreise` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

S1–S4. H4 medians are independent statistics, not binding municipal prices. Energy 12.11, grid 10.75, municipality 1.00 and national surcharge 2.30 Rp/kWh. Separate metering CHF 74.40/year. The reference grid amount is treated as inclusive of upstream charges, including reserve 0.41 and socialised costs 0.05 Rp/kWh. Do not add these again. Standard VAT 8.1%. Published all-in tariff median 27.7 Rp/kWh and CHF 1,247/year is a separate statistic, not a sum of independently selected medians.

| ElCom household | H1 | H2 | H3 | H4 | H5 | H6 | H7 | H8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| kWh/year | 1600 | 2500 | 4500 | 4500 | 7500 | 25000 | 13000 | 7500 |

S5, FAQ on minimum remuneration and Article 15 EnG (2026 version). For fallback solar remuneration, use installed generator capacity P in kW and actual exported energy. All floor amounts below in Rp/kWh.

| Plant size | With own use | Without own use |
|---|---:|---:|
| 0 < P < 30 | 6 | 6 |
| 30 ≤ P < 150 | 180 / P | 6.2 |
| P ≥ 150, if eligible | no minimum | no minimum |

S6–S7. Swiss quarterly PV reference prices excluding VAT. Convert CHF/MWh to Rp/kWh by dividing by 10.

| Delivery quarter | CHF/MWh | Rp/kWh |
|---|---:|---:|
| 2026 Q1 | 102.66 | 10.266 |
| 2026 Q2 | 38.96 | 3.896 |
| 2026 Q3 | 85.40 | 8.540 |
| 2026 Q4 | pending 15 January 2027, noon | unknown |

### 3.2 Formula, Calculation Order & Statutory Rounding

- **Statutory rules**. If no price is agreed, determine each quarter's rate as the greater of reference and applicable minimum, or just reference without a minimum. Multiply that rate by the quarter's exported kWh / 100 for CHF. Sum quarter amounts. Applying the floor to a single annual average may change the answer. Use the PV quarter column directly, never the unweighted average of monthly rates. Retain the fraction 180/P before comparison.
- **Product assumptions**. With flat net input rates, one taxable meter and all entered amounts subject to standard VAT, annual import CHF = [annual kWh × sum of four Rp/kWh charges / 100 + annual meter CHF] × 1.081. For examples, round final amounts half up to CHF 0.01, no statutory invoice or cash rounding inferred. Private non-VAT-registered producer, no certificates or other premium. Compare export credit separately from import VAT.

### 3.3 Eligibility, Exceptions & Exclusions

S5. Agreed remuneration takes priority. Check the local operator's obligation, which requires capacity ≤3 MW **or** annual production less own use ≤5,000 MWh, and no simultaneous participation in EnG art. 19 support. No statutory minimum for capacity of exactly 150 kW. Changing from third-party sales to mandatory purchase requires advance notice at least one month before quarter end. Distinguish self-consumption from full export. H profiles describe consumption, not plant capacity or production. No regulated universal municipal rate, multifamily allocation, time-varying tariff, business VAT, additional HKN remuneration or 2027 fallback assumed.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (H4, no PV)**. 4,500 × (12.11 + 10.75 + 1.00 + 2.30) / 100 + 74.40 = CHF 1,251.60. VAT 101.3796 → **CHF 1,352.98**.
2. **Case 2 (29 kW, Q1 2026)**. Export 1,000 kWh. max(10.266, 6) × 1000 / 100 = **CHF 102.66**. For H2 the import estimate is (2500 × 0.2616 + 74.40) × 1.081 → **CHF 787.40**.
3. **Case 3 (30 kW, Q2)**. Export 1,000 kWh. Full feed-in max(3.896, 6.2) × 10 = **CHF 62.00**. With own use, max(3.896, 180/30) × 10 = **CHF 60.00**.
4. **Case 4 (60 kW, Q2)**. Export 1,000 kWh. Own use max(3.896, 3) × 10 = **CHF 38.96**. Full feed-in max(3.896, 6.2) × 10 = **CHF 62.00**.
5. **Case 5 (150 kW, Q2 and Q3)**. No floor. Export 1,000 kWh each quarter → CHF 38.96 + CHF 85.40 = **CHF 124.36**. H7 gross import estimate (13000 × 0.2616 + 74.40) × 1.081 → **CHF 3,756.69**.

---

## 5. Uncertainties & Open Questions

- Q4 official rate pending. A constant-price annual example cannot establish an actual full-year settlement. Municipality-specific effective rates, meter and VAT scope need an operator tariff sheet.

- **BLOCKED for the full 2026 reference-price audit. Verified only the supported calculations with available inputs**. After initial DRAFT validation, compared calc.js and tools/calculator-kit/descriptor.json. S1's component inputs, separate meter fee, surcharge, 2026 reserve memo, standard VAT, selectable PV minimums and 2026 rule window agree. The editable 5.500 Rp/kWh starting reference is a scenario value, not a certified quarterly BFE price.
- computeSwissStrom returned H4 135298, H2 78740, H8 220135 and H7 375669 Rappen before PV. Isolated 1,000 kWh exports at the §4 prices returned 10266 for Q1 below 30 kW, 6200 for each Q2 full-feed-in case at 30 and 60 kW, and 3896 plus 8540 in separate Q2 and Q3 runs at 150 kW. Q2 below 30 kW returned 6000. 2026-01-01 and 2026-12-31 accepted, adjacent outside dates blocked.
- The 30–<150 kW self-consumption results in cases 3–4 are reference-only. The selector explicitly limits that middle band to full export, and explains the separate 180/P rule in text. No own-use capacity field exists and an unsupported tier is rejected. Do not substitute the full-export tier, which would overstate case 4 by CHF 23.04. The annual single-price simplification is disclosed. It does not implement automatic quarterly settlement or eligibility screening.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | 2026 residential tariffs | `verified-enacted-in-force` | S1–S7 | Recorded official rates for independent review. |
| `2026-12-31` | Component sum differs from the national overall median | `misread-or-false-alarm` | S1, S4 | Independent component medians plus scenario VAT reproduce case 1. |
| `2026-12-31` | 30–<150 kW own-use floor versus full export | `misread-or-false-alarm` | S5 FAQ 1.6 | Distinct formula disclosed. Restricted selectable scope recorded. |
| `2026-12-31` | Q4 2026 actual price | `insufficient-evidence` | S6–S7 | Wait for BFE publication on 15 January 2027. No estimate promoted to a legal price. |
