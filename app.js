'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const plCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof PlAktywnyRodzicCalc !== 'undefined' ? PlAktywnyRodzicCalc : null);

if (!plCalcMod) {
  throw new Error('PlAktywnyRodzicCalc (calc.js) must be loaded before app.js');
}

const {
  LAW_META,
  isLawReviewDue,
  MIN_AGE_MONTHS,
  MAX_AGE_MONTHS,
  MAX_NURSERY_FEE_GROSZE,
  MAX_MEAL_FEE_GROSZE,
  MAX_ZUS_BASE_GROSZE,
  MAX_PRIOR_RKO_GROSZE,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtPlnGrosze,
  fmtSignedPlnGrosze,
  roundMajorPlnToGroszeBigInt,
  parsePlnStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computePlAktywnyRodzic,
  evaluateRuntimeWithDrafts
} = plCalcMod;

function mountWorkbench(env = {}) {
  const doc = env.document || (typeof document !== 'undefined' ? document : null);
  const win = env.window || (typeof window !== 'undefined' ? window : null);
  if (!doc || !win) return null;

  const loc = env.location || win.location || { search: '', hash: '', href: 'https://example.invalid/', protocol: 'https:' };
  const nav = env.navigator || win.navigator || { languages: ['pl-PL'], language: 'pl-PL' };
  const storage = env.localStorage || (function () { try { return win.localStorage; } catch { return null; } })();
  const hist = env.history || win.history || null;
  const msgs = env.messages || (typeof messages !== 'undefined' ? messages : (isNodeCjs ? require('./locales.js').messages : null));
  const matchLang = env.matchLanguage || (typeof matchLanguage !== 'undefined' ? matchLanguage : (isNodeCjs ? require('./locales.js').matchLanguage : () => null));
  const detectLang = env.detectLanguage || (typeof detectLanguage !== 'undefined' ? detectLanguage : (isNodeCjs ? require('./locales.js').detectLanguage : () => 'pl-PL'));
  const releaseStr = env.RELEASE !== undefined ? env.RELEASE : (typeof RELEASE === 'string' ? RELEASE : 'v001');

  const el = id => doc.getElementById(id);
  const langStorageKey = 'pl-aktywny-rodzic.language';
  const stateStorageKey = 'pl-aktywny-rodzic.state.v1';
  const persistOptKey = 'pl-aktywny-rodzic.persist';
  const persistGenKey = 'pl-aktywny-rodzic.persist.gen';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barWorkVal', 'barNurseryVal', 'barHomeVal',
    'kpiTrackOut', 'kpiTrackSub',
    'kpi800Out', 'kpi800Sub',
    'kpiNetFeeOut', 'kpiNetFeeSub',
    'kpiZusOut', 'kpiZusSub',
    'tdWorkStatus', 'tdWorkAmt', 'tdWork800', 'tdWorkNote',
    'tdNurseryStatus', 'tdNurseryAmt', 'tdNursery800', 'tdNurseryNote',
    'tdHomeStatus', 'tdHomeAmt', 'tdHome800', 'tdHomeNote',
    'td800Status', 'td800Amt', 'td800Total', 'td800Note',
    'traceRuleVal'
  ]);

  let choice = matchLang(new URLSearchParams(loc.search || '').get('lang'));
  try { choice ||= matchLang(storage ? storage.getItem(langStorageKey) : null); } catch {}
  const getLang = () => choice || detectLang(nav.languages, nav.language);

  const toast = el('toast');
  let toastTimer = 0;
  function showToast(msg, ms = 1800) {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = String(msg ?? '');
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches && toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    if (toast.classList) toast.classList.add('show');
    toastTimer = setTimeout(() => {
      if (toast.classList) toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches && toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, ms);
  }

  let persistEnabled = false;
  let localPersistGen = null;
  try {
    persistEnabled = Boolean(storage && storage.getItem(persistOptKey) === '1');
    if (persistEnabled) {
      localPersistGen = storage.getItem(persistGenKey) || '1';
    }
  } catch {}
  let state = { ...DEFAULT_STATE };
  let storageCorrupted = false;

  if (persistEnabled && storage) {
    try {
      const raw = storage.getItem(stateStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = normalizeStateRuntime(parsed);
      }
    } catch {
      storageCorrupted = true;
      state = { ...DEFAULT_STATE };
    }
  }

  const drafts = {
    childAgeMonths: String(state.childAgeMonths),
    nurseryStayFeePln: String(state.nurseryStayFeePln),
    nurseryMealFeePln: String(state.nurseryMealFeePln),
    parentAZusBasePln: String(state.parentAZusBasePln),
    parentBZusBasePln: String(state.parentBZusBasePln),
    priorRkoClaimedPln: String(state.priorRkoClaimedPln),
    parentStayFeeSharePln: String(state.parentStayFeeSharePln)
  };

  let activeHashError = null;
  function syncHashStatus() {
    const hs = parseScenarioHashStatus(loc.hash || '');
    activeHashError = hs.status === 'invalid' ? (hs.reason || 'invalid-hash') : null;
  }
  syncHashStatus();

  const undoStack = [];
  const redoStack = [];
  function pushUndo(prev) {
    undoStack.push({ ...prev });
    if (undoStack.length > 40) undoStack.shift();
    redoStack.length = 0;
    syncHistoryButtons();
  }
  function syncHistoryButtons() {
    const u = el('undoStepBtn');
    const r = el('redoStepBtn');
    if (u) u.disabled = undoStack.length === 0;
    if (r) r.disabled = redoStack.length === 0;
  }

  function resetHistory() {
    undoStack.length = 0;
    redoStack.length = 0;
    syncHistoryButtons();
  }

  function canWriteOptInStorage() {
    if (!persistEnabled || !storage) return false;
    try {
      const curOpt = storage.getItem(persistOptKey);
      const curGen = storage.getItem(persistGenKey);
      if (curOpt !== '1' || curGen !== localPersistGen) {
        persistEnabled = false;
        localPersistGen = null;
        if (el('persistToggle')) el('persistToggle').checked = false;
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  function saveStateIfOptIn() {
    if (!canWriteOptInStorage()) return;
    try { storage.setItem(stateStorageKey, JSON.stringify(state)); } catch {}
  }

  function clearOptInStorage() {
    if (!storage) return;
    try {
      storage.removeItem(persistOptKey);
      storage.removeItem(persistGenKey);
      storage.removeItem(stateStorageKey);
      storage.removeItem(langStorageKey);
    } catch {}
    persistEnabled = false;
    localPersistGen = null;
    if (el('persistToggle')) el('persistToggle').checked = false;
  }

  function clearHashErrorOnUserAction() {
    if (!activeHashError) return;
    activeHashError = null;
    if (loc.protocol !== 'file:' && loc.hash) {
      try {
        const url = new URL(loc.href);
        url.hash = '';
        if (hist && typeof hist.replaceState === 'function') {
          hist.replaceState(null, '', url);
        }
      } catch {}
    }
  }

  const CHECKBOX_KEYS = [
    'attendsNursery',
    'reached20Weeks',
    'disabilityPts7And8',
    'include800Plus',
    'sharedCustody',
    'withinNurserySchoolYear',
    'preschoolUnavailableExtTo4'
  ];

  function syncConditionalInputs() {
    const isSingle = state.householdType === 'single';
    const aFixed = state.parentAStatus === 'ulga_na_start' || state.parentAStatus === 'krus_uniformed';
    const bFixed = state.parentBStatus === 'ulga_na_start' || state.parentBStatus === 'krus_uniformed';
    const aBase = el('parentAZusBasePln');
    const bBase = el('parentBZusBasePln');
    const bStat = el('parentBStatus');
    if (aBase) aBase.disabled = aFixed;
    if (bBase) bBase.disabled = isSingle || bFixed;
    if (bStat) bStat.disabled = isSingle;
    const feeEl = el('nurseryStayFeePln');
    const mealEl = el('nurseryMealFeePln');
    const shareEl = el('parentStayFeeSharePln');
    const r20El = el('reached20Weeks');
    if (feeEl) feeEl.disabled = !state.attendsNursery;
    if (mealEl) mealEl.disabled = !state.attendsNursery;
    if (shareEl) shareEl.disabled = !state.attendsNursery || !state.sharedCustody;
    if (r20El) r20El.disabled = !state.attendsNursery || state.childAgeMonths !== 4;
  }

  function syncInputsFromState() {
    if (el('householdType')) el('householdType').value = state.householdType;
    if (el('parentAStatus')) el('parentAStatus').value = state.parentAStatus;
    if (el('parentBStatus')) el('parentBStatus').value = state.parentBStatus;
    for (const dk of Object.keys(drafts)) {
      if (el(dk)) el(dk).value = drafts[dk];
    }
    for (const bk of CHECKBOX_KEYS) {
      if (el(bk)) el(bk).checked = Boolean(state[bk]);
    }
    if (el('persistToggle')) el('persistToggle').checked = persistEnabled;
    syncConditionalInputs();
  }

  const PRESET_MAP = [
    ['coupleNursery1150', 'presetNursery1150Btn'],
    ['nurseryCliff2350', 'presetCliff2350Btn'],
    ['disabilityPrefZus', 'presetDisabilityBtn'],
    ['singleEarnerHome', 'presetSingleEarnerBtn']
  ];

  function statesEqual(a, b) {
    return Object.keys(DEFAULT_STATE).every(k => a[k] === b[k]);
  }

  function syncPresetChips() {
    for (const [key, btnId] of PRESET_MAP) {
      const btn = el(btnId);
      if (btn && btn.classList) btn.classList.toggle('is-active', statesEqual(state, SCENARIO_PRESETS[key]));
    }
  }

  let lastValidResult = null;

  function setFieldErr(fieldId, errId, msg) {
    const inp = el(fieldId);
    const err = el(errId);
    if (inp && typeof inp.setAttribute === 'function') inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) {
      err.textContent = msg || '';
      err.hidden = !msg;
    }
  }

  function setActionButtonsDisabled(disabled) {
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn']) {
      const b = el(id);
      if (b) b.disabled = disabled;
    }
  }

  function retractOutputs(reasonMsg) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = '—';
      if (pill.dataset) pill.dataset.status = 'err';
    }
    for (const barId of ['barWorkFill', 'barNurseryFill', 'barHomeFill']) {
      const b = el(barId);
      if (b && b.style) b.style.width = '0%';
    }
    for (const trId of ['trWork', 'trNursery', 'trHome']) {
      const tr = el(trId);
      if (tr && tr.classList) tr.classList.remove('is-best');
    }
    const ins = el('insightBanner');
    if (ins) {
      ins.textContent = reasonMsg;
      if (ins.dataset) ins.dataset.tone = 'err';
    }
    setActionButtonsDisabled(true);
  }

  function render() {
    const lang = getLang();
    const t = msgs[lang];

    const ageP = parseIntStrict(drafts.childAgeMonths, MIN_AGE_MONTHS, MAX_AGE_MONTHS);
    const feeP = parsePlnStrict(drafts.nurseryStayFeePln, MAX_NURSERY_FEE_GROSZE);
    const mealP = parsePlnStrict(drafts.nurseryMealFeePln, MAX_MEAL_FEE_GROSZE);
    const zaP = parsePlnStrict(drafts.parentAZusBasePln, MAX_ZUS_BASE_GROSZE);
    const zbP = parsePlnStrict(drafts.parentBZusBasePln, MAX_ZUS_BASE_GROSZE);
    const rkoP = parsePlnStrict(drafts.priorRkoClaimedPln, MAX_PRIOR_RKO_GROSZE);
    const shareP = parsePlnStrict(drafts.parentStayFeeSharePln, MAX_NURSERY_FEE_GROSZE);

    setFieldErr('childAgeMonths', 'errChildAgeMonths', ageP.ok ? '' : t.errChildAge);
    setFieldErr('nurseryStayFeePln', 'errNurseryStayFeePln', feeP.ok ? '' : t.errNurseryFee);
    setFieldErr('nurseryMealFeePln', 'errNurseryMealFeePln', mealP.ok ? '' : t.errMealFee);
    setFieldErr('parentAZusBasePln', 'errParentAZusBasePln', zaP.ok ? '' : t.errParentAZus);
    setFieldErr('parentBZusBasePln', 'errParentBZusBasePln', zbP.ok ? '' : t.errParentBZus);
    setFieldErr('priorRkoClaimedPln', 'errPriorRkoClaimedPln', rkoP.ok ? '' : t.errPriorRko);
    setFieldErr('parentStayFeeSharePln', 'errParentStayFeeSharePln', shareP.ok ? '' : t.errParentShareFee);

    const errBanner = el('errorBanner');
    const errMsg = el('errorBannerMsg');
    if (activeHashError) {
      if (errMsg) errMsg.textContent = t.errHash;
      if (errBanner) errBanner.hidden = false;
      retractOutputs(t.errHash);
      return;
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      let msg = t.errorRecovery;
      if (!ageP.ok) msg = t.errChildAge;
      else if (!feeP.ok) msg = t.errNurseryFee;
      else if (!mealP.ok) msg = t.errMealFee;
      else if (!zaP.ok) msg = t.errParentAZus;
      else if (!zbP.ok) msg = t.errParentBZus;
      else if (!rkoP.ok) msg = t.errPriorRko;
      else if (!shareP.ok) msg = t.errParentShareFee;
      if (errMsg) errMsg.textContent = msg;
      if (errBanner) errBanner.hidden = false;
      retractOutputs(msg);
      return;
    }

    if (errBanner) errBanner.hidden = true;
    lastValidResult = res;
    setActionButtonsDisabled(false);
    syncConditionalInputs();
    syncPresetChips();

    const f = g => fmtPlnGrosze(g, lang);
    const isPl = lang === 'pl-PL';
    const bestTrackName = t.trackNames[res.bestTrackCode] || t.trackNames[0];

    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.totalMonthlySupportGrosze);
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = bestTrackName;
      if (pill.dataset) {
        pill.dataset.status = res.nurseryFeeExceedsCeiling ? 'warn' : (res.bestTrackCode === 0 ? 'warn' : 'ok');
      }
    }

    if (el('heroSubOut')) {
      el('heroSubOut').textContent = isPl
        ? `Aktywny Rodzic ${f(res.bestTrackBenefitGrosze)} + 800+ ${f(res.rodzina800Grosze)} · Pozostało ${res.remainingWindowMonths} mies. w oknie 12–35`
        : `Aktywny Rodzic ${f(res.bestTrackBenefitGrosze)} + 800+ ${f(res.rodzina800Grosze)} · ${res.remainingWindowMonths} mo left in 12–35m window`;
    }

    const barMax = Math.max(res.capGrosze, 150000);
    const setBar = (fillId, valId, grosze) => {
      const fill = el(fillId);
      const val = el(valId);
      if (fill && fill.style) fill.style.width = `${Math.min(100, (grosze / barMax) * 100).toFixed(1)}%`;
      if (val) val.textContent = f(grosze);
    };
    setBar('barWorkFill', 'barWorkVal', res.workBenefitGrosze);
    setBar('barNurseryFill', 'barNurseryVal', res.nurseryBenefitGrosze);
    setBar('barHomeFill', 'barHomeVal', res.homeBenefitGrosze);

    if (el('kpiTrackOut')) el('kpiTrackOut').textContent = f(res.bestTrackBenefitGrosze);
    if (el('kpiTrackSub')) el('kpiTrackSub').textContent = bestTrackName;
    if (el('kpi800Out')) el('kpi800Out').textContent = f(res.rodzina800Grosze);
    if (el('kpi800Sub')) el('kpi800Sub').textContent = state.include800Plus ? t.note800On : t.note800Off;

    if (el('kpiNetFeeOut')) el('kpiNetFeeOut').textContent = f(res.parentNetStayFeeGrosze);
    if (el('kpiNetFeeSub')) {
      el('kpiNetFeeSub').textContent = state.attendsNursery
        ? (isPl ? `Z wyżywieniem: ${f(res.parentTotalNurseryCostGrosze)}` : `Incl. meals: ${f(res.parentTotalNurseryCostGrosze)}`)
        : t.noteNurseryOff;
    }

    if (el('kpiZusOut')) el('kpiZusOut').textContent = f(res.combinedZusBaseGrosze);
    if (el('kpiZusSub')) {
      el('kpiZusSub').textContent = res.activityQualified
        ? (isPl ? 'Warunek aktywności spełniony (≥ 4 806 zł)' : 'Activity test passed (≥ 4,806 PLN)')
        : (isPl ? 'Warunek aktywności niespełniony' : 'Activity test not met');
    }

    // Side-by-side 3-track table
    const in12to35 = state.childAgeMonths >= 12 && state.childAgeMonths <= 35;
    if (el('tdWorkStatus')) {
      el('tdWorkStatus').textContent = res.workBenefitGrosze > 0
        ? t.statusEligible
        : (state.attendsNursery ? t.statusExcluded : t.statusIneligible);
    }
    if (el('tdWorkAmt')) el('tdWorkAmt').textContent = f(res.workBenefitGrosze);
    if (el('tdWork800')) el('tdWork800').textContent = f(res.workBenefitGrosze + res.rodzina800Grosze);
    if (el('tdWorkNote')) {
      if (res.workBenefitGrosze > 0) el('tdWorkNote').textContent = t.noteWorkOk;
      else if (state.attendsNursery) {
        el('tdWorkNote').textContent = res.workBenefitIfNonNurseryGrosze > 0
          ? `${t.noteWorkNursery} (${isPl ? 'bez żłobka' : 'if non-nursery'}: ${f(res.workBenefitIfNonNurseryGrosze)})`
          : t.noteWorkNursery;
      } else if (!in12to35) el('tdWorkNote').textContent = t.noteWorkAge;
      else el('tdWorkNote').textContent = t.noteWorkZus;
    }

    if (el('tdNurseryStatus')) {
      el('tdNurseryStatus').textContent = res.nurseryBenefitGrosze > 0
        ? t.statusEligible
        : (res.nurseryFeeExceedsCeiling ? t.statusCliff : t.statusIneligible);
    }
    if (el('tdNurseryAmt')) el('tdNurseryAmt').textContent = f(res.nurseryBenefitGrosze);
    if (el('tdNursery800')) el('tdNursery800').textContent = f(res.nurseryBenefitGrosze + res.rodzina800Grosze);
    if (el('tdNurseryNote')) {
      if (res.nurseryBenefitGrosze > 0) el('tdNurseryNote').textContent = t.noteNurseryOk;
      else if (res.nurseryFeeExceedsCeiling) el('tdNurseryNote').textContent = t.noteNurseryCliff;
      else el('tdNurseryNote').textContent = t.noteNurseryOff;
    }

    if (el('tdHomeStatus')) el('tdHomeStatus').textContent = res.homeBenefitGrosze > 0 ? t.statusEligible : t.statusIneligible;
    if (el('tdHomeAmt')) el('tdHomeAmt').textContent = f(res.homeBenefitGrosze);
    if (el('tdHome800')) el('tdHome800').textContent = f(res.homeBenefitGrosze + res.rodzina800Grosze);
    if (el('tdHomeNote')) {
      if (res.homeBenefitGrosze > 0) {
        el('tdHomeNote').textContent = `${t.noteHomeOk} (${isPl ? 'do końca okna' : 'remaining'}: ${f(res.homeRemainingTotalGrosze)})`;
      } else if (!in12to35) el('tdHomeNote').textContent = t.noteHomeAge;
      else el('tdHomeNote').textContent = t.noteHomeExhausted;
    }

    if (el('td800Status')) el('td800Status').textContent = state.include800Plus ? t.statusEligible : t.statusExcluded;
    if (el('td800Amt')) el('td800Amt').textContent = f(res.rodzina800Grosze);
    if (el('td800Total')) el('td800Total').textContent = f(res.totalMonthlySupportGrosze);
    if (el('td800Note')) el('td800Note').textContent = state.include800Plus ? t.note800On : t.note800Off;

    for (const [code, trId] of [[1, 'trWork'], [2, 'trNursery'], [3, 'trHome']]) {
      const tr = el(trId);
      if (tr && tr.classList) tr.classList.toggle('is-best', res.bestTrackCode === code);
    }

    if (el('traceRuleVal')) {
      el('traceRuleVal').textContent = t.traceRuleTemplate.replace('{year}', String(LAW_META.taxYear));
    }

    const ins = el('insightBanner');
    if (ins) {
      if (res.nurseryFeeExceedsCeiling) {
        ins.textContent = isPl
          ? `Uwaga: opłata za pobyt przekracza ustawowy próg 2 200,00 zł (M.P. 2026 poz. 318), więc „Aktywnie w żłobku” wynosi 0,00 zł. Alternatywnie pozostaje „Aktywnie w domu” (${f(res.homeBenefitGrosze)}) lub zmiana formy opieki.`
          : `Warning: stay fee exceeds the 2,200.00 PLN statutory ceiling (M.P. 2026 poz. 318), so Aktywnie w żłobku is 0.00 PLN. Statutory fallback is Aktywnie w domu (${f(res.homeBenefitGrosze)}) if age 12–35m.`;
        if (ins.dataset) ins.dataset.tone = 'warn';
      } else if (state.attendsNursery && res.workBenefitIfNonNurseryGrosze > res.nurseryBenefitGrosze) {
        const diff = res.workBenefitIfNonNurseryGrosze - res.nurseryBenefitGrosze;
        ins.textContent = isPl
          ? `W żłobku ZUS pokrywa pełne czesne (${f(res.nurseryBenefitGrosze)}; dopłata nie przekracza faktycznej opłaty). Przy opiece domowej/niani „Aktywni rodzice w pracy” dałoby o ${f(diff)} więcej (${f(res.workBenefitIfNonNurseryGrosze)}).`
          : `In nursery, ZUS covers your actual stay fee (${f(res.nurseryBenefitGrosze)}). With non-nursery care, Aktywni rodzice w pracy would pay ${f(diff)} more (${f(res.workBenefitIfNonNurseryGrosze)}).`;
        if (ins.dataset) ins.dataset.tone = 'ok';
      } else if (res.bestTrackCode === 0) {
        ins.textContent = isPl
          ? `Dziecko (${state.childAgeMonths} mies.) znajduje się poza oknem 12–35 mies. i nie korzysta z kwalifikującej się opieki żłobkowej — przysługuje wyłącznie 800+ (${f(res.rodzina800Grosze)}).`
          : `Child (${state.childAgeMonths} mo) is outside the 12–35m window without eligible nursery care — only Rodzina 800+ (${f(res.rodzina800Grosze)}) applies.`;
        if (ins.dataset) ins.dataset.tone = 'warn';
      } else {
        ins.textContent = isPl
          ? `Najkorzystniejsza ścieżka: ${bestTrackName} (${f(res.bestTrackBenefitGrosze)}) + 800+ (${f(res.rodzina800Grosze)}) = ${f(res.totalMonthlySupportGrosze)} miesięcznie.`
          : `Optimal track: ${bestTrackName} (${f(res.bestTrackBenefitGrosze)}) + 800+ (${f(res.rodzina800Grosze)}) = ${f(res.totalMonthlySupportGrosze)}/month.`;
        if (ins.dataset) ins.dataset.tone = 'ok';
      }
    }
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const lang = getLang();
    const t = msgs[lang];
    const r = lastValidResult;
    const f = g => fmtPlnGrosze(g, lang);
    return [
      `${t.appTitle} (${r.ruleSetId})`,
      `${t.heroLabelBest}: ${f(r.totalMonthlySupportGrosze)}`,
      `- ${t.rowWork}: ${f(r.workBenefitGrosze)}`,
      `- ${t.rowNursery}: ${f(r.nurseryBenefitGrosze)}`,
      `- ${t.rowHome}: ${f(r.homeBenefitGrosze)}`,
      `- ${t.row800}: ${f(r.rodzina800Grosze)}`
    ].join('\n');
  }

  function translate() {
    const code = getLang();
    const t = msgs[code];
    if (doc.documentElement) doc.documentElement.lang = code;
    doc.title = t.appTitle;
    const langSel = el('language');
    if (langSel && langSel.options && langSel.options.length > 0) {
      langSel.options[0].textContent = t.auto;
      langSel.value = choice || 'auto';
    }
    for (const id of ['language', 'help', 'close']) {
      const node = el(id);
      if (node && typeof node.setAttribute === 'function') node.setAttribute('aria-label', t[id]);
    }
    if (el('undoStepBtn') && el('undoStepBtn').setAttribute) el('undoStepBtn').setAttribute('aria-label', t.undo);
    if (el('redoStepBtn') && el('redoStepBtn').setAttribute) el('redoStepBtn').setAttribute('aria-label', t.redo);
    if (typeof doc.querySelectorAll === 'function') {
      for (const node of doc.querySelectorAll('[data-text]')) {
        const key = node.dataset.text;
        if (t[key] !== undefined) node.textContent = t[key];
      }
    }
    const moreApps = el('moreApps');
    if (moreApps && moreApps.setAttribute) moreApps.setAttribute('aria-label', t.moreAppsAria);
    const fb = el('feedback');
    if (fb && fb.setAttribute) {
      const params = new URLSearchParams({ app: 'pl-aktywny-rodzic', v: releaseStr, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    render();
  }

  const verEl = el('version');
  if (verEl && releaseStr) verEl.textContent = releaseStr;
  if (isLawReviewDue(new Date()) && el('lawReview')) el('lawReview').hidden = false;
  if (storageCorrupted && el('storageBanner')) el('storageBanner').hidden = false;

  const langSel = el('language');
  if (langSel && typeof langSel.add === 'function' && typeof Option === 'function') {
    langSel.add(new Option('', 'auto'));
    for (const [code, obj] of Object.entries(msgs)) langSel.add(new Option(obj.name, code));
  }
  if (langSel) {
    langSel.onchange = () => {
      choice = matchLang(langSel.value);
      // P1-05: zero localStorage writes before opt-in!
      if (canWriteOptInStorage()) {
        try {
          if (choice) storage.setItem(langStorageKey, choice);
          else storage.removeItem(langStorageKey);
        } catch {}
      }
      translate();
    };
  }
  if (typeof win.addEventListener === 'function') {
    win.addEventListener('languagechange', () => { if (!choice) translate(); });
  }

  const dialog = el('helpDialog');
  if (el('help') && dialog) el('help').onclick = () => dialog.showModal();
  if (el('close') && dialog) el('close').onclick = () => dialog.close();
  if (dialog && typeof dialog.addEventListener === 'function') {
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }

  if (el('persistToggle')) {
    el('persistToggle').onchange = e => {
      const wantPersist = Boolean(e.target.checked);
      if (wantPersist && storage) {
        try {
          const nextGen = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          storage.setItem(persistGenKey, nextGen);
          storage.setItem(persistOptKey, '1');
          persistEnabled = true;
          localPersistGen = nextGen;
          saveStateIfOptIn();
          if (choice) storage.setItem(langStorageKey, choice);
        } catch {
          persistEnabled = false;
          localPersistGen = null;
        }
      } else {
        clearOptInStorage();
        resetHistory();
      }
    };
  }

  if (el('recoverStorageBtn')) {
    el('recoverStorageBtn').onclick = () => {
      clearOptInStorage();
      if (el('storageBanner')) el('storageBanner').hidden = true;
      resetHistory();
      applyState(DEFAULT_STATE, false);
    };
  }

  function applyState(next, recordUndo = true) {
    clearHashErrorOnUserAction();
    if (recordUndo) pushUndo(state);
    state = { ...next };
    for (const dk of Object.keys(drafts)) drafts[dk] = String(state[dk]);
    syncInputsFromState();
    saveStateIfOptIn();
    render();
  }

  function updateNonDraftField(patch) {
    clearHashErrorOnUserAction();
    pushUndo(state);
    state = { ...state, ...patch };
    if (el('householdType')) el('householdType').value = state.householdType;
    if (el('parentAStatus')) el('parentAStatus').value = state.parentAStatus;
    if (el('parentBStatus')) el('parentBStatus').value = state.parentBStatus;
    for (const bk of CHECKBOX_KEYS) {
      if (el(bk)) el(bk).checked = Boolean(state[bk]);
    }
    syncConditionalInputs();
    saveStateIfOptIn();
    render();
  }

  for (const [key, btnId] of PRESET_MAP) {
    if (el(btnId)) el(btnId).onclick = () => applyState(SCENARIO_PRESETS[key], true);
  }

  if (el('householdType')) el('householdType').onchange = e => updateNonDraftField({ householdType: e.target.value });
  if (el('parentAStatus')) el('parentAStatus').onchange = e => updateNonDraftField({ parentAStatus: e.target.value });
  if (el('parentBStatus')) el('parentBStatus').onchange = e => updateNonDraftField({ parentBStatus: e.target.value });

  for (const bk of CHECKBOX_KEYS) {
    if (el(bk)) el(bk).onchange = e => updateNonDraftField({ [bk]: Boolean(e.target.checked) });
  }

  function bindDraftInput(id, parser) {
    const node = el(id);
    if (!node) return;
    node.oninput = e => {
      clearHashErrorOnUserAction();
      drafts[id] = e.target.value;
      const p = parser(e.target.value);
      if (p.ok && state[id] !== p.value) {
        pushUndo(state);
        state = { ...state, [id]: p.value };
        saveStateIfOptIn();
      }
      render();
    };
  }
  bindDraftInput('childAgeMonths', v => parseIntStrict(v, MIN_AGE_MONTHS, MAX_AGE_MONTHS));
  bindDraftInput('nurseryStayFeePln', v => parsePlnStrict(v, MAX_NURSERY_FEE_GROSZE));
  bindDraftInput('nurseryMealFeePln', v => parsePlnStrict(v, MAX_MEAL_FEE_GROSZE));
  bindDraftInput('parentAZusBasePln', v => parsePlnStrict(v, MAX_ZUS_BASE_GROSZE));
  bindDraftInput('parentBZusBasePln', v => parsePlnStrict(v, MAX_ZUS_BASE_GROSZE));
  bindDraftInput('priorRkoClaimedPln', v => parsePlnStrict(v, MAX_PRIOR_RKO_GROSZE));
  bindDraftInput('parentStayFeeSharePln', v => parsePlnStrict(v, MAX_NURSERY_FEE_GROSZE));

  if (el('undoStepBtn')) {
    el('undoStepBtn').onclick = () => {
      if (!undoStack.length) return;
      redoStack.push({ ...state });
      const prev = undoStack.pop();
      applyState(prev, false);
      syncHistoryButtons();
    };
  }
  if (el('redoStepBtn')) {
    el('redoStepBtn').onclick = () => {
      if (!redoStack.length) return;
      undoStack.push({ ...state });
      const next = redoStack.pop();
      applyState(next, false);
      syncHistoryButtons();
    };
  }

  function doReset() {
    applyState(DEFAULT_STATE, false);
    resetHistory();
    showToast(msgs[getLang()].toastReset);
  }
  if (el('resetBtn')) el('resetBtn').onclick = doReset;
  if (el('errorReset')) el('errorReset').onclick = doReset;

  if (el('copySummaryBtn')) {
    el('copySummaryBtn').onclick = async () => {
      const t = msgs[getLang()];
      if (!lastValidResult) {
        showToast(t.toastInvalid);
        return;
      }
      const summary = buildSummaryText();
      try {
        if (nav.clipboard && typeof nav.clipboard.writeText === 'function') {
          await nav.clipboard.writeText(summary);
          showToast(t.toastCopied);
        } else {
          showToast(t.toastCopyFailed);
        }
      } catch {
        showToast(t.toastCopyFailed);
      }
    };
  }

  if (el('shareBtn')) {
    el('shareBtn').onclick = async () => {
      const t = msgs[getLang()];
      const includeScenario = Boolean(el('shareIncludeScenarioBtn') && el('shareIncludeScenarioBtn').checked);
      const cleanUrl = (() => {
        try {
          const u = new URL(loc.href);
          u.search = '';
          u.hash = '';
          return u.href;
        } catch {
          return loc.href || '';
        }
      })();
      const payload = { title: t.appTitle, url: cleanUrl };
      if (includeScenario && lastValidResult) {
        payload.text = buildSummaryText();
      }
      try {
        if (typeof nav.share === 'function') {
          await nav.share(payload);
          showToast(t.toastShared);
        } else if (nav.clipboard && typeof nav.clipboard.writeText === 'function') {
          const clipText = payload.text ? `${payload.text}\n${cleanUrl}` : cleanUrl;
          await nav.clipboard.writeText(clipText);
          showToast(t.toastShared);
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        showToast(t.toastCopyFailed);
      }
    };
  }

  if (el('printBtn')) {
    el('printBtn').onclick = () => {
      if (!lastValidResult) {
        showToast(msgs[getLang()].toastInvalid);
        return;
      }
      if (typeof win.print === 'function') win.print();
    };
  }

  if (el('exportCsvBtn')) {
    el('exportCsvBtn').onclick = () => {
      if (!lastValidResult) {
        showToast(msgs[getLang()].toastInvalid);
        return;
      }
      const r = lastValidResult;
      const toPln = g => (g / 100).toFixed(2);
      const rows = [
        ['Field', 'Value'],
        ['RuleSet', r.ruleSetId],
        ['HouseholdType', r.input.householdType],
        ['ChildAgeMonths', r.input.childAgeMonths],
        ['AttendsNursery', r.input.attendsNursery],
        ['NurseryStayFeePLN', r.input.nurseryStayFeePln],
        ['NurseryMealFeePLN', r.input.nurseryMealFeePln],
        ['CombinedZusBasePLN', toPln(r.combinedZusBaseGrosze)],
        ['ActivityQualified', r.activityQualified],
        ['WorkBenefitPLN', toPln(r.workBenefitGrosze)],
        ['NurseryBenefitPLN', toPln(r.nurseryBenefitGrosze)],
        ['HomeBenefitPLN', toPln(r.homeBenefitGrosze)],
        ['Rodzina800PLN', toPln(r.rodzina800Grosze)],
        ['BestTrackCode', r.bestTrackCode],
        ['TotalMonthlySupportPLN', toPln(r.totalMonthlySupportGrosze)],
        ['ParentNetStayFeePLN', toPln(r.parentNetStayFeeGrosze)]
      ];
      const csv = '\uFEFF' + rows.map(line => line.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\r\n');
      const URLApi = env.URL || (typeof URL !== 'undefined' ? URL : null);
      const BlobApi = env.Blob || (typeof Blob !== 'undefined' ? Blob : null);
      if (BlobApi && URLApi && typeof URLApi.createObjectURL === 'function' && typeof doc.createElement === 'function') {
        const blob = new BlobApi([csv], { type: 'text/csv;charset=utf-8' });
        const url = URLApi.createObjectURL(blob);
        const a = doc.createElement('a');
        a.href = url;
        a.download = 'pl-aktywny-rodzic-2026.csv';
        if (doc.body && typeof doc.body.append === 'function') doc.body.append(a);
        if (typeof a.click === 'function') a.click();
        if (typeof a.remove === 'function') a.remove();
        setTimeout(() => { if (typeof URLApi.revokeObjectURL === 'function') URLApi.revokeObjectURL(url); }, 1000);
      }
      showToast(msgs[getLang()].toastCsv);
      return csv;
    };
  }

  if (typeof win.addEventListener === 'function') {
    win.addEventListener('hashchange', () => {
      syncHashStatus();
      resetHistory();
      render();
    });
    win.addEventListener('storage', e => {
      if (!e || e.key === null || e.key === persistOptKey || e.key === persistGenKey || e.key === stateStorageKey) {
        if (!storage || storage.getItem(persistOptKey) !== '1' || storage.getItem(persistGenKey) !== localPersistGen) {
          persistEnabled = false;
          localPersistGen = null;
          if (el('persistToggle')) el('persistToggle').checked = false;
          resetHistory();
        }
      }
    });
  }

  globalThis.webAppCanReload = () => statesEqual(state, DEFAULT_STATE) && !activeHashError;
  syncInputsFromState();
  syncHistoryButtons();
  translate();

  return {
    getState: () => ({ ...state }),
    getDrafts: () => ({ ...drafts }),
    getLastValidResult: () => lastValidResult,
    syncHashStatus,
    render
  };
}

if (typeof document !== 'undefined') {
  mountWorkbench();
}

if (isNodeCjs) {
  module.exports = {
    LAW_META,
    isLawReviewDue,
    MIN_AGE_MONTHS,
    MAX_AGE_MONTHS,
    MAX_NURSERY_FEE_GROSZE,
    MAX_MEAL_FEE_GROSZE,
    MAX_ZUS_BASE_GROSZE,
    MAX_PRIOR_RKO_GROSZE,
    DEFAULT_STATE,
    SCENARIO_PRESETS,
    fmtPlnGrosze,
    fmtSignedPlnGrosze,
    roundMajorPlnToGroszeBigInt,
    parsePlnStrict,
    parseIntStrict,
    normalizeStateRuntime,
    encodeScenarioHash,
    parseScenarioHash,
    parseScenarioHashStatus,
    computePlAktywnyRodzic,
    evaluateRuntimeWithDrafts,
    mountWorkbench
  };
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  const L = {en:'Share this app','zh-TW':'分享這個 App','zh-CN':'分享这个 App',ja:'このアプリを共有',ko:'이 앱 공유하기',es:'Compartir esta app',pt:'Compartilhar este app',fr:'Partager cette app',de:'Diese App teilen',it:'Condividi questa app',ru:'Поделиться приложением',tr:'Bu uygulamayı paylaş',ar:'شارك هذا التطبيق',hi:'यह ऐप शेयर करें',bn:'এই অ্যাপটি শেয়ার করুন',id:'Bagikan aplikasi ini',vi:'Chia sẻ ứng dụng này',th:'แชร์แอปนี้',da:'Del denne app',fi:'Jaa tämä sovellus',nl:'Deel deze app',no:'Del denne appen',nb:'Del denne appen',pl:'Udostępnij tę aplikację',sv:'Dela den här appen',ms:'Kongsi aplikasi ini',tl:'Ibahagi ang app na ito',fil:'Ibahagi ang app na ito'};
  const syncLabel = () => {
    const lang = (document.documentElement.lang || 'en').trim();
    b.textContent = L[lang] || L[lang.split('-')[0]] || L.en;
  };
  syncLabel();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
