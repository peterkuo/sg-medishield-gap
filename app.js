'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof SgMediShieldCalc !== 'undefined' ? SgMediShieldCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('SgMediShieldCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  VALID_RESIDENCY,
  VALID_SETTING,
  VALID_WARD_CLASS,
  VALID_DS_TIER,
  VALID_OUTPATIENT_TYPE,
  VALID_OUTPATIENT_TIER,
  VALID_SURGICAL_TABLE,
  VALID_BOOL_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getSingaporeTodayIso,
  isLawReviewDue,
  fmtSgdCents,
  formatCentsForInput,
  parseSgdCentsStrict,
  parseIntStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeSgMediShieldGap,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'sg-medishield-gap.storageOptIn';
  const OPTIN_GEN_KEY = 'sg-medishield-gap.storageOptInGen';
  const STORAGE_V2_KEY = 'sg-medishield-gap.state.v2';
  const STORAGE_V1_KEY = 'sg-medishield-gap.state.v1';
  const STORAGE_MIRROR_KEY = 'sg-medishield-gap.state.v2.mirror';
  const LANG_KEY = 'sg-medishield-gap.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barBillVal', 'barMshlVal', 'barMsvVal', 'barCashVal',
    'mshlOut', 'mshlSub',
    'msvOut', 'msvSub',
    'dedOut', 'dedSub',
    'coinsOut', 'coinsSub',
    'rowProRatedOut', 'rowClaimableOut', 'rowNonClaimOut', 'rowAfterMshlOut', 'rowMsvCapOut',
    'traceRuleVal'
  ]);

  const stateSchema = CK.createStrictStateSchema({
    residency: { type: 'enum', options: [...VALID_RESIDENCY], default: DEFAULT_STATE.residency },
    setting: { type: 'enum', options: [...VALID_SETTING], default: DEFAULT_STATE.setting },
    wardClass: { type: 'enum', options: [...VALID_WARD_CLASS], default: DEFAULT_STATE.wardClass },
    daySurgeryTier: { type: 'enum', options: [...VALID_DS_TIER], default: DEFAULT_STATE.daySurgeryTier },
    outpatientType: { type: 'enum', options: [...VALID_OUTPATIENT_TYPE], default: DEFAULT_STATE.outpatientType },
    outpatientTier: { type: 'enum', options: [...VALID_OUTPATIENT_TIER], default: DEFAULT_STATE.outpatientTier },
    ageNextBirthday: { type: 'int', min: 1, max: 120, default: DEFAULT_STATE.ageNextBirthday },
    normalWardDays: { type: 'int', min: 0, max: 366, default: DEFAULT_STATE.normalWardDays },
    icuDays: { type: 'int', min: 0, max: 366, default: DEFAULT_STATE.icuDays },
    wardBillCents: { type: 'int', min: 0, max: 500000000, default: DEFAULT_STATE.wardBillCents, v2String: true },
    surgicalTable: { type: 'enum', options: [...VALID_SURGICAL_TABLE], default: DEFAULT_STATE.surgicalTable },
    surgicalBillCents: { type: 'int', min: 0, max: 500000000, default: DEFAULT_STATE.surgicalBillCents, v2String: true },
    implantBillCents: { type: 'int', min: 0, max: 500000000, default: DEFAULT_STATE.implantBillCents, v2String: true },
    cdlMonthlyLimitCents: { type: 'int', min: 0, max: 1280000, default: DEFAULT_STATE.cdlMonthlyLimitCents, v2String: true },
    priorDeductiblePaidCents: { type: 'int', min: 0, max: 450000, default: DEFAULT_STATE.priorDeductiblePaidCents, v2String: true },
    priorClaimableAccumulatedCents: { type: 'int', min: 0, max: 500000000, default: DEFAULT_STATE.priorClaimableAccumulatedCents, v2String: true },
    priorPolicyYearPayoutCents: { type: 'int', min: 0, max: 20000000, default: DEFAULT_STATE.priorPolicyYearPayoutCents, v2String: true },
    priorOutpatientMshlUsedCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.priorOutpatientMshlUsedCents, v2String: true },
    priorOutpatientMsvUsedCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.priorOutpatientMsvUsedCents, v2String: true },
    useMedisaveBalanceCap: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.useMedisaveBalanceCap },
    availableMedisaveBalanceCents: { type: 'int', min: 0, max: 500000000, default: DEFAULT_STATE.availableMedisaveBalanceCents, v2String: true }
  });

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['en'])
    : 'en';
  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.en)) || {};
    return dict[key] ?? key;
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang === 'zh' ? 'zh-Hans' : 'en';
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  // Guardrail #3: safeGetStorageItem(key) returning { ok, value }
  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  // P2-02: Never fall back to a static constant UUID when Web Crypto is absent
  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return null;
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'rollback') {
      if (txt) txt.textContent = t('storageRollbackMsg');
      if (btn) btn.textContent = t('clearSavedBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // P1-02 & Guardrail #4: Delete DATA keys FIRST and fail-fast before touching OPTIN_KEY / OPTIN_GEN_KEY; NEVER delete .state.v2.lock
  function clearAllAppStorage() {
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    let ok = true;
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        ok = false;
      }
    }
    return ok;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen) return { ok: false, reason: 'no-gen' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) return { ok: false, reason: 'storage-read-error' };
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) return { ok: false, reason: 'stale-gen' };
        try {
          localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(v2Obj));
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  // Guardrail #6: Subsequent save QuotaExceededError keeps optInGen intact, pauses storageOptIn, shows toastSaveFailed
  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && res.reason === 'stale-gen') {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      // Guardrail #7: Capture corruptSeenGen BEFORE JSON.parse() on boot
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const bootGen = genRes.ok ? genRes.value : null;
      storageOptIn = true;
      optInGen = bootGen || newGenToken();

      const langRes = safeGetStorageItem(LANG_KEY);
      if (langRes.ok && (langRes.value === 'en' || langRes.value === 'zh')) {
        currentLang = langRes.value;
      }

      const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!rawRes.ok) {
        storageCorruptError = true;
        corruptSeenGen = bootGen;
        updateStorageBanner('corrupt');
      } else if (rawRes.value !== null) {
        try {
          const parsed = JSON.parse(rawRes.value);
          if (stateSchema.isValidV2(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeSgMediShieldGap(candidate, { evaluationDate: '2026-12-15' }).ok) {
              state = candidate;
            } else {
              storageCorruptError = true;
              corruptSeenGen = bootGen;
              updateStorageBanner('corrupt');
            }
          } else {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            updateStorageBanner('corrupt');
          }
        } catch {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          updateStorageBanner('corrupt');
        }
      }
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['cpfEx1WardC', 'presetEx1Btn'],
    ['cpfEx2WardA', 'presetEx2Btn'],
    ['cpfEx3PrB2', 'presetEx3Btn'],
    ['dialysisOutpatient', 'presetDialysisBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('residencyIn', state.residency);
    setSel('settingIn', state.setting);
    setSel('wardClassIn', state.wardClass);
    setSel('daySurgeryTierIn', state.daySurgeryTier);
    setSel('outpatientTypeIn', state.outpatientType);
    setSel('outpatientTierIn', state.outpatientTier);
    setSel('surgicalTableIn', state.surgicalTable);
    setSel('useMedisaveBalanceCapIn', state.useMedisaveBalanceCap);

    const syncMoney = (domId, draftKey, valCents) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(valCents);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };
    const syncInt = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(valInt);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncInt('ageNextBirthdayIn', 'ageNextBirthday', state.ageNextBirthday);
    syncInt('normalWardDaysIn', 'normalWardDays', state.normalWardDays);
    syncInt('icuDaysIn', 'icuDays', state.icuDays);
    syncMoney('wardBillIn', 'wardBillSgd', state.wardBillCents);
    syncMoney('surgicalBillIn', 'surgicalBillSgd', state.surgicalBillCents);
    syncMoney('implantBillIn', 'implantBillSgd', state.implantBillCents);
    syncMoney('cdlMonthlyLimitIn', 'cdlMonthlyLimitSgd', state.cdlMonthlyLimitCents);
    syncMoney('priorDeductiblePaidIn', 'priorDeductiblePaidSgd', state.priorDeductiblePaidCents);
    syncMoney('priorClaimableAccumulatedIn', 'priorClaimableAccumulatedSgd', state.priorClaimableAccumulatedCents);
    syncMoney('priorPolicyYearPayoutIn', 'priorPolicyYearPayoutSgd', state.priorPolicyYearPayoutCents);
    syncMoney('priorOutpatientMshlUsedIn', 'priorOutpatientMshlUsedSgd', state.priorOutpatientMshlUsedCents);
    syncMoney('priorOutpatientMsvUsedIn', 'priorOutpatientMsvUsedSgd', state.priorOutpatientMsvUsedCents);
    syncMoney('availableMedisaveBalanceIn', 'availableMedisaveBalanceSgd', state.availableMedisaveBalanceCents);

    const isInpat = state.setting === 'inpatient';
    const isDs = state.setting === 'day_surgery';
    const isOut = state.setting === 'outpatient';
    const isCdl = isOut && (state.outpatientType === 'cancer_drug_t1' || state.outpatientType === 'cancer_drug_t2');

    if (el('wardClassWrap')) el('wardClassWrap').hidden = !isInpat;
    if (el('normalDaysWrap')) el('normalDaysWrap').hidden = !isInpat;
    if (el('icuDaysWrap')) el('icuDaysWrap').hidden = !isInpat;
    if (el('dsTierWrap')) el('dsTierWrap').hidden = !isDs;
    if (el('outTypeWrap')) el('outTypeWrap').hidden = !isOut;
    if (el('outTierWrap')) el('outTierWrap').hidden = !isOut;
    if (el('cdlLimitWrap')) el('cdlLimitWrap').hidden = !isCdl;
    if (el('surgSection')) el('surgSection').hidden = isOut;
    if (el('priorOutMshlWrap')) el('priorOutMshlWrap').hidden = !isOut;
    if (el('priorOutMsvWrap')) el('priorOutMsvWrap').hidden = !isOut;
    if (el('msvBalanceWrap')) el('msvBalanceWrap').hidden = state.useMedisaveBalanceCap !== '1';

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barBillFill', 'barMshlFill', 'barMsvFill', 'barCashFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'inpatient-days-required': return t('errInpatientDays');
      case 'surgical-table-required': return t('errSurgTable');
      case 'prior-deductible-exceeds-claimable': return t('errPriorDed');
      case 'vwo-only-for-dialysis': return t('errVwoDialysis');
      case 'cdl-limit-out-of-range': return t('errCdlRange');
      case 'out-of-effective-window':
      case 'no-matching-rule-set': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    // Guardrail #9: Always pass live Asia/Singapore evaluationDate into evaluateRuntimeWithDrafts
    const liveDate = getSingaporeTodayIso(new Date());
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason));
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = c => fmtSgdCents(c, currentLang);
    const mshlPct = res.totalBillCents > 0 ? Math.round((res.mshlPayoutCents / res.totalBillCents) * 100) : 0;

    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.cashOutOfPocketCents);
    if (el('heroSubOut')) {
      el('heroSubOut').textContent = currentLang === 'zh'
        ? `终身健保理赔 ${f(res.mshlPayoutCents)} (${mshlPct}%) · MediSave ${f(res.medisaveUsedCents)}`
        : `MediShield Life pays ${f(res.mshlPayoutCents)} (${mshlPct}%) · MediSave ${f(res.medisaveUsedCents)}`;
    }

    const pill = el('statusPill');
    if (pill) {
      if (res.cashOutOfPocketCents === 0) {
        pill.textContent = t('statusZeroCash');
        pill.dataset.status = 'ok';
      } else if (res.mshlPayoutCents === 0 && res.episodeClaimableCents > 0) {
        pill.textContent = t('statusBelowDed');
        pill.dataset.status = 'info';
      } else {
        pill.textContent = t('statusCashNeeded');
        pill.dataset.status = 'warn';
      }
    }

    const maxBar = Math.max(res.totalBillCents, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barBillFill')) el('barBillFill').style.width = pct(res.totalBillCents);
    if (el('barMshlFill')) el('barMshlFill').style.width = pct(res.mshlPayoutCents);
    if (el('barMsvFill')) el('barMsvFill').style.width = pct(res.medisaveUsedCents);
    if (el('barCashFill')) el('barCashFill').style.width = pct(res.cashOutOfPocketCents);

    if (el('barBillVal')) el('barBillVal').textContent = f(res.totalBillCents);
    if (el('barMshlVal')) el('barMshlVal').textContent = f(res.mshlPayoutCents);
    if (el('barMsvVal')) el('barMsvVal').textContent = f(res.medisaveUsedCents);
    if (el('barCashVal')) el('barCashVal').textContent = f(res.cashOutOfPocketCents);

    if (el('mshlOut')) el('mshlOut').textContent = f(res.mshlPayoutCents);
    if (el('mshlSub')) {
      el('mshlSub').textContent = currentLang === 'zh'
        ? `可理赔额: ${f(res.episodeClaimableCents)}`
        : `Claimable: ${f(res.episodeClaimableCents)}`;
    }
    if (el('msvOut')) el('msvOut').textContent = f(res.medisaveUsedCents);
    if (el('msvSub')) {
      el('msvSub').textContent = currentLang === 'zh'
        ? `分项上限: ${f(res.medisaveEligibleTotalCents)}`
        : `Per-item cap: ${f(res.medisaveEligibleTotalCents)}`;
    }
    if (el('dedOut')) el('dedOut').textContent = f(res.deductiblePayableCents);
    if (el('dedSub')) {
      el('dedSub').textContent = currentLang === 'zh'
        ? `年度自负额: ${f(res.annualDeductibleCents)}`
        : `Policy yr: ${f(res.annualDeductibleCents)}`;
    }
    if (el('coinsOut')) el('coinsOut').textContent = f(res.coInsuranceCents);
    if (el('coinsSub')) {
      el('coinsSub').textContent = `10% ${f(res.coIns10Cents)} · 5% ${f(res.coIns5Cents)} · 3% ${f(res.coIns3Cents)}`;
    }

    if (el('rowProRatedOut')) {
      el('rowProRatedOut').textContent = state.setting === 'outpatient'
        ? `${f(res.totalProRatedCents)} (${res.wardProRationPct}%)`
        : `${f(res.totalProRatedCents)} (${res.wardProRationPct}% / ${res.surgicalProRationPct}%)`;
    }
    if (el('rowClaimableOut')) el('rowClaimableOut').textContent = f(res.episodeClaimableCents);
    if (el('rowNonClaimOut')) el('rowNonClaimOut').textContent = f(res.nonClaimableBillCents);
    if (el('rowAfterMshlOut')) el('rowAfterMshlOut').textContent = f(res.patientBillAfterMshlCents);
    if (el('rowMsvCapOut')) el('rowMsvCapOut').textContent = f(res.medisaveEligibleTotalCents);
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (res.annualCapReductionCents > 0) {
        pNotice.textContent = currentLang === 'zh'
          ? `已触及 S$200,000 保单年度理赔上限（扣减 ${f(res.annualCapReductionCents)}）。`
          : `Policy-year S$200,000 MediShield Life claim cap reached (reduced by ${f(res.annualCapReductionCents)}).`;
        pNotice.hidden = false;
      } else {
        pNotice.hidden = true;
      }
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  // P1-03: Drop inapplicable hidden-field drafts on mode switch while preserving valid state values
  function pruneHiddenDrafts(st) {
    const isInpat = st.setting === 'inpatient';
    const isOut = st.setting === 'outpatient';
    const isCdl = isOut && (st.outpatientType === 'cancer_drug_t1' || st.outpatientType === 'cancer_drug_t2');
    if (!isInpat) {
      delete drafts.normalWardDays;
      delete drafts.icuDays;
    }
    if (isOut) {
      delete drafts.surgicalBillSgd;
      delete drafts.implantBillSgd;
    } else {
      delete drafts.priorOutpatientMshlUsedSgd;
      delete drafts.priorOutpatientMsvUsedSgd;
    }
    if (!isCdl) {
      delete drafts.cdlMonthlyLimitSgd;
    }
    if (st.useMedisaveBalanceCap !== '1') {
      delete drafts.availableMedisaveBalanceSgd;
    }
  }

  const bindSelect = (domId, key, onAfter) => {
    el(domId)?.addEventListener('change', e => {
      clearHashErrorOnUserAction();
      const next = { ...state, [key]: e.target.value };
      if (typeof onAfter === 'function') onAfter(next);
      pruneHiddenDrafts(next);
      commitState(next);
    });
  };
  bindSelect('residencyIn', 'residency');
  bindSelect('settingIn', 'setting', next => {
    if (next.setting === 'outpatient' && next.outpatientTier === 'vwo' && next.outpatientType !== 'dialysis') {
      next.outpatientTier = 'subsidised';
    }
  });
  bindSelect('wardClassIn', 'wardClass');
  bindSelect('daySurgeryTierIn', 'daySurgeryTier');
  bindSelect('outpatientTypeIn', 'outpatientType', next => {
    if (next.outpatientType !== 'dialysis' && next.outpatientTier === 'vwo') {
      next.outpatientTier = 'subsidised';
    }
  });
  bindSelect('outpatientTierIn', 'outpatientTier');
  bindSelect('surgicalTableIn', 'surgicalTable');
  bindSelect('useMedisaveBalanceCapIn', 'useMedisaveBalanceCap');

  const bindMoney = (domId, draftKey, centsKey, maxCents) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(state[centsKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseSgdCentsStrict(raw, maxCents);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [centsKey]: parsed.cents });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };
  bindMoney('wardBillIn', 'wardBillSgd', 'wardBillCents', 500000000);
  bindMoney('surgicalBillIn', 'surgicalBillSgd', 'surgicalBillCents', 500000000);
  bindMoney('implantBillIn', 'implantBillSgd', 'implantBillCents', 500000000);
  bindMoney('cdlMonthlyLimitIn', 'cdlMonthlyLimitSgd', 'cdlMonthlyLimitCents', 1280000);
  bindMoney('priorDeductiblePaidIn', 'priorDeductiblePaidSgd', 'priorDeductiblePaidCents', 450000);
  bindMoney('priorClaimableAccumulatedIn', 'priorClaimableAccumulatedSgd', 'priorClaimableAccumulatedCents', 500000000);
  bindMoney('priorPolicyYearPayoutIn', 'priorPolicyYearPayoutSgd', 'priorPolicyYearPayoutCents', 20000000);
  bindMoney('priorOutpatientMshlUsedIn', 'priorOutpatientMshlUsedSgd', 'priorOutpatientMshlUsedCents', 5000000);
  bindMoney('priorOutpatientMsvUsedIn', 'priorOutpatientMsvUsedSgd', 'priorOutpatientMsvUsedCents', 5000000);
  bindMoney('availableMedisaveBalanceIn', 'availableMedisaveBalanceSgd', 'availableMedisaveBalanceCents', 500000000);

  const bindInt = (domId, key, min, max) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, key)) {
        inp.value = String(state[key]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseIntStrict(raw, min, max);
      if (parsed.ok) {
        delete drafts[key];
        commitState({ ...state, [key]: parsed.value });
      } else {
        drafts[key] = raw;
        render();
      }
    });
  };
  bindInt('ageNextBirthdayIn', 'ageNextBirthday', 1, 120);
  bindInt('normalWardDaysIn', 'normalWardDays', 0, 366);
  bindInt('icuDaysIn', 'icuDays', 0, 366);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearHashErrorOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  // Guardrail #6: #resetBtn never overwrites toastSaveFailed with toastReset
  function performReset() {
    clearHashErrorOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) {
      showToast(t('toastReset'), { withUndo: true });
    }
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    state = { ...toastUndoSnapshot.state };
    drafts = { ...toastUndoSnapshot.drafts };
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = { ...prev.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = { ...next.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'zh' : 'en';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab || 'result';
      const grid = document.querySelector('.workbench-grid');
      if (grid) grid.dataset.activeTab = tab;
      for (const b of document.querySelectorAll('.tab-btn')) {
        b.classList.toggle('is-active', b === btn);
      }
    });
  }

  // Guardrail #9: Re-evaluate live Asia/Singapore date at the start of EVERY action handler
  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = c => fmtSgdCents(c, currentLang);
    const sep = currentLang === 'zh' ? '：' : ': ';
    return [
      `${t('appTitle')} (SG 2026 MOH/CPF)`,
      `${t('traceLabel')}${sep}${r.ruleSetId} (${r.evaluationDate})`,
      `${t('barBillLabel')}${sep}${f(r.totalBillCents)}`,
      `${t('rowClaimableLabel')}${sep}${f(r.episodeClaimableCents)}`,
      `${t('kpiDedLabel')}${sep}${f(r.deductiblePayableCents)}`,
      `${t('kpiCoinsLabel')}${sep}${f(r.coInsuranceCents)}`,
      `${t('kpiMshlLabel')}${sep}${f(r.mshlPayoutCents)}`,
      `${t('kpiMsvLabel')}${sep}${f(r.medisaveUsedCents)}`,
      `${t('heroLabel')}${sep}${f(r.cashOutOfPocketCents)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_SGD', 'RuleSet', 'EvaluationDate'],
      ['Total_Bill', formatCentsForInput(r.totalBillCents), r.ruleSetId, r.evaluationDate],
      ['Pro_Rated_Bill', formatCentsForInput(r.totalProRatedCents), r.ruleSetId, r.evaluationDate],
      ['Claimable_Within_Limits', formatCentsForInput(r.episodeClaimableCents), r.ruleSetId, r.evaluationDate],
      ['Non_Claimable_Bill', formatCentsForInput(r.nonClaimableBillCents), r.ruleSetId, r.evaluationDate],
      ['Deductible_Payable', formatCentsForInput(r.deductiblePayableCents), r.ruleSetId, r.evaluationDate],
      ['Co_Insurance_Total', formatCentsForInput(r.coInsuranceCents), r.ruleSetId, r.evaluationDate],
      ['MediShield_Life_Payout', formatCentsForInput(r.mshlPayoutCents), r.ruleSetId, r.evaluationDate],
      ['Patient_Bill_After_MSHL', formatCentsForInput(r.patientBillAfterMshlCents), r.ruleSetId, r.evaluationDate],
      ['MediSave_Per_Component_Cap', formatCentsForInput(r.medisaveEligibleTotalCents), r.ruleSetId, r.evaluationDate],
      ['MediSave_Used', formatCentsForInput(r.medisaveUsedCents), r.ruleSetId, r.evaluationDate],
      ['Cash_Out_Of_Pocket_Gap', formatCentsForInput(r.cashOutOfPocketCents), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sg-medishield-gap-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  // P1-01, P1-02, P2-02 & Guardrails #4/#5: Opt-in/opt-out/retry with owned-session preservation & verified rollback
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveGenRes.ok && (!liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen))) {
        const deleted = clearAllAppStorage();
        if (!deleted) {
          showToast(t('toastClearFailed'));
          return;
        }
      } else {
        handleCrossTabRevoke();
        return;
      }
      storageOptIn = false;
      optInGen = null;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    if (Object.keys(drafts).length > 0 || !lastValidResult?.actionsAllowed || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }

    // P1-01: Owned retry (tab already owns existing valid saved data paused after a prior save failure)
    if (optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
      const prevStateRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!prevStateRes.ok) {
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastSaveFailed'));
        return;
      }
      let wroteState = false;
      try {
        localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
        wroteState = true;
        localStorage.setItem(LANG_KEY, currentLang);
        storageOptIn = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        // Restore prior state snapshot if STORAGE_V2_KEY succeeded before LANG_KEY threw; never call clearAllAppStorage()
        if (wroteState) {
          const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
          if (rbGenRes.ok && rbGenRes.value === optInGen) {
            try {
              if (prevStateRes.value !== null) {
                localStorage.setItem(STORAGE_V2_KEY, prevStateRes.value);
              } else {
                localStorage.removeItem(STORAGE_V2_KEY);
              }
            } catch { /* best-effort restore */ }
          }
        }
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastSaveFailed'));
      }
      return;
    }

    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    // P2-02: Refuse persistence if Web Crypto cannot mint a unique generation token
    const nextGen = newGenToken();
    if (!nextGen) {
      showToast(t('toastQuotaFail'));
      return;
    }

    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(OPTIN_KEY, '1');
      localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
      localStorage.setItem(LANG_KEY, currentLang);
      storageOptIn = true;
      optInGen = nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rollbackOk = true;
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rollbackOk = clearAllAppStorage();
      }
      storageOptIn = false;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      if (!rollbackOk) {
        // P1-02: Retain ownership so user can reliably retry Clear Saved to remove residual medical data
        optInGen = nextGen;
        updateStorageBanner('rollback');
        showToast(t('toastClearFailed'));
      } else {
        optInGen = null;
        showToast(t('toastQuotaFail'));
      }
    }
  });

  // P2-01 & Guardrails #4/#7: clearSaved() guard without !expectedGen bypass + call render() after clearing corrupt storage
  el('clearSavedBtn')?.addEventListener('click', () => {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const canDelete = liveGenRes.ok && (
      !liveGenRes.value ||
      (optInGen !== null && liveGenRes.value === optInGen) ||
      (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen)
    );
    if (!canDelete) {
      handleCrossTabRevoke();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    optInGen = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const canDelete = liveGenRes.ok && (
      !liveGenRes.value ||
      (optInGen !== null && liveGenRes.value === optInGen) ||
      (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen)
    );
    if (canDelete) {
      const deleted = clearAllAppStorage();
      if (!deleted) {
        showToast(t('toastClearFailed'));
        return;
      }
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    storageOptIn = false;
    optInGen = null;
    updateStorageBanner('none');
    render();
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (storageOptIn && (!liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen)) {
        handleCrossTabRevoke();
      }
    }
  });

  // Guardrail #9: Re-evaluate live Asia/Singapore date on visibilitychange & focus
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      state = { ...h.state };
    } else {
      activeHashError = null;
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();
