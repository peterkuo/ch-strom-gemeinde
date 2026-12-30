'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const stromCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof ChStromCalc !== 'undefined' ? ChStromCalc : null);

if (!stromCalcMod) {
  throw new Error('ChStromCalc (calc.js) must be loaded before app.js');
}

const {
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
  evaluateRuntimeWithDrafts
} = stromCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266: Atomically retract every derived output, sub-metric, and rule trace code on invalid draft
  const DERIVED_OUTPUT_IDS = [
    'traceRuleVal',
    'netAnnualBillOut',
    'netMonthlyBillOut',
    'barEnergyVal',
    'barGridVal',
    'barLeviesVatVal',
    'barPvCreditVal',
    'effGrossUnitOut',
    'effNetUnitSub',
    'grossBillOut',
    'vatSub',
    'pvCreditOut',
    'pvRateSub',
    'federalLeviesOut'
  ];

  const stateSchema = CalculatorKit.createStrictStateSchema({
    annualKwh: {
      type: 'int',
      min: 0,
      max: MAX_ANNUAL_KWH,
      default: DEFAULT_STATE.annualKwh,
      v2String: true
    },
    energyCRp: {
      type: 'int',
      min: 0,
      max: MAX_ENERGY_CRP,
      default: DEFAULT_STATE.energyCRp,
      v2String: true
    },
    gridCRp: {
      type: 'int',
      min: 0,
      max: MAX_GRID_CRP,
      default: DEFAULT_STATE.gridCRp,
      v2String: true
    },
    abgabenCRp: {
      type: 'int',
      min: 0,
      max: MAX_ABGABEN_CRP,
      default: DEFAULT_STATE.abgabenCRp,
      v2String: true
    },
    meterFeeAnnualRappen: {
      type: 'int',
      min: 0,
      max: MAX_METER_FEE_RAPPEN,
      default: DEFAULT_STATE.meterFeeAnnualRappen,
      v2String: true
    },
    pvExportKwh: {
      type: 'int',
      min: 0,
      max: MAX_PV_EXPORT_KWH,
      default: DEFAULT_STATE.pvExportKwh,
      v2String: true
    },
    pvRefPriceMRp: {
      type: 'int',
      min: 0,
      max: MAX_PV_REF_PRICE_MRP,
      default: DEFAULT_STATE.pvRefPriceMRp,
      v2String: true
    },
    pvTier: {
      type: 'enum',
      options: [...PV_TIERS],
      default: DEFAULT_STATE.pvTier
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['h2', 'presetH2Btn'],
    ['h4', 'presetH4Btn'],
    ['h8', 'presetH8Btn'],
    ['h7', 'presetH7Btn']
  ];

  function pvTierLabel(code, t) {
    if (code === 'full30to150') return t.tierFull30to150;
    if (code === 'ge150') return t.tierGe150;
    return t.tierLt30;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'ch-strom-gemeinde',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'annualKwhInput',
        field: 'annualKwh',
        parse: raw => parseStrictKwhInt(raw, { min: 0, max: MAX_ANNUAL_KWH }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'kwhDown',
        stepUpId: 'kwhUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_ANNUAL_KWH
      },
      {
        id: 'meterFeeInput',
        field: 'meterFeeAnnualRappen',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_METER_FEE_RAPPEN }),
        formatDisplay: val => formatRappenForInput(val),
        formatFocus: val => formatRappenForInput(val),
        stepDownId: 'meterDown',
        stepUpId: 'meterUp',
        stepDelta: 1000,
        stepMin: 0,
        stepMax: MAX_METER_FEE_RAPPEN
      },
      {
        id: 'energyRpInput',
        field: 'energyCRp',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_ENERGY_CRP }),
        formatDisplay: val => formatRappenForInput(val),
        formatFocus: val => formatRappenForInput(val),
        stepDownId: 'energyDown',
        stepUpId: 'energyUp',
        stepDelta: 50,
        stepMin: 0,
        stepMax: MAX_ENERGY_CRP
      },
      {
        id: 'gridRpInput',
        field: 'gridCRp',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_GRID_CRP }),
        formatDisplay: val => formatRappenForInput(val),
        formatFocus: val => formatRappenForInput(val),
        stepDownId: 'gridDown',
        stepUpId: 'gridUp',
        stepDelta: 50,
        stepMin: 0,
        stepMax: MAX_GRID_CRP
      },
      {
        id: 'abgabenRpInput',
        field: 'abgabenCRp',
        parse: raw => parseStrictDecimal2(raw, { min: 0, max: MAX_ABGABEN_CRP }),
        formatDisplay: val => formatRappenForInput(val),
        formatFocus: val => formatRappenForInput(val),
        stepDownId: 'abgabenDown',
        stepUpId: 'abgabenUp',
        stepDelta: 25,
        stepMin: 0,
        stepMax: MAX_ABGABEN_CRP
      },
      {
        id: 'pvExportKwhInput',
        field: 'pvExportKwh',
        parse: raw => parseStrictKwhInt(raw, { min: 0, max: MAX_PV_EXPORT_KWH }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'pvExportDown',
        stepUpId: 'pvExportUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_PV_EXPORT_KWH
      },
      {
        id: 'pvRefPriceInput',
        field: 'pvRefPriceMRp',
        parse: raw => parseStrictDecimal3(raw, { min: 0, max: MAX_PV_REF_PRICE_MRP }),
        formatDisplay: val => formatMilliRpForInput(val),
        formatFocus: val => formatMilliRpForInput(val),
        stepDownId: 'pvRefDown',
        stepUpId: 'pvRefUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_PV_REF_PRICE_MRP
      }
    ],
    segmented: [
      {
        selector: '[data-pv-tier]',
        datasetKey: 'pvTier',
        field: 'pvTier'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('netAnnualBillOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : (res.errorKind === 'int'
              ? t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
              : (res.errorKind === 'rp3'
                  ? t.invalidRp3Fmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
                  : (res.errorKind === 'rp2'
                      ? t.invalidRpFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
                      : t.invalidChfFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr))));

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        heroOut.classList.remove('is-surplus');
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        el('barEnergyFill').style.width = '0%';
        el('barGridFill').style.width = '0%';
        el('barLeviesVatFill').style.width = '0%';
        el('barPvCreditFill').style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const perMo = t.perMonthSuffix;
      const perYr = t.perYearSuffix;
      const isSurplus = res.billStatusCode < 0;
      const isExactZero = res.billStatusCode === 0;

      heroOut.textContent = `${fmtChfRappen(res.netAnnualBillRappen, lang)}${perYr}`;
      heroOut.classList.toggle('is-surplus', isSurplus);
      el('netMonthlyBillOut').textContent = `${fmtChfRappen(res.netMonthlyBillRappen, lang)}${perMo}`;

      if (isExactZero) {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusExactZero;
      } else if (isSurplus) {
        pill.dataset.status = 'surplus';
        pill.textContent = t.statusSolarSurplusFmt.replaceAll('{surplus}', fmtChfRappen(Math.abs(res.netAnnualBillRappen), lang));
      } else if (!res.hasConsumption) {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusBillZeroKwh;
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusBillNormalFmt.replaceAll('{grossUnit}', fmtRpFromCRp(res.effectiveGrossUnitCRp));
      }

      // 4-component breakdown bars (Energy | Grid + Meter | Municipal + Netzzuschlag + VAT | Solar Credit)
      const gridPlusMeter = res.gridAnnualNetRappen + res.meterAnnualNetRappen;
      const leviesPlusVat = res.abgabenAnnualNetRappen + res.federalAnnualNetRappen + res.vatAnnualRappen;
      const maxBar = Math.max(res.energyAnnualNetRappen, gridPlusMeter, leviesPlusVat, res.pvCreditAnnualRappen, 100);
      const barPct = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxBar) * 100)) : 0);

      el('barEnergyFill').style.width = `${barPct(res.energyAnnualNetRappen).toFixed(1)}%`;
      el('barGridFill').style.width = `${barPct(gridPlusMeter).toFixed(1)}%`;
      el('barLeviesVatFill').style.width = `${barPct(leviesPlusVat).toFixed(1)}%`;
      el('barPvCreditFill').style.width = `${barPct(res.pvCreditAnnualRappen).toFixed(1)}%`;

      el('barEnergyVal').textContent = fmtChfRappen(res.energyAnnualNetRappen, lang);
      el('barGridVal').textContent = fmtChfRappen(gridPlusMeter, lang);
      el('barLeviesVatVal').textContent = fmtChfRappen(leviesPlusVat, lang);
      el('barPvCreditVal').textContent = res.pvCreditAnnualRappen > 0
        ? `−${fmtChfRappen(res.pvCreditAnnualRappen, lang)}`
        : fmtChfRappen(0, lang);

      // 4 KPI cells
      if (res.hasConsumption) {
        el('effGrossUnitOut').textContent = fmtRpFromCRp(res.effectiveGrossUnitCRp);
        el('effNetUnitSub').textContent = t.kpiEffNetSubFmt.replaceAll('{netUnit}', fmtRpFromCRp(res.effectiveNetUnitCRp));
      } else {
        el('effGrossUnitOut').textContent = '—';
        el('effNetUnitSub').textContent = t.kpiZeroKwhSub;
      }

      el('grossBillOut').textContent = fmtChfRappen(res.grossTotalAnnualRappen, lang);
      el('vatSub').textContent = t.kpiVatSubFmt.replaceAll('{vat}', fmtChfRappen(res.vatAnnualRappen, lang));

      el('pvCreditOut').textContent = `${fmtChfRappen(res.pvCreditAnnualRappen, lang)}${perYr}`;
      if (state.pvExportKwh === 0) {
        el('pvRateSub').textContent = t.kpiPvNoneSub;
      } else if (res.pvFloorActive) {
        el('pvRateSub').textContent = t.kpiPvFloorSubFmt
          .replaceAll('{rate}', fmtRpFromMRp(res.effectivePvRateMRp))
          .replaceAll('{bonus}', fmtChfRappen(res.pvFloorBonusAnnualRappen, lang));
      } else {
        el('pvRateSub').textContent = t.kpiPvMarketSubFmt
          .replaceAll('{rate}', fmtRpFromMRp(res.effectivePvRateMRp));
      }

      el('federalLeviesOut').textContent = fmtRpFromCRp(NETZZUSCHLAG_CRP);

      // Dynamic insight banner
      if (isExactZero) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightExactZeroFmt
          .replaceAll('{gross}', fmtChfRappen(res.grossTotalAnnualRappen, lang))
          .replaceAll('{pvCredit}', fmtChfRappen(res.pvCreditAnnualRappen, lang));
      } else if (isSurplus) {
        banner.dataset.tone = 'surplus';
        banner.textContent = t.insightSurplusFmt
          .replaceAll('{pvCredit}', fmtChfRappen(res.pvCreditAnnualRappen, lang))
          .replaceAll('{gross}', fmtChfRappen(res.grossTotalAnnualRappen, lang))
          .replaceAll('{surplus}', fmtChfRappen(Math.abs(res.netAnnualBillRappen), lang))
          .replaceAll('{netMo}', fmtChfRappen(Math.abs(res.netMonthlyBillRappen), lang));
      } else if (state.pvExportKwh > 0 && res.pvFloorActive) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightPvFloorFmt
          .replaceAll('{pvKwh}', fmtInt(state.pvExportKwh, lang))
          .replaceAll('{pvRate}', fmtRpFromMRp(res.effectivePvRateMRp))
          .replaceAll('{bonus}', fmtChfRappen(res.pvFloorBonusAnnualRappen, lang))
          .replaceAll('{pvCredit}', fmtChfRappen(res.pvCreditAnnualRappen, lang))
          .replaceAll('{netBill}', fmtChfRappen(res.netAnnualBillRappen, lang))
          .replaceAll('{netMo}', fmtChfRappen(res.netMonthlyBillRappen, lang));
      } else if (state.pvExportKwh > 0) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightPvMarketFmt
          .replaceAll('{pvKwh}', fmtInt(state.pvExportKwh, lang))
          .replaceAll('{pvRate}', fmtRpFromMRp(res.effectivePvRateMRp))
          .replaceAll('{pvCredit}', fmtChfRappen(res.pvCreditAnnualRappen, lang))
          .replaceAll('{netBill}', fmtChfRappen(res.netAnnualBillRappen, lang))
          .replaceAll('{netMo}', fmtChfRappen(res.netMonthlyBillRappen, lang));
      } else if (!res.hasConsumption) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightZeroKwhFmt
          .replaceAll('{gross}', fmtChfRappen(res.grossTotalAnnualRappen, lang))
          .replaceAll('{monthly}', fmtChfRappen(res.grossMonthlyRappen, lang));
      } else {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightStandardFmt
          .replaceAll('{kwh}', fmtInt(state.annualKwh, lang))
          .replaceAll('{gross}', fmtChfRappen(res.grossTotalAnnualRappen, lang))
          .replaceAll('{effUnit}', fmtRpFromCRp(res.effectiveGrossUnitCRp))
          .replaceAll('{fed}', fmtChfRappen(res.federalAnnualNetRappen, lang))
          .replaceAll('{monthly}', fmtChfRappen(res.grossMonthlyRappen, lang));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy (R266): omit personal consumption & tariff rates unless explicitly opted in
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const effUnitDisplay = res.hasConsumption ? fmtRpFromCRp(res.effectiveGrossUnitCRp) : t.kpiZeroKwhSub;
      const summary = t.summaryTemplate
        .replaceAll('{kwh}', fmtInt(state.annualKwh, lang))
        .replaceAll('{en}', fmtChfRappen(res.energyAnnualNetRappen, lang))
        .replaceAll('{gr}', fmtChfRappen(res.gridAnnualNetRappen, lang))
        .replaceAll('{ab}', fmtChfRappen(res.abgabenAnnualNetRappen, lang))
        .replaceAll('{fed}', fmtChfRappen(res.federalAnnualNetRappen, lang))
        .replaceAll('{meter}', fmtChfRappen(res.meterAnnualNetRappen, lang))
        .replaceAll('{net}', fmtChfRappen(res.totalAnnualNetRappen, lang))
        .replaceAll('{vat}', fmtChfRappen(res.vatAnnualRappen, lang))
        .replaceAll('{gross}', fmtChfRappen(res.grossTotalAnnualRappen, lang))
        .replaceAll('{effUnit}', effUnitDisplay)
        .replaceAll('{pvKwh}', fmtInt(state.pvExportKwh, lang))
        .replaceAll('{pvRate}', fmtRpFromMRp(res.effectivePvRateMRp))
        .replaceAll('{pvCredit}', fmtChfRappen(res.pvCreditAnnualRappen, lang))
        .replaceAll('{netBill}', fmtChfRappen(res.netAnnualBillRappen, lang))
        .replaceAll('{netMo}', fmtChfRappen(res.netMonthlyBillRappen, lang));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const rows = [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.csvRowKwh }, { kind: 'validated-number', minor: BigInt(state.annualKwh), digits: 0 }, { kind: 'text', value: t.csvUnitKwhYr }],
        [{ kind: 'text', value: t.csvRowEnergyRp }, { kind: 'validated-number', minor: BigInt(state.energyCRp), digits: 2 }, { kind: 'text', value: t.csvUnitRpKwh }],
        [{ kind: 'text', value: t.csvRowGridRp }, { kind: 'validated-number', minor: BigInt(state.gridCRp), digits: 2 }, { kind: 'text', value: t.csvUnitRpKwh }],
        [{ kind: 'text', value: t.csvRowAbgabenRp }, { kind: 'validated-number', minor: BigInt(state.abgabenCRp), digits: 2 }, { kind: 'text', value: t.csvUnitRpKwh }],
        [{ kind: 'text', value: t.csvRowFederalRp }, { kind: 'validated-number', minor: BigInt(NETZZUSCHLAG_CRP), digits: 2 }, { kind: 'text', value: t.csvUnitRpKwh }],
        [{ kind: 'text', value: t.csvRowEnergyChf }, { kind: 'validated-number', minor: BigInt(res.energyAnnualNetRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowGridChf }, { kind: 'validated-number', minor: BigInt(res.gridAnnualNetRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowAbgabenChf }, { kind: 'validated-number', minor: BigInt(res.abgabenAnnualNetRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowFederalChf }, { kind: 'validated-number', minor: BigInt(res.federalAnnualNetRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowMeterChf }, { kind: 'validated-number', minor: BigInt(res.meterAnnualNetRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowTotalNet }, { kind: 'validated-number', minor: BigInt(res.totalAnnualNetRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowVat }, { kind: 'validated-number', minor: BigInt(res.vatAnnualRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowGrossTotal }, { kind: 'validated-number', minor: BigInt(res.grossTotalAnnualRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }]
      ];
      if (res.hasConsumption) {
        rows.push([{ kind: 'text', value: t.csvRowEffGrossUnit }, { kind: 'validated-number', minor: BigInt(res.effectiveGrossUnitCRp), digits: 2 }, { kind: 'text', value: t.csvUnitRpKwh }]);
      } else {
        rows.push([{ kind: 'text', value: t.csvRowEffGrossUnit }, { kind: 'text', value: t.kpiZeroKwhSub }, { kind: 'text', value: t.csvUnitRpKwh }]);
      }
      rows.push(
        [{ kind: 'text', value: t.csvRowPvTier }, { kind: 'text', value: pvTierLabel(state.pvTier, t) }, { kind: 'text', value: t.csvUnitTier }],
        [{ kind: 'text', value: t.csvRowPvExport }, { kind: 'validated-number', minor: BigInt(state.pvExportKwh), digits: 0 }, { kind: 'text', value: t.csvUnitKwhYr }],
        [{ kind: 'text', value: t.csvRowPvRefPrice }, { kind: 'validated-number', minor: BigInt(state.pvRefPriceMRp), digits: 3 }, { kind: 'text', value: t.csvUnitRpKwh }],
        [{ kind: 'text', value: t.csvRowPvEffectiveRate }, { kind: 'validated-number', minor: BigInt(res.effectivePvRateMRp), digits: 3 }, { kind: 'text', value: t.csvUnitRpKwh }],
        [{ kind: 'text', value: t.csvRowPvCredit }, { kind: 'validated-number', minor: BigInt(res.pvCreditAnnualRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowPvFloorBonus }, { kind: 'validated-number', minor: BigInt(res.pvFloorBonusAnnualRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowNetAnnual }, { kind: 'validated-number', minor: BigInt(res.netAnnualBillRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfYr }],
        [{ kind: 'text', value: t.csvRowNetMonthly }, { kind: 'validated-number', minor: BigInt(res.netMonthlyBillRappen), digits: 2 }, { kind: 'text', value: t.csvUnitChfMo }]
      );
      return rows;
    }
  });

  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      workbench.applyExternalState(
        { ...preset },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = stromCalcMod;
}
})();
