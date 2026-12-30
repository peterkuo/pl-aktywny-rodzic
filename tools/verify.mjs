import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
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
  DEFAULT_STATE,
  mountWorkbench
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  assert.equal(plan.status, 'planned');
});

test('HTML metadata, manual update control, static traceRuleVal, and offline HTML parity', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="pl-PL"[^>]*\bdata-region="PL"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(page, /id="traceRuleVal"[^>]*>—<\/span>/);
  assert.doesNotMatch(page, /id="traceRuleVal"[^>]*>.*2026/);
  assert.equal(read('offline.html'), offlineHTML());
});

test('bilingual pl-PL + en dictionary is complete and safe', () => {
  assert.deepEqual(Object.keys(messages), ['pl-PL', 'en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages['pl-PL'])) {
      if (field === 'trackNames') {
        assert.equal(Object.keys(t.trackNames).length, 4);
      } else {
        assert.ok(t[field]?.trim(), `${lang}.${field}`);
      }
    }
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(t[field], `missing data-text key ${field} in ${lang}`);
    }
  }
  assert.equal(detectLanguage(['pl']), 'pl-PL');
  assert.equal(detectLanguage(['en-GB']), 'en');
  assert.equal(detectLanguage([], 'de-DE'), 'pl-PL');
});

test('all 34 independent-hand-calculation Oracles match computePlAktywnyRodzic exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 34);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computePlAktywnyRodzic(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} should evaluate ok: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('strict API validation, all 5 shared guardrails & privacy.share=none', () => {
  assert.equal(LAW_META.region, 'PL');
  assert.equal(LAW_META.timeZone, 'Europe/Warsaw');
  assert.equal(LAW_META.effectiveFrom, '2026-01-01');
  assert.equal(LAW_META.effectiveTo, '2026-12-31');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-01T00:00:00+01:00')), true);

  assert.equal(fmtPlnGrosze(195000, 'pl-PL'), '1\u00A0950,00\u00A0zł');
  assert.equal(fmtPlnGrosze(195000, 'en'), '1,950.00\u00A0PLN');
  assert.equal(fmtSignedPlnGrosze(-50000, 'pl-PL'), '−500,00\u00A0zł');
  assert.equal(roundMajorPlnToGroszeBigInt(1441.805), 144181n);

  // Unknown key, Symbol key, explicit undefined rejected
  assert.equal(computePlAktywnyRodzic({ unknownKey: 1 }).ok, false);
  assert.equal(computePlAktywnyRodzic({ [Symbol('x')]: 1 }).ok, false);
  assert.equal(computePlAktywnyRodzic({ nurseryStayFeePln: undefined }).ok, false);
  // Conflicting evaluationDate rejected & out-of-window 2027 rejected
  assert.equal(
    computePlAktywnyRodzic({ evaluationDate: '2026-05-01' }, { evaluationDate: '2026-06-01' }).ok,
    false
  );
  assert.equal(
    computePlAktywnyRodzic({}, { evaluationDate: '2027-01-01' }).ok,
    false
  );

  // Invalid draft retracts
  const badDraft = evaluateRuntimeWithDrafts(DEFAULT_STATE, { nurseryStayFeePln: '2200.001' });
  assert.equal(badDraft.ok, false);
  assert.equal(badDraft.actionsAllowed, false);
  assert.equal(badDraft.errorField, 'nurseryStayFeePln');

  // privacy.share === "none" & empty-# recovery
  assert.equal(encodeScenarioHash(DEFAULT_STATE), '');
  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#').status, 'empty');
  assert.equal(parseScenarioHashStatus('#?bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#fee=1150').status, 'invalid');
  assert.equal(parseScenarioHash('#fee=1150'), null);

  assert.deepEqual(normalizeStateRuntime({}), DEFAULT_STATE);
  assert.equal(parsePlnStrict('1441,80').value, '1441.80');
  assert.equal(parsePlnStrict(2200.001).ok, false);
  assert.equal(computePlAktywnyRodzic({ nurseryStayFeePln: 2200.001 }).ok, false);
  assert.equal(parseIntStrict('18', 0, 59).ok, true);
  assert.equal(parseIntStrict('59', 0, 59).ok, true);
  assert.equal(parseIntStrict('60', 0, 59).ok, false);
});

