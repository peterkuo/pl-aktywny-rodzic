'use strict';

// Single-source-of-truth adapter delegating all Poland 2026 Program Aktywny Rodzic
// + Rodzina 800+ exact PLN grosze (BigInt, moneyDigits=2) calculations to calculator-kit v1.1.0.
const PlAktywnyRodzicCalc = (() => {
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
const PL_2026 = DESCRIPTOR.params.pl2026;

const LAW_META = Object.freeze({
  region: 'PL',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('pl-PL', {
      timeZone: LAW_META.timeZone || 'Europe/Warsaw',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MIN_AGE_MONTHS = 0;
const MAX_AGE_MONTHS = 59;
const MAX_NURSERY_FEE_GROSZE = 2000000n;
const MAX_MEAL_FEE_GROSZE = 500000n;
const MAX_ZUS_BASE_GROSZE = 50000000n;
const MAX_PRIOR_RKO_GROSZE = 1200000n;
const DEFAULT_EVALUATION_DATE = '2026-06-15';

const VALID_HOUSEHOLD_TYPES = Object.freeze(['couple', 'single']);
const VALID_PARENT_STATUSES = Object.freeze(['standard', 'preferential', 'ulga_na_start', 'krus_uniformed']);

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'householdType',
  'childAgeMonths',
  'attendsNursery',
  'nurseryStayFeePln',
  'nurseryMealFeePln',
  'parentAZusBasePln',
  'parentAStatus',
  'parentBZusBasePln',
  'parentBStatus',
  'disabilityPts7And8',
  'include800Plus',
  'sharedCustody',
  'preschoolUnavailableExtTo4',
  'priorRkoClaimedPln',
  'withinNurserySchoolYear',
  'parentStayFeeSharePln',
  'reached20Weeks'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'childAgeMonths',
  'nurseryStayFeePln',
  'nurseryMealFeePln',
  'parentAZusBasePln',
  'parentBZusBasePln',
  'priorRkoClaimedPln',
  'parentStayFeeSharePln'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze(['evaluationDate', 'now']);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'ht', 'age', 'nur', 'fee', 'meal', 'za', 'sa', 'zb', 'sb', 'dis', 'p800', 'sc', 'ext4', 'rko'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  householdType: 'couple',
  childAgeMonths: 18,
  attendsNursery: true,
  nurseryStayFeePln: '1150.00',
  nurseryMealFeePln: '350.00',
  parentAZusBasePln: '6000.00',
  parentAStatus: 'standard',
  parentBZusBasePln: '4806.00',
  parentBStatus: 'standard',
  disabilityPts7And8: false,
  include800Plus: true,
  sharedCustody: false,
  preschoolUnavailableExtTo4: false,
  priorRkoClaimedPln: '0.00',
  withinNurserySchoolYear: true,
  parentStayFeeSharePln: '575.00',
  reached20Weeks: false
});

const SCENARIO_PRESETS = Object.freeze({
  coupleNursery1150: DEFAULT_STATE,
  nurseryCliff2350: Object.freeze({
    householdType: 'couple',
    childAgeMonths: 20,
    attendsNursery: true,
    nurseryStayFeePln: '2350.00',
    nurseryMealFeePln: '400.00',
    parentAZusBasePln: '7500.00',
    parentAStatus: 'standard',
    parentBZusBasePln: '5000.00',
    parentBStatus: 'standard',
    disabilityPts7And8: false,
    include800Plus: true,
    sharedCustody: false,
    preschoolUnavailableExtTo4: false,
    priorRkoClaimedPln: '0.00',
    withinNurserySchoolYear: true,
    parentStayFeeSharePln: '1175.00',
    reached20Weeks: false
  }),
  disabilityPrefZus: Object.freeze({
    householdType: 'couple',
    childAgeMonths: 15,
    attendsNursery: true,
    nurseryStayFeePln: '2100.00',
    nurseryMealFeePln: '350.00',
    parentAZusBasePln: '5500.00',
    parentAStatus: 'standard',
    parentBZusBasePln: '1441.80',
    parentBStatus: 'preferential',
    disabilityPts7And8: true,
    include800Plus: true,
    sharedCustody: false,
    preschoolUnavailableExtTo4: false,
    priorRkoClaimedPln: '0.00',
    withinNurserySchoolYear: true,
    parentStayFeeSharePln: '1050.00',
    reached20Weeks: false
  }),
  singleEarnerHome: Object.freeze({
    householdType: 'couple',
    childAgeMonths: 24,
    attendsNursery: false,
    nurseryStayFeePln: '0.00',
    nurseryMealFeePln: '0.00',
    parentAZusBasePln: '9000.00',
    parentAStatus: 'standard',
    parentBZusBasePln: '0.00',
    parentBStatus: 'standard',
    disabilityPts7And8: false,
    include800Plus: true,
    sharedCustody: false,
    preschoolUnavailableExtTo4: false,
    priorRkoClaimedPln: '0.00',
    withinNurserySchoolYear: true,
    parentStayFeeSharePln: '0.00',
    reached20Weeks: false
  })
});

function fmtPlnGrosze(grosze, lang = 'pl-PL') {
  const isPl = lang === 'pl-PL';
  return CK.formatMinorCurrencyBigInt(grosze, {
    digits: 2,
    decimal: isPl ? ',' : '.',
    group: isPl ? '\u00A0' : ',',
    symbol: isPl ? 'zł' : 'PLN',
    symbolPosition: 'suffix',
    space: '\u00A0'
  });
}

function fmtSignedPlnGrosze(grosze, lang = 'pl-PL') {
  const isPl = lang === 'pl-PL';
  return CK.formatMinorCurrencyBigInt(grosze, {
    digits: 2,
    decimal: isPl ? ',' : '.',
    group: isPl ? '\u00A0' : ',',
    symbol: isPl ? 'zł' : 'PLN',
    symbolPosition: 'suffix',
    space: '\u00A0',
    signed: true
  });
}

function roundMajorPlnToGroszeBigInt(majorNum) {
  return CK.roundMajorNumberToMinorBigInt(majorNum, 2, 'HALF_UP');
}

function groszeToDecimalString(groszeBig) {
  const neg = groszeBig < 0n;
  const abs = neg ? -groszeBig : groszeBig;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  return `${neg ? '-' : ''}${whole}.${frac}`;
}

function parsePlnStrict(raw, maxGrosze = MAX_ZUS_BASE_GROSZE) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0) return { ok: false, value: null, grosze: null };
    const rawStr = raw.toString();
    if (!/^\d+(?:\.\d{1,2})?$/.test(rawStr)) return { ok: false, value: null, grosze: null };
    try {
      const g = roundMajorPlnToGroszeBigInt(raw);
      if (g < 0n || g > maxGrosze) return { ok: false, value: null, grosze: null };
      return { ok: true, value: groszeToDecimalString(g), grosze: g };
    } catch {
      return { ok: false, value: null, grosze: null };
    }
  }
  if (typeof raw !== 'string') return { ok: false, value: null, grosze: null };
  const s = raw.trim().replace(',', '.');
  if (!/^\d+(?:\.\d{1,2})?$/.test(s)) return { ok: false, value: null, grosze: null };
  const [w, f = ''] = s.split('.');
  const g = BigInt(w) * 100n + BigInt(f.padEnd(2, '0'));
  if (g < 0n || g > maxGrosze) return { ok: false, value: null, grosze: null };
  return { ok: true, value: groszeToDecimalString(g), grosze: g };
}

function parseIntStrict(raw, min = MIN_AGE_MONTHS, max = MAX_AGE_MONTHS) {
  if (typeof raw === 'number') {
    if (!Number.isSafeInteger(raw) || raw < min || raw > max) return { ok: false, value: null };
    return { ok: true, value: raw };
  }
  if (typeof raw !== 'string') return { ok: false, value: null };
  const s = raw.trim();
  if (!/^\d+$/.test(s)) return { ok: false, value: null };
  const n = Number(s);
  if (!Number.isSafeInteger(n) || n < min || n > max) return { ok: false, value: null };
  return { ok: true, value: n };
}

function normalizeStateRuntime(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_STATE };
  }
  const out = { ...DEFAULT_STATE };
  if (VALID_HOUSEHOLD_TYPES.includes(raw.householdType)) out.householdType = raw.householdType;
  const ageP = parseIntStrict(raw.childAgeMonths, MIN_AGE_MONTHS, MAX_AGE_MONTHS);
  if (ageP.ok) out.childAgeMonths = ageP.value;
  if (typeof raw.attendsNursery === 'boolean') out.attendsNursery = raw.attendsNursery;
  const feeP = parsePlnStrict(raw.nurseryStayFeePln, MAX_NURSERY_FEE_GROSZE);
  if (feeP.ok) out.nurseryStayFeePln = feeP.value;
  const mealP = parsePlnStrict(raw.nurseryMealFeePln, MAX_MEAL_FEE_GROSZE);
  if (mealP.ok) out.nurseryMealFeePln = mealP.value;
  const zaP = parsePlnStrict(raw.parentAZusBasePln, MAX_ZUS_BASE_GROSZE);
  if (zaP.ok) out.parentAZusBasePln = zaP.value;
  if (VALID_PARENT_STATUSES.includes(raw.parentAStatus)) out.parentAStatus = raw.parentAStatus;
  const zbP = parsePlnStrict(raw.parentBZusBasePln, MAX_ZUS_BASE_GROSZE);
  if (zbP.ok) out.parentBZusBasePln = zbP.value;
  if (VALID_PARENT_STATUSES.includes(raw.parentBStatus)) out.parentBStatus = raw.parentBStatus;
  if (typeof raw.disabilityPts7And8 === 'boolean') out.disabilityPts7And8 = raw.disabilityPts7And8;
  if (typeof raw.include800Plus === 'boolean') out.include800Plus = raw.include800Plus;
  if (typeof raw.sharedCustody === 'boolean') out.sharedCustody = raw.sharedCustody;
  if (typeof raw.preschoolUnavailableExtTo4 === 'boolean') out.preschoolUnavailableExtTo4 = raw.preschoolUnavailableExtTo4;
  const rkoP = parsePlnStrict(raw.priorRkoClaimedPln, MAX_PRIOR_RKO_GROSZE);
  if (rkoP.ok) out.priorRkoClaimedPln = rkoP.value;
  if (typeof raw.withinNurserySchoolYear === 'boolean') out.withinNurserySchoolYear = raw.withinNurserySchoolYear;
  const shareP = parsePlnStrict(raw.parentStayFeeSharePln, MAX_NURSERY_FEE_GROSZE);
  if (shareP.ok) out.parentStayFeeSharePln = shareP.value;
  if (typeof raw.reached20Weeks === 'boolean') out.reached20Weeks = raw.reached20Weeks;
  return out;
}

