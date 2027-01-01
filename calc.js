'use strict';

// Single-source-of-truth adapter delegating all Switzerland 2027 (with 2026 historical ruleset preserved)
// ElCom Municipal Electricity Tariff (Energy + Grid [incl. Swissgrid Stromreserve, SDL & solidarisierte Kosten]
// + Municipal Abgaben + Federal Netzzuschlag 2.30 Rp. + Meter Fee + 8.1% MwSt)
// and EnG Art. 15 Abs. 1bis / EnV Art. 12a (2027) / Art. 12 Abs. 1bis (2026) Solar PV Feed-In calculations
// to calculator-kit + descriptor.
const ChStromCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const CH_PARAMS = DESCRIPTOR.params.ch2027 || DESCRIPTOR.params.ch2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[DESCRIPTOR.ruleSets.length - 1];

const LAW_META = Object.freeze({
  region: 'CH',
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return day >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const PV_TIERS = Object.freeze(['lt30', 'full30to150', 'ge150']);
const MAX_ANNUAL_KWH = Number(CH_PARAMS.maxAnnualKwh);
const MAX_ENERGY_CRP = Number(CH_PARAMS.maxEnergyCRp);
const MAX_GRID_CRP = Number(CH_PARAMS.maxGridCRp);
const MAX_ABGABEN_CRP = Number(CH_PARAMS.maxAbgabenCRp);
const MAX_METER_FEE_RAPPEN = Number(CH_PARAMS.maxMeterFeeRappen);
const MAX_PV_EXPORT_KWH = Number(CH_PARAMS.maxPvExportKwh);
const MAX_PV_REF_PRICE_MRP = Number(CH_PARAMS.maxPvRefPriceMRp);
const NETZZUSCHLAG_CRP = Number(CH_PARAMS.netzzuschlagCRp);

const DEFAULT_STATE = Object.freeze({
  annualKwh: 4500,
  energyCRp: 1135,
  gridCRp: 1094,
  abgabenCRp: 100,
  meterFeeAnnualRappen: 7848,
  pvExportKwh: 0,
  pvRefPriceMRp: 5500,
  pvTier: 'lt30'
});

// Official ElCom 2027 household consumption profiles (Tarifdeklaration p.6 + ElCom 2026-09-08 release):
// H2 = 2,500 kWh, H4 = 4,500 kWh, H8 = 7,500 kWh, H7 = 13,000 kWh.
// PV export amounts on H8/H7 presets are illustrative user-editable simulation assumptions.
const PRESET_SCENARIOS = Object.freeze({
  h2: Object.freeze({
    annualKwh: 2500,
    energyCRp: 1135,
    gridCRp: 1094,
    abgabenCRp: 100,
    meterFeeAnnualRappen: 7848,
    pvExportKwh: 0,
    pvRefPriceMRp: 5500,
    pvTier: 'lt30'
  }),
  h4: Object.freeze({
    annualKwh: 4500,
    energyCRp: 1135,
    gridCRp: 1094,
    abgabenCRp: 100,
    meterFeeAnnualRappen: 7848,
    pvExportKwh: 0,
    pvRefPriceMRp: 5500,
    pvTier: 'lt30'
  }),
  h8: Object.freeze({
    annualKwh: 7500,
    energyCRp: 1135,
    gridCRp: 1094,
    abgabenCRp: 100,
    meterFeeAnnualRappen: 7848,
    pvExportKwh: 2500,
    pvRefPriceMRp: 5500,
    pvTier: 'lt30'
  }),
  h7: Object.freeze({
    annualKwh: 13000,
    energyCRp: 1135,
    gridCRp: 1094,
    abgabenCRp: 100,
    meterFeeAnnualRappen: 7848,
    pvExportKwh: 4500,
    pvRefPriceMRp: 5500,
    pvTier: 'lt30'
  })
});

function formatSwissGrouped(absNumber, digits = 2, lang = 'de') {
  const fixed = absNumber.toFixed(digits);
  const [intPart, fracPart] = fixed.split('.');
  const groupSep = lang === 'de' ? "'" : ',';
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, groupSep);
  return digits > 0 ? `${groupedInt}.${fracPart}` : groupedInt;
}

function fmtChf(n, lang = 'de') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num) * 100);
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const formatted = formatSwissGrouped(roundedMag / 100, 2, lang);
  return `${neg}CHF\u00A0${formatted}`;
}