test('real workbench lifecycle: opt-in storage, Copy/Share/CSV/Print onclick, AbortError & draft preservation', async () => {
  const nodes = new Map();
  const makeNode = id => {
    const classes = new Set();
    const attrs = new Map();
    return {
      id,
      value: '',
      checked: false,
      disabled: false,
      hidden: false,
      textContent: '',
      style: {},
      dataset: {},
      options: [],
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, force) => (force ? classes.add(c) : classes.delete(c)),
        contains: c => classes.has(c)
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) ?? null,
      addEventListener: () => {},
      showModal: () => {},
      close: () => {}
    };
  };

  const allIds = [
    'version', 'lawReview', 'storageBanner', 'errorBanner', 'errorBannerMsg', 'errorReset',
    'undoStepBtn', 'redoStepBtn', 'help', 'helpDialog', 'close', 'language', 'persistToggle',
    'recoverStorageBtn', 'moreApps', 'feedback', 'toast',
    'presetNursery1150Btn', 'presetCliff2350Btn', 'presetDisabilityBtn', 'presetSingleEarnerBtn',
    'householdType', 'childAgeMonths', 'nurseryStayFeePln', 'nurseryMealFeePln',
    'parentAZusBasePln', 'parentAStatus', 'parentBZusBasePln', 'parentBStatus', 'priorRkoClaimedPln', 'parentStayFeeSharePln',
    'errChildAgeMonths', 'errNurseryStayFeePln', 'errNurseryMealFeePln',
    'errParentAZusBasePln', 'errParentBZusBasePln', 'errPriorRkoClaimedPln', 'errParentStayFeeSharePln',
    'attendsNursery', 'reached20Weeks', 'disabilityPts7And8', 'include800Plus', 'sharedCustody', 'withinNurserySchoolYear', 'preschoolUnavailableExtTo4',
    'copySummaryBtn', 'shareBtn', 'shareIncludeScenarioBtn', 'exportCsvBtn', 'printBtn', 'resetBtn',
    'traceRuleVal', 'heroLabelOut', 'statusPill', 'heroTotalOut', 'heroSubOut',
    'barWorkFill', 'barWorkVal', 'barNurseryFill', 'barNurseryVal', 'barHomeFill', 'barHomeVal',
    'kpiTrackOut', 'kpiTrackSub', 'kpi800Out', 'kpi800Sub', 'kpiNetFeeOut', 'kpiNetFeeSub', 'kpiZusOut', 'kpiZusSub',
    'insightBanner',
    'trWork', 'tdWorkStatus', 'tdWorkAmt', 'tdWork800', 'tdWorkNote',
    'trNursery', 'tdNurseryStatus', 'tdNurseryAmt', 'tdNursery800', 'tdNurseryNote',
    'trHome', 'tdHomeStatus', 'tdHomeAmt', 'tdHome800', 'tdHomeNote',
    'tr800', 'td800Status', 'td800Amt', 'td800Total', 'td800Note'
  ];
  for (const id of allIds) nodes.set(id, makeNode(id));

  const storeMap = new Map();
  let writeCount = 0;
  const mockStorage = {
    getItem: k => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => { writeCount += 1; storeMap.set(k, String(v)); },
    removeItem: k => { storeMap.delete(k); }
  };

  let copiedText = '';
  let sharePayloads = [];
  let shareShouldAbort = false;
  let printCount = 0;
  let createdDownload = null;

  const winListeners = new Map();
  const mockEnv = {
    document: {
      documentElement: { lang: 'pl-PL' },
      title: '',
      body: { append: () => {} },
      getElementById: id => nodes.get(id) || null,
      querySelectorAll: () => [],
      createElement: () => {
        const a = { href: '', download: '', click: () => { createdDownload = a.download; }, remove: () => {} };
        return a;
      }
    },
    window: {
      print: () => { printCount += 1; },
      addEventListener: (ev, fn) => {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      }
    },
    location: {
      search: '',
      hash: '',
      href: 'https://peterkuo.github.io/pl-aktywny-rodzic/?income=6000#abc',
      protocol: 'https:'
    },
    navigator: {
      languages: ['pl-PL'],
      language: 'pl-PL',
      clipboard: { writeText: async txt => { copiedText = txt; } },
      share: async payload => {
        if (shareShouldAbort) {
          const e = new Error('User cancelled');
          e.name = 'AbortError';
          throw e;
        }
        sharePayloads.push(payload);
      }
    },
    localStorage: mockStorage,
    history: { replaceState: () => {} },
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
    Blob: class MockBlob { constructor(parts) { this.parts = parts; } },
    messages,
    matchLanguage,
    detectLanguage,
    RELEASE: 'v001'
  };

  const wb = mountWorkbench(mockEnv);
  assert.ok(wb);
  // 0 localStorage writes before opt-in!
  assert.equal(writeCount, 0);
  assert.equal(nodes.get('heroTotalOut').textContent, '1\u00A0950,00\u00A0zł');
  assert.equal(nodes.get('tdNursery800').textContent, '1\u00A0950,00\u00A0zł');
  assert.equal(nodes.get('tdHome800').textContent, '1\u00A0300,00\u00A0zł');
  assert.equal(nodes.get('tdWork800').textContent, '800,00\u00A0zł');
  assert.match(nodes.get('traceRuleVal').textContent, /2026/);

  // P1-05: language switch before opt-in writes 0 keys to localStorage
  nodes.get('language').value = 'en';
  nodes.get('language').onchange();
  assert.equal(writeCount, 0);
  nodes.get('language').value = 'pl-PL';
  nodes.get('language').onchange();
  assert.equal(writeCount, 0);

  // Copy Summary
  await nodes.get('copySummaryBtn').onclick();
  assert.match(copiedText, /1\u00A0950,00\u00A0zł/);

  // P1-06: Share OFF strips BOTH query string (?income=6000) AND hash (#abc), NO text summary
  nodes.get('shareIncludeScenarioBtn').checked = false;
  await nodes.get('shareBtn').onclick();
  assert.equal(sharePayloads.length, 1);
  assert.equal(sharePayloads[0].url, 'https://peterkuo.github.io/pl-aktywny-rodzic/');
  assert.equal(sharePayloads[0].text, undefined);

  // Share ON (includes summary + clean URL)
  nodes.get('shareIncludeScenarioBtn').checked = true;
  await nodes.get('shareBtn').onclick();
  assert.equal(sharePayloads.length, 2);
  assert.equal(sharePayloads[1].url, 'https://peterkuo.github.io/pl-aktywny-rodzic/');
  assert.match(sharePayloads[1].text, /1\u00A0950,00\u00A0zł/);

  // Share AbortError handled silently without error toast
  shareShouldAbort = true;
  nodes.get('toast').textContent = 'CLEAN';
  await nodes.get('shareBtn').onclick();
  assert.equal(nodes.get('toast').textContent, 'CLEAN');
  shareShouldAbort = false;

  // CSV & Print
  const csvOut = nodes.get('exportCsvBtn').onclick();
  assert.match(csvOut, /TotalMonthlySupportPLN","1950\.00"/);
  assert.equal(createdDownload, 'pl-aktywny-rodzic-2026.csv');
  nodes.get('printBtn').onclick();
  assert.equal(printCount, 1);

  // Opt-in storage writes only after opt-in, and clears + resets history on opt-out
  nodes.get('persistToggle').checked = true;
  nodes.get('persistToggle').onchange({ target: { checked: true } });
  assert.ok(writeCount >= 2);
  assert.equal(mockStorage.getItem('pl-aktywny-rodzic.persist'), '1');

  // P1-04: 2-tab cross-tab opt-out generation fence prevents stale Tab A from writing back!
  nodes.get('disabilityPts7And8').onchange({ target: { checked: true } });
  assert.equal(nodes.get('undoStepBtn').disabled, false);
  // Simulate Tab B opting out: bump gen & remove persist/state keys, fire storage event
  mockStorage.setItem('pl-aktywny-rodzic.persist.gen', '999');
  mockStorage.removeItem('pl-aktywny-rodzic.persist');
  mockStorage.removeItem('pl-aktywny-rodzic.state.v1');
  const writesAfterTabBOptOut = writeCount;
  for (const fn of winListeners.get('storage') || []) {
    fn({ key: 'pl-aktywny-rodzic.persist' });
  }
  assert.equal(nodes.get('persistToggle').checked, false);
  assert.equal(nodes.get('undoStepBtn').disabled, true);
  // Stale Tab A edit MUST NOT write back to localStorage!
  nodes.get('disabilityPts7And8').onchange({ target: { checked: false } });
  assert.equal(writeCount, writesAfterTabBOptOut);
  assert.equal(mockStorage.getItem('pl-aktywny-rodzic.state.v1'), null);

  // Explicit opt-out also clears storage & resets history
  nodes.get('persistToggle').checked = true;
  nodes.get('persistToggle').onchange({ target: { checked: true } });
  nodes.get('persistToggle').checked = false;
  nodes.get('persistToggle').onchange({ target: { checked: false } });
  assert.equal(mockStorage.getItem('pl-aktywny-rodzic.persist'), null);
  assert.equal(mockStorage.getItem('pl-aktywny-rodzic.state.v1'), null);
  assert.equal(mockStorage.getItem('pl-aktywny-rodzic.language'), null);
  assert.equal(nodes.get('undoStepBtn').disabled, true);

  // Invalid draft preserved when toggling checkbox / select & outputs stay retracted
  nodes.get('nurseryStayFeePln').oninput({ target: { value: 'abc' } });
  assert.equal(nodes.get('heroTotalOut').textContent, '—');
  assert.equal(nodes.get('copySummaryBtn').disabled, true);
  assert.equal(nodes.get('exportCsvBtn').disabled, true);
  assert.equal(nodes.get('printBtn').disabled, true);

  nodes.get('disabilityPts7And8').onchange({ target: { checked: true } });
  assert.equal(wb.getDrafts().nurseryStayFeePln, 'abc');
  assert.equal(nodes.get('heroTotalOut').textContent, '—');
  assert.equal(nodes.get('exportCsvBtn').disabled, true);
});

test('directory names and preview whitelist valid', () => {
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('calc-kit.js'), true);
  assert.equal(isAllowedPreviewFile('calc-descriptor.js'), true);
  assert.equal(isAllowedPreviewFile('calc.js'), true);
});