function encodeScenarioHash() {
  // privacy.share === "none": never encode personal financial or family data into URL hash.
  return '';
}

function parseScenarioHashStatus(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (parsed.status === 'empty') {
    return { status: 'empty', state: null, reason: null };
  }
  if (parsed.status === 'valid') {
    // privacy.share === "none": reject any populated hash payload rather than silently ignoring it.
    return { status: 'invalid', state: null, reason: 'share-disabled-by-privacy-policy' };
  }
  return { status: 'invalid', state: null, reason: parsed.reason || 'invalid-hash' };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function normalizeMoneyForEngine(raw, maxGrosze) {
  if (typeof raw === 'number') {
    const p = parsePlnStrict(raw, maxGrosze);
    return p.ok ? p.value : String(raw);
  }
  if (typeof raw === 'string') {
    return raw.trim().replace(',', '.');
  }
  return raw;
}

function toNumberOutput(val) {
  if (typeof val === 'bigint') return Number(val);
  if (typeof val === 'string' && /^-?\d+$/.test(val)) return Number(val);
  return val;
}

function computePlAktywnyRodzic(input = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(input, COMPUTE_INPUT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return { ok: false, actionsAllowed: false, errorField: null, reason: err.message };
  }

  const evalDateRes = CK.resolveEvaluationDateStrict(
    input.evaluationDate,
    options.evaluationDate,
    DEFAULT_EVALUATION_DATE
  );
  if (!evalDateRes.ok) {
    return { ok: false, actionsAllowed: false, errorField: 'evaluationDate', reason: evalDateRes.reason };
  }

  const merged = { ...DEFAULT_STATE, ...input };
  delete merged.evaluationDate;

  const engineInput = {
    householdType: merged.householdType,
    childAgeMonths: String(merged.childAgeMonths),
    attendsNursery: merged.attendsNursery,
    nurseryStayFeePln: normalizeMoneyForEngine(merged.nurseryStayFeePln, MAX_NURSERY_FEE_GROSZE),
    nurseryMealFeePln: normalizeMoneyForEngine(merged.nurseryMealFeePln, MAX_MEAL_FEE_GROSZE),
    parentAZusBasePln: normalizeMoneyForEngine(merged.parentAZusBasePln, MAX_ZUS_BASE_GROSZE),
    parentAStatus: merged.parentAStatus,
    parentBZusBasePln: normalizeMoneyForEngine(merged.parentBZusBasePln, MAX_ZUS_BASE_GROSZE),
    parentBStatus: merged.parentBStatus,
    disabilityPts7And8: merged.disabilityPts7And8,
    include800Plus: merged.include800Plus,
    sharedCustody: merged.sharedCustody,
    preschoolUnavailableExtTo4: merged.preschoolUnavailableExtTo4,
    priorRkoClaimedPln: normalizeMoneyForEngine(merged.priorRkoClaimedPln, MAX_PRIOR_RKO_GROSZE),
    withinNurserySchoolYear: merged.withinNurserySchoolYear,
    parentStayFeeSharePln: normalizeMoneyForEngine(merged.parentStayFeeSharePln, MAX_NURSERY_FEE_GROSZE),
    reached20Weeks: merged.reached20Weeks
  };

  const res = kitEngine.evaluate(engineInput, { evaluationDate: evalDateRes.date });
  if (!res.actionsAllowed) {
    return {
      ok: false,
      actionsAllowed: false,
      errorField: res.errorField || null,
      reason: res.reason || 'evaluation-failed',
      evaluationDate: evalDateRes.date
    };
  }

  const o = res.snapshot.outputs;
  return {
    ok: true,
    actionsAllowed: true,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalDateRes.date,
    input: merged,
    capGrosze: toNumberOutput(o.capGrosze),
    activityQualified: Boolean(o.activityQualified),
    combinedZusBaseGrosze: toNumberOutput(o.combinedZusBaseGrosze),
    workBenefitGrosze: toNumberOutput(o.workBenefitGrosze),
    workBenefitIfNonNurseryGrosze: toNumberOutput(o.workBenefitIfNonNurseryGrosze),
    nurseryFeeExceedsCeiling: Boolean(o.nurseryFeeExceedsCeiling),
    nurseryBenefitGrosze: toNumberOutput(o.nurseryBenefitGrosze),
    parentStayFeeShareGrosze: toNumberOutput(o.parentStayFeeShareGrosze),
    parentNetStayFeeGrosze: toNumberOutput(o.parentNetStayFeeGrosze),
    parentTotalNurseryCostGrosze: toNumberOutput(o.parentTotalNurseryCostGrosze),
    remainingHomeCapGrosze: toNumberOutput(o.remainingHomeCapGrosze),
    homeBenefitGrosze: toNumberOutput(o.homeBenefitGrosze),
    rodzina800Grosze: toNumberOutput(o.rodzina800Grosze),
    bestTrackCode: toNumberOutput(o.bestTrackCode),
    bestTrackBenefitGrosze: toNumberOutput(o.bestTrackBenefitGrosze),
    totalMonthlySupportGrosze: toNumberOutput(o.totalMonthlySupportGrosze),
    remainingWindowMonths: toNumberOutput(o.remainingWindowMonths),
    homeRemainingTotalGrosze: toNumberOutput(o.homeRemainingTotalGrosze),
    params: PL_2026
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(stateObj, RUNTIME_STATE_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'state'
    });
    CK.assertPlainObjectKeys(draftsObj, RUNTIME_DRAFT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
  } catch (err) {
    return { ok: false, actionsAllowed: false, errorField: null, reason: err.message };
  }

  const combined = { ...stateObj };
  if (Object.prototype.hasOwnProperty.call(draftsObj, 'childAgeMonths')) {
    const p = parseIntStrict(draftsObj.childAgeMonths, MIN_AGE_MONTHS, MAX_AGE_MONTHS);
    if (!p.ok) return { ok: false, actionsAllowed: false, errorField: 'childAgeMonths', reason: 'invalid-child-age' };
    combined.childAgeMonths = p.value;
  }
  const moneyDrafts = [
    ['nurseryStayFeePln', MAX_NURSERY_FEE_GROSZE, 'invalid-nursery-fee'],
    ['nurseryMealFeePln', MAX_MEAL_FEE_GROSZE, 'invalid-meal-fee'],
    ['parentAZusBasePln', MAX_ZUS_BASE_GROSZE, 'invalid-parent-a-zus'],
    ['parentBZusBasePln', MAX_ZUS_BASE_GROSZE, 'invalid-parent-b-zus'],
    ['priorRkoClaimedPln', MAX_PRIOR_RKO_GROSZE, 'invalid-prior-rko'],
    ['parentStayFeeSharePln', MAX_NURSERY_FEE_GROSZE, 'invalid-parent-stay-fee-share']
  ];
  for (const [key, maxG, reason] of moneyDrafts) {
    if (Object.prototype.hasOwnProperty.call(draftsObj, key)) {
      const p = parsePlnStrict(draftsObj[key], maxG);
      if (!p.ok) return { ok: false, actionsAllowed: false, errorField: key, reason };
      combined[key] = p.value;
    }
  }
  return computePlAktywnyRodzic(combined, options);
}

const exported = {
  LAW_META,
  isLawReviewDue,
  MIN_AGE_MONTHS,
  MAX_AGE_MONTHS,
  MAX_NURSERY_FEE_GROSZE,
  MAX_MEAL_FEE_GROSZE,
  MAX_ZUS_BASE_GROSZE,
  MAX_PRIOR_RKO_GROSZE,
  VALID_HOUSEHOLD_TYPES,
  VALID_PARENT_STATUSES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtPlnGrosze,
  fmtSignedPlnGrosze,
  roundMajorPlnToGroszeBigInt,
  groszeToDecimalString,
  parsePlnStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computePlAktywnyRodzic,
  evaluateRuntimeWithDrafts
};

if (isNodeCjs) module.exports = exported;
return exported;
})();