function fmtSignedChf(n, lang = 'de') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num) * 100);
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const formatted = formatSwissGrouped(roundedMag / 100, 2, lang);
  return `${sign}CHF\u00A0${formatted}`;
}

function fmtChfRappen(rappen, lang = 'de') {
  return fmtChf(Number(rappen) / 100, lang);
}

function fmtRpFromCRp(cRp) {
  const n = Math.round(Number(cRp) || 0);
  const neg = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${neg}${whole}.${frac}\u00A0Rp./kWh`;
}

function fmtRpFromMRp(mRp) {
  const n = Math.round(Number(mRp) || 0);
  const neg = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const whole = Math.floor(abs / 1000);
  const rem = abs % 1000;
  if (rem % 10 === 0) {
    const frac2 = String(Math.floor(rem / 10)).padStart(2, '0');
    return `${neg}${whole}.${frac2}\u00A0Rp./kWh`;
  }
  const frac3 = String(rem).padStart(3, '0');
  return `${neg}${whole}.${frac3}\u00A0Rp./kWh`;
}

function fmtInt(n, lang = 'de') {
  return formatSwissGrouped(Math.abs(Math.round(Number(n) || 0)), 0, lang);
}

function formatRappenForInput(rappen) {
  return CK.formatMinorToDecimalString(BigInt(Math.round(Number(rappen) || 0)), 2, '.');
}

function formatMilliRpForInput(mRp) {
  return CK.formatMinorToDecimalString(BigInt(Math.round(Number(mRp) || 0)), 3, '.');
}

function parseStrictKwhInt(raw, { min = 0, max = MAX_ANNUAL_KWH } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseStrictDecimalN(raw, digits, { min = 0, max = MAX_METER_FEE_RAPPEN } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') && trimmed.includes('.')) {
    return { ok: false, status: 'invalid', reason: 'mixed-separators', value: null };
  }
  const decimal = trimmed.includes(',') ? ',' : '.';
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits,
    decimal,
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseStrictDecimal2(raw, opts = {}) {
  return parseStrictDecimalN(raw, 2, opts);
}

function parseStrictDecimal3(raw, opts = {}) {
  return parseStrictDecimalN(raw, 3, { min: 0, max: MAX_PV_REF_PRICE_MRP, ...opts });
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    annualKwh: clampInt(obj.annualKwh, 0, MAX_ANNUAL_KWH, DEFAULT_STATE.annualKwh),
    energyCRp: clampInt(obj.energyCRp, 0, MAX_ENERGY_CRP, DEFAULT_STATE.energyCRp),
    gridCRp: clampInt(obj.gridCRp, 0, MAX_GRID_CRP, DEFAULT_STATE.gridCRp),
    abgabenCRp: clampInt(obj.abgabenCRp, 0, MAX_ABGABEN_CRP, DEFAULT_STATE.abgabenCRp),
    meterFeeAnnualRappen: clampInt(obj.meterFeeAnnualRappen, 0, MAX_METER_FEE_RAPPEN, DEFAULT_STATE.meterFeeAnnualRappen),
    pvExportKwh: clampInt(obj.pvExportKwh, 0, MAX_PV_EXPORT_KWH, DEFAULT_STATE.pvExportKwh),
    pvRefPriceMRp: clampInt(obj.pvRefPriceMRp, 0, MAX_PV_REF_PRICE_MRP, DEFAULT_STATE.pvRefPriceMRp),
    pvTier: PV_TIERS.includes(obj.pvTier) ? obj.pvTier : DEFAULT_STATE.pvTier
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.annualKwh === p.annualKwh &&
      st.energyCRp === p.energyCRp &&
      st.gridCRp === p.gridCRp &&
      st.abgabenCRp === p.abgabenCRp &&
      st.meterFeeAnnualRappen === p.meterFeeAnnualRappen &&
      st.pvExportKwh === p.pvExportKwh &&
      st.pvRefPriceMRp === p.pvRefPriceMRp &&
      st.pvTier === p.pvTier
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    kwh: String(s.annualKwh),
    en: String(s.energyCRp),
    gr: String(s.gridCRp),
    ab: String(s.abgabenCRp),
    mf: String(s.meterFeeAnnualRappen),
    pv: String(s.pvExportKwh),
    prm: String(s.pvRefPriceMRp),
    pt: s.pvTier
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('kwh') && !p.has('en') && !p.has('pv')) return null;

    const pt = p.get('pt') ?? DEFAULT_STATE.pvTier;
    if (!PV_TIERS.includes(pt)) return null;

    const parseBoundedInt = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const kwh = parseBoundedInt('kwh', 0, MAX_ANNUAL_KWH, DEFAULT_STATE.annualKwh);
    const en = parseBoundedInt('en', 0, MAX_ENERGY_CRP, DEFAULT_STATE.energyCRp);
    const gr = parseBoundedInt('gr', 0, MAX_GRID_CRP, DEFAULT_STATE.gridCRp);
    const ab = parseBoundedInt('ab', 0, MAX_ABGABEN_CRP, DEFAULT_STATE.abgabenCRp);
    const mf = parseBoundedInt('mf', 0, MAX_METER_FEE_RAPPEN, DEFAULT_STATE.meterFeeAnnualRappen);
    const pv = parseBoundedInt('pv', 0, MAX_PV_EXPORT_KWH, DEFAULT_STATE.pvExportKwh);
    const prm = parseBoundedInt('prm', 0, MAX_PV_REF_PRICE_MRP, DEFAULT_STATE.pvRefPriceMRp);

    if ([kwh, en, gr, ab, mf, pv, prm].some(x => x === null)) return null;

    return normalizeStateRuntime({
      annualKwh: kwh,
      energyCRp: en,
      gridCRp: gr,
      abgabenCRp: ab,
      meterFeeAnnualRappen: mf,
      pvExportKwh: pv,
      pvRefPriceMRp: prm,
      pvTier: pt
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'annualKwh', descKey: 'annualKwh', domId: 'annualKwhInput', kind: 'int', digits: 0, min: 0, max: MAX_ANNUAL_KWH },
  { stateKey: 'energyCRp', descKey: 'energyRp', domId: 'energyRpInput', kind: 'rp2', digits: 2, min: 0, max: MAX_ENERGY_CRP },
  { stateKey: 'gridCRp', descKey: 'gridRp', domId: 'gridRpInput', kind: 'rp2', digits: 2, min: 0, max: MAX_GRID_CRP },
  { stateKey: 'abgabenCRp', descKey: 'abgabenRp', domId: 'abgabenRpInput', kind: 'rp2', digits: 2, min: 0, max: MAX_ABGABEN_CRP },
  { stateKey: 'meterFeeAnnualRappen', descKey: 'meterFeeAnnualChf', domId: 'meterFeeInput', kind: 'chf2', digits: 2, min: 0, max: MAX_METER_FEE_RAPPEN },
  { stateKey: 'pvExportKwh', descKey: 'pvExportKwh', domId: 'pvExportKwhInput', kind: 'int', digits: 0, min: 0, max: MAX_PV_EXPORT_KWH },
  { stateKey: 'pvRefPriceMRp', descKey: 'pvRefPriceRp', domId: 'pvRefPriceInput', kind: 'rp3', digits: 3, min: 0, max: MAX_PV_REF_PRICE_MRP }
]);

function parseByFieldSpec(raw, fSpec) {
  if (fSpec.digits === 0) return parseStrictKwhInt(raw, { min: fSpec.min, max: fSpec.max });
  if (fSpec.digits === 3) return parseStrictDecimal3(raw, { min: fSpec.min, max: fSpec.max });
  return parseStrictDecimal2(raw, { min: fSpec.min, max: fSpec.max });
}

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    variableNetUnitCRp: intOut('variableNetUnitCRp'),
    energyAnnualNetRappen: intOut('energyAnnualNetRappen'),
    gridAnnualNetRappen: intOut('gridAnnualNetRappen'),
    abgabenAnnualNetRappen: intOut('abgabenAnnualNetRappen'),
    federalAnnualNetRappen: intOut('federalAnnualNetRappen'),
    meterAnnualNetRappen: intOut('meterAnnualNetRappen'),
    totalAnnualNetRappen: intOut('totalAnnualNetRappen'),
    vatAnnualRappen: intOut('vatAnnualRappen'),
    grossTotalAnnualRappen: intOut('grossTotalAnnualRappen'),
    grossMonthlyRappen: intOut('grossMonthlyRappen'),
    hasConsumption: Boolean(out.hasConsumption),
    effectiveNetUnitCRp: intOut('effectiveNetUnitCRp'),
    effectiveGrossUnitCRp: intOut('effectiveGrossUnitCRp'),
    pvFloorMRp: intOut('pvFloorMRp'),
    effectivePvRateMRp: intOut('effectivePvRateMRp'),
    pvFloorActive: Boolean(out.pvFloorActive),
    pvCreditAnnualRappen: intOut('pvCreditAnnualRappen'),
    pvFloorBonusAnnualRappen: intOut('pvFloorBonusAnnualRappen'),
    netAnnualBillRappen: intOut('netAnnualBillRappen'),
    netMonthlyBillRappen: intOut('netMonthlyBillRappen'),
    billStatusCode: intOut('billStatusCode')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const pvTier = PV_TIERS.includes(state.pvTier) ? state.pvTier : DEFAULT_STATE.pvTier;
  const cleanRuntime = { ...normalizeStateRuntime(state), pvTier };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = parseByFieldSpec(rawDraft, fSpec);
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: fSpec.kind,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    annualKwh: String(cleanRuntime.annualKwh),
    energyRp: CK.formatMinorToDecimalString(BigInt(cleanRuntime.energyCRp), 2, '.'),
    gridRp: CK.formatMinorToDecimalString(BigInt(cleanRuntime.gridCRp), 2, '.'),
    abgabenRp: CK.formatMinorToDecimalString(BigInt(cleanRuntime.abgabenCRp), 2, '.'),
    meterFeeAnnualChf: CK.formatMinorToDecimalString(BigInt(cleanRuntime.meterFeeAnnualRappen), 2, '.'),
    pvExportKwh: String(cleanRuntime.pvExportKwh),
    pvRefPriceRp: CK.formatMinorToDecimalString(BigInt(cleanRuntime.pvRefPriceMRp), 3, '.'),
    pvTier: cleanRuntime.pvTier
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeSwissStrom(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const pvTier = src.pvTier !== undefined ? src.pvTier : DEFAULT_STATE.pvTier;
  if (!PV_TIERS.includes(pvTier)) {
    return { ok: false, status: 'invalid', errorField: 'pvTier', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, pvTier };
  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const hasDesc = Object.hasOwn(src, fSpec.descKey) && fSpec.descKey !== fSpec.stateKey;
    const rawVal = hasDesc ? src[fSpec.descKey] : src[fSpec.stateKey];
    if (rawVal === undefined) continue;

    if (typeof rawVal === 'string') {
      const parsed = parseByFieldSpec(rawVal, fSpec);
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.descKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isFinite(rawVal)) {
        return { ok: false, status: 'invalid', errorField: hasDesc ? fSpec.descKey : fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      // P2-01: Descriptor keys (e.g. energyRp: 12) use natural major units (same as "12.00"),
      // while internal scaled keys (e.g. energyCRp: 1200) use exact scaled minor integers.
      if (hasDesc && fSpec.digits > 0) {
        const parsed = parseByFieldSpec(String(rawVal), fSpec);
        if (!parsed.ok) {
          return { ok: false, status: parsed.status, errorField: fSpec.descKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
        }
        runtimePatch[fSpec.stateKey] = parsed.value;
      } else {
        if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
          return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
        }
        runtimePatch[fSpec.stateKey] = rawVal;
      }
    } else {
      return { ok: false, status: 'invalid', errorField: hasDesc ? fSpec.descKey : fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  PV_TIERS,
  MAX_ANNUAL_KWH,
  MAX_ENERGY_CRP,
  MAX_GRID_CRP,
  MAX_ABGABEN_CRP,
  MAX_METER_FEE_RAPPEN,
  MAX_PV_EXPORT_KWH,
  MAX_PV_REF_PRICE_MRP,
  NETZZUSCHLAG_CRP,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  fmtChf,
  fmtSignedChf,
  fmtChfRappen,
  fmtRpFromCRp,
  fmtRpFromMRp,
  fmtInt,
  formatRappenForInput,
  formatMilliRpForInput,
  parseStrictKwhInt,
  parseStrictDecimal2,
  parseStrictDecimal3,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeSwissStrom
});
})();

if (typeof module !== 'undefined') {
  module.exports = ChStromCalc;
}
