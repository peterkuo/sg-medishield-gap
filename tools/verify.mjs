import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getSingaporeTodayIso,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtSgdCents,
  formatCentsForInput,
  parseSgdCentsStrict,
  parseIntStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeSgMediShieldGap
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, static traceRuleVal = —, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="en"[^>]*\bdata-region="SG"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes for strict CSP');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual en + zh dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'zh']);
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages.zh).sort();
  assert.deepEqual(zhKeys, enKeys);
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of enKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
  }
  assert.equal(matchLanguage('en-SG'), 'en');
  assert.equal(matchLanguage('zh-SG'), 'zh');
  assert.equal(matchLanguage('zh-CN'), 'zh');
  assert.equal(detectLanguage(['ms-SG']), 'en');
});

test('All 32 independent-hand-calculation Oracles match BOTH computeSgMediShieldGap AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));
  assert.ok(oracleDoc.cases.length >= 30, 'Must have 30+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeSgMediShieldGap(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeSgMediShieldGap failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.input }, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      assert.equal(String(res[k]), String(exp), `${c.id}.${k}`);
      assert.equal(String(nat.snapshot.outputs[k]), String(exp), `${c.id}.native.${k}`);
    }
  }
});

test('Dual-layer cross-field contradiction rejection in BOTH calc.js AND native descriptor engine', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'inpatient 0 days', patch: { setting: 'inpatient', normalWardDays: '0', icuDays: '0' }, errField: 'normalWardDays' },
    { name: 'surgicalBill > 0 without table', patch: { surgicalTable: 'none', surgicalBillSgd: '500.00' }, errField: 'surgicalTable' },
    { name: 'priorDeductible > priorClaimable', patch: { priorDeductiblePaidSgd: '1000.00', priorClaimableAccumulatedSgd: '500.00' }, errField: 'priorDeductiblePaidSgd' },
    { name: 'VWO tier on non-dialysis', patch: { setting: 'outpatient', outpatientType: 'cancer_services', outpatientTier: 'vwo' }, errField: 'outpatientTier' },
    { name: 'CDL limit below $200', patch: { setting: 'outpatient', outpatientType: 'cancer_drug_t1', cdlMonthlyLimitSgd: '150.00' }, errField: 'cdlMonthlyLimitSgd' }
  ];

  for (const c of contradictions) {
    const r = computeSgMediShieldGap(c.patch, { evaluationDate: '2026-12-15' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-12-15' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  // Out-of-window retracts immediately
  assert.equal(computeSgMediShieldGap({}, { evaluationDate: '2027-01-01' }).ok, false);
  assert.equal(computeSgMediShieldGap({}, { evaluationDate: '2026-11-30' }).ok, false);

  // Conflicting Sgd + Cents, unknown key, Symbol key, non-enumerable key rejected
  assert.equal(computeSgMediShieldGap({ wardBillSgd: '100.00', wardBillCents: 10000 }, { evaluationDate: '2026-12-15' }).ok, false);
  assert.equal(computeSgMediShieldGap({ unknownField: 1 }, { evaluationDate: '2026-12-15' }).ok, false);
  assert.equal(computeSgMediShieldGap({ [Symbol('x')]: 1 }, { evaluationDate: '2026-12-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'icuDays', { value: 1, enumerable: false });
  assert.equal(computeSgMediShieldGap(nonEnum, { evaluationDate: '2026-12-15' }).ok, false);
});

test('Scenario hash round-trip, invalid hash rejection, formatters & directory names', () => {
  const hash = encodeScenarioHash(DEFAULT_STATE);
  const parsed = parseScenarioHash(hash);
  assert.deepEqual(parsed, DEFAULT_STATE);
  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#s=inpatient&nd=0&id=0').status, 'invalid');

  assert.equal(fmtSgdCents(730750, 'en'), 'S$7,307.50');
  assert.equal(fmtSgdCents(730750, 'zh'), 'S$7,307.50');
  assert.equal(formatCentsForInput(217000), '2170.00');
  assert.equal(parseSgdCentsStrict('8600.00').cents, 860000);
  assert.equal(parseSgdCentsStrict('8,600.00').ok, false);
  assert.equal(parseIntStrict('80', 1, 120).value, 80);
  assert.equal(parseIntStrict('0', 1, 120).ok, false);

  assert.equal(typeof getSingaporeTodayIso(new Date('2026-12-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-12-15T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-01T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { icuDays: 'abc' }, { evaluationDate: '2026-12-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));

  // P2-03: encodeScenarioHash omits hidden/inapplicable fields
  const outHash = encodeScenarioHash({
    ...DEFAULT_STATE,
    setting: 'outpatient',
    outpatientType: 'dialysis',
    outpatientTier: 'subsidised',
    wardBillCents: 200000,
    surgicalTable: '7C',
    surgicalBillCents: 999900,
    useMedisaveBalanceCap: '0',
    availableMedisaveBalanceCents: 888800
  });
  assert.doesNotMatch(outHash, /\b(?:sb|ib|st|nd|id|w|bal)=/, 'Outpatient hash must omit hidden inpatient/surgical/balance fields');
});

test('R1 P1-01, P1-02, P1-03 & P2-01/P2-04 storage & hidden-draft UI regressions in VM', async () => {
  const vm = await import('node:vm');

  function makeMockApp({ initialStorage = {}, failSetKey = null, failRemoveKey = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    const elements = new Map();
    const listeners = new Map();
    const makeEl = id => {
      const attrs = {};
      const classes = new Set();
      const node = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          add: c => classes.add(c),
          remove: c => classes.delete(c),
          toggle: (c, f) => (f ? classes.add(c) : classes.delete(c)),
          contains: c => classes.has(c)
        },
        setAttribute: (k, v) => { attrs[k] = String(v); },
        getAttribute: k => (Object.hasOwn(attrs, k) ? attrs[k] : null),
        addEventListener: (ev, fn) => {
          const key = `${id}:${ev}`;
          if (!listeners.has(key)) listeners.set(key, []);
          listeners.get(key).push(fn);
        },
        click: () => { for (const fn of (listeners.get(`${id}:click`) || [])) fn({ target: node }); },
        trigger: (ev, val) => {
          if (val !== undefined) node.value = val;
          for (const fn of (listeners.get(`${id}:${ev}`) || [])) fn({ target: node });
        }
      };
      elements.set(id, node);
      return node;
    };

    const html = read('index.html');
    for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
      const n = makeEl(id);
      const dm = new RegExp(`id="${id}"[^>]*data-aria-label="([^"]+)"`).exec(html);
      if (dm) n.setAttribute('data-aria-label', dm[1]);
    }

    let currentFailSet = failSetKey;
    let currentFailRemove = failRemoveKey;
    const removeOrder = [];
    const localStorage = {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        if (currentFailSet && k === currentFailSet) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        removeOrder.push(k);
        if (currentFailRemove && k === currentFailRemove) throw new Error('RemoveFailed');
        store.delete(k);
      }
    };

    const ctx = vm.createContext({
      console,
      setTimeout: () => 0,
      clearTimeout: () => {},
      URLSearchParams,
      Intl,
      Date,
      BigInt,
      crypto: globalThis.crypto,
      localStorage,
      navigator: { languages: ['en-SG'], language: 'en-SG' },
      location: { hash: '', origin: 'https://example.test', pathname: '/', search: '' },
      history: { state: null, replaceState: () => {} },
      window: { addEventListener: () => {}, print: () => {} },
      document: {
        documentElement: { lang: 'en' },
        visibilityState: 'visible',
        getElementById: id => elements.get(id) || null,
        querySelector: () => null,
        querySelectorAll: sel => {
          if (sel === '[data-aria-label]') return [...elements.values()].filter(n => n.getAttribute('data-aria-label'));
          return [];
        },
        addEventListener: () => {}
      }
    });
    ctx.globalThis = ctx;
    for (const f of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
      vm.runInContext(read(f), ctx, { filename: f });
    }
    return {
      store, elements, removeOrder,
      setFailSet: k => { currentFailSet = k; },
      setFailRemove: k => { currentFailRemove = k; }
    };
  }

  // P1-01: Owned retry on QuotaExceededError must NOT wipe previously saved valid data
  {
    const m = makeMockApp();
    m.elements.get('wardBillIn').trigger('input', '12345.67');
    m.elements.get('saveLocalBtn').click();
    assert.equal(m.store.get('sg-medishield-gap.storageOptIn'), '1');
    const savedBefore = m.store.get('sg-medishield-gap.state.v2');
    assert.ok(savedBefore.includes('1234567'));

    m.setFailSet('sg-medishield-gap.state.v2');
    m.elements.get('wardBillIn').trigger('input', '9999.00'); // pauses opt-in
    assert.equal(m.elements.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');
    m.elements.get('saveLocalBtn').click(); // retry while quota still exceeded on state.v2
    assert.equal(m.store.get('sg-medishield-gap.state.v2'), savedBefore, 'Owned retry failure must preserve prior saved snapshot');
    assert.equal(m.store.get('sg-medishield-gap.storageOptIn'), '1');
    assert.equal(m.elements.get('toastText').textContent, messages.en.toastSaveFailed);

    // Owned retry partial write: state.v2 succeeds but language throws -> must restore $12,345.67 snapshot!
    m.setFailSet('sg-medishield-gap.language');
    m.elements.get('saveLocalBtn').click();
    assert.equal(m.store.get('sg-medishield-gap.state.v2'), savedBefore, 'Partial retry failure on LANG_KEY must restore prior state.v2 snapshot');
    assert.equal(m.store.get('sg-medishield-gap.storageOptIn'), '1');
    assert.equal(m.elements.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');
    assert.equal(m.elements.get('toastText').textContent, messages.en.toastSaveFailed);
  }

  // P1-02: Initial opt-in rollback fails fast on data key error WITHOUT removing OPTIN_KEY or OPTIN_GEN_KEY
  {
    const m = makeMockApp({ failSetKey: 'sg-medishield-gap.language', failRemoveKey: 'sg-medishield-gap.state.v2' });
    m.elements.get('saveLocalBtn').click();
    assert.equal(m.removeOrder.includes('sg-medishield-gap.storageOptIn'), false, 'Must fail-fast before deleting OPTIN_KEY');
    assert.equal(m.removeOrder.includes('sg-medishield-gap.storageOptInGen'), false, 'Must fail-fast before deleting OPTIN_GEN_KEY');
    assert.equal(m.store.get('sg-medishield-gap.storageOptIn'), '1', 'OPTIN_KEY remains intact while residual state.v2 exists');
    assert.ok(m.store.get('sg-medishield-gap.storageOptInGen'), 'OPTIN_GEN_KEY remains intact while residual state.v2 exists');
    assert.equal(m.elements.get('storageBanner').hidden, false);
    assert.equal(m.elements.get('storageBannerText').textContent, messages.en.storageRollbackMsg);
    // Once removeItem recovers, Clear Saved succeeds without entering conflict
    m.setFailRemove(null);
    m.elements.get('clearSavedBtn').click();
    assert.equal(m.store.size, 0);
    assert.equal(m.elements.get('storageBanner').hidden, true);
  }

  // P1-03: Invalid hidden surgical draft is pruned when switching to outpatient dialysis
  {
    const m = makeMockApp();
    m.elements.get('surgicalBillIn').trigger('input', '-1');
    assert.equal(m.elements.get('heroTotalOut').textContent, '—');
    assert.equal(m.elements.get('exportCsvBtn').disabled, true);
    m.elements.get('settingIn').trigger('change', 'outpatient');
    assert.notEqual(m.elements.get('heroTotalOut').textContent, '—', 'Outpatient calculation must not stay blocked by hidden surgical draft');
    assert.equal(m.elements.get('exportCsvBtn').disabled, false);
  }

  // P2-01 & P2-04: Clear Saved on corrupt storage re-renders immediately; ZH toggle localizes aria-label
  {
    const m = makeMockApp({
      initialStorage: {
        'sg-medishield-gap.storageOptIn': '1',
        'sg-medishield-gap.storageOptInGen': 'gen-corrupt-1',
        'sg-medishield-gap.state.v2': '{bad-json'
      }
    });
    assert.equal(m.elements.get('heroTotalOut').textContent, '—');
    m.elements.get('clearSavedBtn').click();
    assert.equal(m.elements.get('heroTotalOut').textContent, 'S$0.00', 'Clearing corrupt storage must immediately re-render');

    m.elements.get('langToggleBtn').click();
    assert.equal(m.elements.get('help').getAttribute('aria-label'), messages.zh.ariaHelp);
  }
});
