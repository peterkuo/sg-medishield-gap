'use strict';

(function (root) {
  const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
  const CK = isNodeCjs
    ? require('./calc-kit.js')
    : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
  const DESCRIPTOR = isNodeCjs
    ? require('./calc-descriptor.js')
    : (typeof CalculatorDescriptor !== 'undefined'
        ? CalculatorDescriptor
        : (typeof SG_MEDISHIELD_DESCRIPTOR !== 'undefined' ? SG_MEDISHIELD_DESCRIPTOR : null));

  if (!CK || !DESCRIPTOR) {
    throw new Error('CalculatorKit (calc-kit.js) and SG_MEDISHIELD_DESCRIPTOR (calc-descriptor.js) must be loaded before calc.js');
  }

  const LAW_META = Object.freeze({
    region: DESCRIPTOR.LAW_META.region,
    jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
    taxYear: DESCRIPTOR.LAW_META.taxYear,
    effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
    effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
    reviewDue: DESCRIPTOR.LAW_META.reviewDue,
    authority: DESCRIPTOR.LAW_META.authority,
    officialUrl: DESCRIPTOR.LAW_META.officialUrl,
    checkedAt: DESCRIPTOR.LAW_META.checkedAt,
    timeZone: DESCRIPTOR.LAW_META.timeZone
  });

  const VALID_RESIDENCY = Object.freeze(['sc', 'pr']);
  const VALID_SETTING = Object.freeze(['inpatient', 'day_surgery', 'outpatient']);
  const VALID_WARD_CLASS = Object.freeze(['class_c', 'class_b2', 'class_b2_plus', 'class_b1', 'class_a', 'private']);
  const VALID_DS_TIER = Object.freeze(['ds_subsidised', 'ds_public_unsubsidised', 'ds_private']);
  const VALID_OUTPATIENT_TYPE = Object.freeze([
    'dialysis', 'cancer_drug_t1', 'cancer_drug_t2', 'cancer_services',
    'radio_external', 'radio_brachy', 'radio_hemi', 'radio_stereo', 'radio_surgery'
  ]);
  const VALID_OUTPATIENT_TIER = Object.freeze(['subsidised', 'non_subsidised', 'private', 'vwo']);
  const VALID_SURGICAL_TABLE = Object.freeze([
    'none', '1A', '1B', '1C', '2A', '2B', '2C', '3A', '3B', '3C',
    '4A', '4B', '4C', '5A', '5B', '5C', '6A', '6B', '6C', '7A', '7B', '7C'
  ]);
  const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);

  const WARD_PRO_RATION = Object.freeze({
    sc: { class_c: 100n, class_b2: 100n, class_b2_plus: 100n, class_b1: 34n, class_a: 27n, private: 16n },
    pr: { class_c: 50n, class_b2: 50n, class_b2_plus: 50n, class_b1: 29n, class_a: 25n, private: 16n }
  });
  const SURG_PRO_RATION = Object.freeze({
    sc: { class_c: 100n, class_b2: 100n, class_b2_plus: 100n, class_b1: 35n, class_a: 25n, private: 10n },
    pr: { class_c: 60n, class_b2: 60n, class_b2_plus: 60n, class_b1: 30n, class_a: 25n, private: 10n }
  });
  const DS_WARD_PRO_RATION = Object.freeze({
    sc: { ds_subsidised: 100n, ds_public_unsubsidised: 33n, ds_private: 21n },
    pr: { ds_subsidised: 54n, ds_public_unsubsidised: 33n, ds_private: 21n }
  });
  const DS_SURG_PRO_RATION = Object.freeze({
    sc: { ds_subsidised: 100n, ds_public_unsubsidised: 25n, ds_private: 15n },
    pr: { ds_subsidised: 58n, ds_public_unsubsidised: 25n, ds_private: 15n }
  });
  const OUT_GEN_PRO_RATION = Object.freeze({
    sc: { subsidised: 100n, non_subsidised: 35n, private: 30n },
    pr: { subsidised: 56n, non_subsidised: 35n, private: 30n }
  });
  const OUT_DIAL_PRO_RATION = Object.freeze({
    sc: { subsidised: 100n, non_subsidised: 100n, private: 100n, vwo: 100n },
    pr: { subsidised: 67n, non_subsidised: 56n, private: 56n, vwo: 67n }
  });

  const WARD_DED_LE80 = Object.freeze({
    class_c: 200000n, class_b2: 250000n, class_b2_plus: 250000n,
    class_b1: 250000n, class_a: 350000n, private: 350000n
  });
  const WARD_DED_GT80 = Object.freeze({
    class_c: 275000n, class_b2: 350000n, class_b2_plus: 350000n,
    class_b1: 350000n, class_a: 450000n, private: 450000n
  });

  const MSHL_SURGICAL = Object.freeze({
    none: 0n,
    '1A': 24000n, '1B': 42000n, '1C': 49000n,
    '2A': 76000n, '2B': 112000n, '2C': 112000n,
    '3A': 139000n, '3B': 174000n, '3C': 192000n,
    '4A': 231000n, '4B': 237000n, '4C': 246000n,
    '5A': 270000n, '5B': 327000n, '5C': 327000n,
    '6A': 354000n, '6B': 354000n, '6C': 354000n,
    '7A': 390000n, '7B': 390000n, '7C': 390000n
  });
  const MSV_SURGICAL = Object.freeze({
    none: 0n,
    '1A': 24000n, '1B': 42000n, '1C': 49000n,
    '2A': 76000n, '2B': 112000n, '2C': 112000n,
    '3A': 139000n, '3B': 174000n, '3C': 192000n,
    '4A': 238000n, '4B': 244000n, '4C': 254000n,
    '5A': 261000n, '5B': 266000n, '5C': 277000n,
    '6A': 326000n, '6B': 361000n, '6C': 396000n,
    '7A': 434000n, '7B': 483000n, '7C': 529000n
  });

  const OUT_MSHL_FIXED = Object.freeze({
    dialysis: 175000n, cancer_drug_t1: 0n, cancer_drug_t2: 0n,
    cancer_services: 450000n, radio_external: 40000n, radio_brachy: 62000n,
    radio_hemi: 62000n, radio_stereo: 46000n, radio_surgery: 1570000n
  });
  const OUT_MSV_FIXED = Object.freeze({
    dialysis: 45000n, cancer_drug_t1: 60000n, cancer_drug_t2: 120000n,
    cancer_services: 60000n, radio_external: 8000n, radio_brachy: 36000n,
    radio_hemi: 8000n, radio_stereo: 32500n, radio_surgery: 375000n
  });

  const DEFAULT_STATE = Object.freeze({
    residency: 'sc',
    setting: 'inpatient',
    wardClass: 'class_c',
    daySurgeryTier: 'ds_subsidised',
    outpatientType: 'dialysis',
    outpatientTier: 'subsidised',
    ageNextBirthday: 35,
    normalWardDays: 2,
    icuDays: 8,
    wardBillCents: 860000,
    surgicalTable: '6B',
    surgicalBillCents: 125000,
    implantBillCents: 0,
    cdlMonthlyLimitCents: 200000,
    priorDeductiblePaidCents: 0,
    priorClaimableAccumulatedCents: 0,
    priorPolicyYearPayoutCents: 0,
    priorOutpatientMshlUsedCents: 0,
    priorOutpatientMsvUsedCents: 0,
    useMedisaveBalanceCap: '0',
    availableMedisaveBalanceCents: 0
  });

  const SCENARIO_PRESETS = Object.freeze({
    cpfEx1WardC: Object.freeze({ ...DEFAULT_STATE }),
    cpfEx2WardA: Object.freeze({
      ...DEFAULT_STATE,
      residency: 'sc', setting: 'inpatient', wardClass: 'class_a',
      ageNextBirthday: 60, normalWardDays: 18, icuDays: 0,
      wardBillCents: 1200000, surgicalTable: '5C', surgicalBillCents: 850000, implantBillCents: 400000
    }),
    cpfEx3PrB2: Object.freeze({
      ...DEFAULT_STATE,
      residency: 'pr', setting: 'inpatient', wardClass: 'class_b2',
      ageNextBirthday: 40, normalWardDays: 52, icuDays: 2,
      wardBillCents: 2134000, surgicalTable: '6B', surgicalBillCents: 135000, implantBillCents: 0
    }),
    dialysisOutpatient: Object.freeze({
      ...DEFAULT_STATE,
      residency: 'sc', setting: 'outpatient', outpatientType: 'dialysis', outpatientTier: 'subsidised',
      ageNextBirthday: 68, normalWardDays: 1, icuDays: 0,
      wardBillCents: 200000, surgicalTable: 'none', surgicalBillCents: 0, implantBillCents: 0
    })
  });

  function getSingaporeTodayIso(now = new Date()) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(now);
      const y = parts.find(p => p.type === 'year')?.value;
      const m = parts.find(p => p.type === 'month')?.value;
      const d = parts.find(p => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}`;
    } catch { /* fallback */ }
    return new Date(now.getTime() + 8 * 3600000).toISOString().slice(0, 10);
  }

  function isLawReviewDue(now = new Date()) {
    const today = getSingaporeTodayIso(now);
    return today < LAW_META.effectiveFrom || today > LAW_META.effectiveTo;
  }

  function formatCentsForInput(cents) {
    const n = typeof cents === 'bigint' ? cents : BigInt(Math.round(Number(cents) || 0));
    const neg = n < 0n;
    const abs = neg ? -n : n;
    const whole = abs / 100n;
    const frac = abs % 100n;
    return `${neg ? '-' : ''}${whole}.${String(frac).padStart(2, '0')}`;
  }

  function fmtSgdCents(cents, lang = 'en') {
    const n = typeof cents === 'bigint' ? cents : BigInt(Math.round(Number(cents) || 0));
    const neg = n < 0n;
    const abs = neg ? -n : n;
    const wholeStr = String(abs / 100n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const fracStr = String(abs % 100n).padStart(2, '0');
    const prefix = lang === 'zh' ? 'S$' : 'S$';
    return `${neg ? '-' : ''}${prefix}${wholeStr}.${fracStr}`;
  }

  function parseSgdCentsStrict(raw, maxCents = 500000000) {
    if (typeof raw === 'number') {
      if (!Number.isSafeInteger(raw) || raw < 0 || raw > maxCents) return { ok: false, cents: null, reason: 'invalid-money' };
      return { ok: true, cents: raw, reason: null };
    }
    if (typeof raw !== 'string') return { ok: false, cents: null, reason: 'invalid-money' };
    const s = raw.trim();
    if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(s)) return { ok: false, cents: null, reason: 'invalid-money' };
    const [w, f = ''] = s.split('.');
    const centsBig = BigInt(w) * 100n + BigInt(f.padEnd(2, '0'));
    if (centsBig < 0n || centsBig > BigInt(maxCents)) return { ok: false, cents: null, reason: 'out-of-range' };
    return { ok: true, cents: Number(centsBig), reason: null };
  }

  function parseIntStrict(raw, min = 0, max = 366) {
    if (typeof raw === 'number') {
      if (!Number.isSafeInteger(raw) || raw < min || raw > max) return { ok: false, value: null, reason: 'invalid-int' };
      return { ok: true, value: raw, reason: null };
    }
    if (typeof raw !== 'string') return { ok: false, value: null, reason: 'invalid-int' };
    const s = raw.trim();
    if (!/^(?:0|[1-9]\d*)$/.test(s)) return { ok: false, value: null, reason: 'invalid-int' };
    const v = Number(s);
    if (!Number.isSafeInteger(v) || v < min || v > max) return { ok: false, value: null, reason: 'out-of-range' };
    return { ok: true, value: v, reason: null };
  }

  function roundHalfUpCents(num, den) {
    return (num * 2n + den) / (den * 2n);
  }

  const MONEY_PAIRS = Object.freeze([
    ['wardBillSgd', 'wardBillCents', 500000000],
    ['surgicalBillSgd', 'surgicalBillCents', 500000000],
    ['implantBillSgd', 'implantBillCents', 500000000],
    ['cdlMonthlyLimitSgd', 'cdlMonthlyLimitCents', 1280000],
    ['priorDeductiblePaidSgd', 'priorDeductiblePaidCents', 450000],
    ['priorClaimableAccumulatedSgd', 'priorClaimableAccumulatedCents', 500000000],
    ['priorPolicyYearPayoutSgd', 'priorPolicyYearPayoutCents', 20000000],
    ['priorOutpatientMshlUsedSgd', 'priorOutpatientMshlUsedCents', 5000000],
    ['priorOutpatientMsvUsedSgd', 'priorOutpatientMsvUsedCents', 5000000],
    ['availableMedisaveBalanceSgd', 'availableMedisaveBalanceCents', 500000000]
  ]);

  const ALLOWED_KEYS = new Set([
    'residency', 'setting', 'wardClass', 'daySurgeryTier', 'outpatientType', 'outpatientTier',
    'ageNextBirthday', 'normalWardDays', 'icuDays', 'surgicalTable', 'useMedisaveBalanceCap',
    ...MONEY_PAIRS.flatMap(([s, c]) => [s, c])
  ]);

  function normalizeInputStrict(rawInput) {
    if (rawInput === null || rawInput === undefined) return { ok: true, state: { ...DEFAULT_STATE }, reason: null, errorField: null };
    if (typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      return { ok: false, state: null, reason: 'invalid-input-object', errorField: null };
    }
    if (Object.getOwnPropertySymbols(rawInput).length > 0) {
      return { ok: false, state: null, reason: 'symbol-key-not-allowed', errorField: null };
    }
    for (const k of Object.getOwnPropertyNames(rawInput)) {
      const desc = Object.getOwnPropertyDescriptor(rawInput, k);
      if (!desc || !desc.enumerable) return { ok: false, state: null, reason: 'non-enumerable-key', errorField: k };
      if (!ALLOWED_KEYS.has(k)) return { ok: false, state: null, reason: `unknown-key:${k}`, errorField: k };
    }
    for (const [sgdKey, centsKey] of MONEY_PAIRS) {
      if (Object.hasOwn(rawInput, sgdKey) && Object.hasOwn(rawInput, centsKey)) {
        return { ok: false, state: null, reason: `conflicting-money-keys:${sgdKey}`, errorField: sgdKey };
      }
    }

    const st = { ...DEFAULT_STATE };
    const checkEnum = (key, valid) => {
      if (!Object.hasOwn(rawInput, key)) return true;
      const v = String(rawInput[key]);
      if (!valid.includes(v)) return false;
      st[key] = v;
      return true;
    };
    if (!checkEnum('residency', VALID_RESIDENCY)) return { ok: false, state: null, reason: 'invalid-residency', errorField: 'residency' };
    if (!checkEnum('setting', VALID_SETTING)) return { ok: false, state: null, reason: 'invalid-setting', errorField: 'setting' };
    if (!checkEnum('wardClass', VALID_WARD_CLASS)) return { ok: false, state: null, reason: 'invalid-ward-class', errorField: 'wardClass' };
    if (!checkEnum('daySurgeryTier', VALID_DS_TIER)) return { ok: false, state: null, reason: 'invalid-ds-tier', errorField: 'daySurgeryTier' };
    if (!checkEnum('outpatientType', VALID_OUTPATIENT_TYPE)) return { ok: false, state: null, reason: 'invalid-outpatient-type', errorField: 'outpatientType' };
    if (!checkEnum('outpatientTier', VALID_OUTPATIENT_TIER)) return { ok: false, state: null, reason: 'invalid-outpatient-tier', errorField: 'outpatientTier' };
    if (!checkEnum('surgicalTable', VALID_SURGICAL_TABLE)) return { ok: false, state: null, reason: 'invalid-surgical-table', errorField: 'surgicalTable' };
    if (!checkEnum('useMedisaveBalanceCap', VALID_BOOL_FLAGS)) return { ok: false, state: null, reason: 'invalid-bool', errorField: 'useMedisaveBalanceCap' };

    const checkIntField = (key, min, max) => {
      if (!Object.hasOwn(rawInput, key)) return true;
      const p = parseIntStrict(rawInput[key], min, max);
      if (!p.ok) return false;
      st[key] = p.value;
      return true;
    };
    if (!checkIntField('ageNextBirthday', 1, 120)) return { ok: false, state: null, reason: 'invalid-age', errorField: 'ageNextBirthday' };
    if (!checkIntField('normalWardDays', 0, 366)) return { ok: false, state: null, reason: 'invalid-normal-days', errorField: 'normalWardDays' };
    if (!checkIntField('icuDays', 0, 366)) return { ok: false, state: null, reason: 'invalid-icu-days', errorField: 'icuDays' };

    for (const [sgdKey, centsKey, maxCents] of MONEY_PAIRS) {
      if (Object.hasOwn(rawInput, sgdKey)) {
        const p = parseSgdCentsStrict(rawInput[sgdKey], maxCents);
        if (!p.ok) return { ok: false, state: null, reason: p.reason, errorField: sgdKey };
        st[centsKey] = p.cents;
      } else if (Object.hasOwn(rawInput, centsKey)) {
        const v = rawInput[centsKey];
        if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > maxCents) {
          return { ok: false, state: null, reason: 'invalid-cents', errorField: centsKey };
        }
        st[centsKey] = v;
      }
    }

    return { ok: true, state: st, reason: null, errorField: null };
  }

  function failResult(reason, errorField, evaluationDate) {
    return {
      ok: false,
      actionsAllowed: false,
      reason,
      errorField: errorField || null,
      ruleSetId: null,
      evaluationDate: evaluationDate || null
    };
  }

  function computeSgMediShieldGap(rawInput, options = {}) {
    const evalDate = options.evaluationDate || getSingaporeTodayIso(new Date());
    if (typeof evalDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(evalDate)) {
      return failResult('invalid-evaluation-date', null, null);
    }
    if (evalDate < LAW_META.effectiveFrom || evalDate > LAW_META.effectiveTo) {
      return failResult('out-of-effective-window', null, evalDate);
    }

    const norm = normalizeInputStrict(rawInput);
    if (!norm.ok) return failResult(norm.reason, norm.errorField, evalDate);
    const st = norm.state;

    // Cross-field guards (exact parity with descriptor.json)
    if (st.setting === 'inpatient' && (st.normalWardDays + st.icuDays) === 0) {
      return failResult('inpatient-days-required', 'normalWardDays', evalDate);
    }
    if (st.setting !== 'outpatient' && st.surgicalBillCents > 0 && st.surgicalTable === 'none') {
      return failResult('surgical-table-required', 'surgicalTable', evalDate);
    }
    if (st.priorDeductiblePaidCents > st.priorClaimableAccumulatedCents) {
      return failResult('prior-deductible-exceeds-claimable', 'priorDeductiblePaidSgd', evalDate);
    }
    if (st.setting === 'outpatient' && st.outpatientTier === 'vwo' && st.outpatientType !== 'dialysis') {
      return failResult('vwo-only-for-dialysis', 'outpatientTier', evalDate);
    }
    const isCdl = st.outpatientType === 'cancer_drug_t1' || st.outpatientType === 'cancer_drug_t2';
    if (st.setting === 'outpatient' && isCdl && (st.cdlMonthlyLimitCents < 20000 || st.cdlMonthlyLimitCents > 1280000)) {
      return failResult('cdl-limit-out-of-range', 'cdlMonthlyLimitSgd', evalDate);
    }

    // Pro-ration factors
    let wardProRationPct = 100n;
    let surgicalProRationPct = 0n;
    if (st.setting === 'inpatient') {
      wardProRationPct = WARD_PRO_RATION[st.residency][st.wardClass];
      surgicalProRationPct = SURG_PRO_RATION[st.residency][st.wardClass];
    } else if (st.setting === 'day_surgery') {
      wardProRationPct = DS_WARD_PRO_RATION[st.residency][st.daySurgeryTier];
      surgicalProRationPct = DS_SURG_PRO_RATION[st.residency][st.daySurgeryTier];
    } else {
      wardProRationPct = st.outpatientType === 'dialysis'
        ? OUT_DIAL_PRO_RATION[st.residency][st.outpatientTier]
        : OUT_GEN_PRO_RATION[st.residency][st.outpatientTier];
      surgicalProRationPct = 0n;
    }

    // Effective component bills
    const effWardBill = BigInt(st.wardBillCents);
    const effSurgBill = st.setting === 'outpatient' ? 0n : BigInt(st.surgicalBillCents);
    const effImpBill = st.setting === 'outpatient' ? 0n : BigInt(st.implantBillCents);
    const totalBillCents = effWardBill + effSurgBill + effImpBill;

    // Step 1: Component pro-ration
    const proRatedWardCents = roundHalfUpCents(effWardBill * wardProRationPct, 100n);
    const proRatedSurgicalCents = roundHalfUpCents(effSurgBill * surgicalProRationPct, 100n);
    const proRatedImplantCents = roundHalfUpCents(effImpBill * surgicalProRationPct, 100n);
    const totalProRatedCents = proRatedWardCents + proRatedSurgicalCents + proRatedImplantCents;
    const proRationReductionCents = totalBillCents - totalProRatedCents;

    // Step 2: Claim limits
    const totalInpatientDays = BigInt(st.normalWardDays + st.icuDays);
    const bonusDays = totalInpatientDays < 2n ? totalInpatientDays : 2n;
    let wardLimitCents = 0n;
    if (st.setting === 'inpatient') {
      wardLimitCents = BigInt(st.normalWardDays) * 83000n + BigInt(st.icuDays) * 514000n + bonusDays * 80000n;
    } else if (st.setting === 'day_surgery') {
      wardLimitCents = 83000n;
    } else {
      const rawOutMshl = isCdl ? BigInt(st.cdlMonthlyLimitCents) : OUT_MSHL_FIXED[st.outpatientType];
      const priorOutMshl = BigInt(st.priorOutpatientMshlUsedCents);
      wardLimitCents = rawOutMshl > priorOutMshl ? rawOutMshl - priorOutMshl : 0n;
    }

    const surgicalLimitCents = st.setting === 'outpatient' ? 0n : MSHL_SURGICAL[st.surgicalTable];
    const implantLimitCents = st.setting === 'outpatient' ? 0n : 700000n;

    const claimableWardCents = proRatedWardCents < wardLimitCents ? proRatedWardCents : wardLimitCents;
    const claimableSurgicalCents = proRatedSurgicalCents < surgicalLimitCents ? proRatedSurgicalCents : surgicalLimitCents;
    const claimableImplantCents = proRatedImplantCents < implantLimitCents ? proRatedImplantCents : implantLimitCents;
    const episodeClaimableCents = claimableWardCents + claimableSurgicalCents + claimableImplantCents;
    const aboveLimitExcessCents = totalProRatedCents - episodeClaimableCents;
    const nonClaimableBillCents = totalBillCents - episodeClaimableCents;

    // Step 3: Policy-year deductible
    const isLe80 = st.ageNextBirthday <= 80;
    let annualDeductibleCents = 0n;
    if (st.setting === 'inpatient') {
      annualDeductibleCents = isLe80 ? WARD_DED_LE80[st.wardClass] : WARD_DED_GT80[st.wardClass];
    } else if (st.setting === 'day_surgery') {
      annualDeductibleCents = isLe80 ? 150000n : 200000n;
    } else {
      annualDeductibleCents = 50000n;
    }
    const priorDed = BigInt(st.priorDeductiblePaidCents);
    const remainingDeductibleCents = annualDeductibleCents > priorDed ? annualDeductibleCents - priorDed : 0n;
    const deductiblePayableCents = episodeClaimableCents < remainingDeductibleCents ? episodeClaimableCents : remainingDeductibleCents;
    const claimableAfterDeductibleCents = episodeClaimableCents - deductiblePayableCents;

    // Step 4: Progressive co-insurance (10% first $5k incl. deductible, 5% next $5k, 3% above $10k)
    const priorClaim = BigInt(st.priorClaimableAccumulatedCents);
    const bandStart = priorClaim + deductiblePayableCents;
    const bandEnd = priorClaim + episodeClaimableCents;
    const overlap = (lo, hi) => {
      const a = bandStart > lo ? bandStart : lo;
      const b = bandEnd < hi ? bandEnd : hi;
      return b > a ? b - a : 0n;
    };
    const tier10Base = overlap(0n, 500000n);
    const tier5Base = overlap(500000n, 1000000n);
    const tier3Lo = bandStart > 1000000n ? bandStart : 1000000n;
    const tier3Base = bandEnd > tier3Lo ? bandEnd - tier3Lo : 0n;

    const coIns10Cents = roundHalfUpCents(tier10Base * 10n, 100n);
    const coIns5Cents = roundHalfUpCents(tier5Base * 5n, 100n);
    const coIns3Cents = roundHalfUpCents(tier3Base * 3n, 100n);
    const coInsuranceCents = coIns10Cents + coIns5Cents + coIns3Cents;

    // Step 5: Policy-year $200,000 payout cap
    const rawMshlPayoutCents = claimableAfterDeductibleCents - coInsuranceCents;
    const priorPayout = BigInt(st.priorPolicyYearPayoutCents);
    const remainingAnnualCapCents = 20000000n > priorPayout ? 20000000n - priorPayout : 0n;
    const mshlPayoutCents = rawMshlPayoutCents < remainingAnnualCapCents ? rawMshlPayoutCents : remainingAnnualCapCents;
    const annualCapReductionCents = rawMshlPayoutCents - mshlPayoutCents;
    const patientBillAfterMshlCents = totalBillCents - mshlPayoutCents;

    // Step 6: Per-component MediSave withdrawal limit (P0-01: zero cross-allocation!)
    let medisaveEligibleTotalCents = 0n;
    if (st.setting === 'outpatient') {
      const rawOutMsv = OUT_MSV_FIXED[st.outpatientType];
      const priorOutMsv = BigInt(st.priorOutpatientMsvUsedCents);
      const outMsvRemain = rawOutMsv > priorOutMsv ? rawOutMsv - priorOutMsv : 0n;
      const outDedMsvAllow = deductiblePayableCents < 50000n ? deductiblePayableCents : 50000n;
      medisaveEligibleTotalCents = outMsvRemain + outDedMsvAllow;
    } else {
      const day3Plus = totalInpatientDays > 2n ? totalInpatientDays - 2n : 0n;
      const msvWardCap = st.setting === 'inpatient'
        ? (bonusDays * 113000n + day3Plus * 40000n)
        : 83000n;
      const wardPlusImp = effWardBill + effImpBill;
      const msvWardEligible = wardPlusImp < msvWardCap ? wardPlusImp : msvWardCap;
      const msvSurgCap = MSV_SURGICAL[st.surgicalTable];
      const msvSurgEligible = effSurgBill < msvSurgCap ? effSurgBill : msvSurgCap;
      medisaveEligibleTotalCents = msvWardEligible + msvSurgEligible;
    }

    const maxMedisaveApplicableCents = patientBillAfterMshlCents < medisaveEligibleTotalCents
      ? patientBillAfterMshlCents : medisaveEligibleTotalCents;
    const availBal = BigInt(st.availableMedisaveBalanceCents);
    const medisaveUsedCents = st.useMedisaveBalanceCap === '1'
      ? (maxMedisaveApplicableCents < availBal ? maxMedisaveApplicableCents : availBal)
      : maxMedisaveApplicableCents;
    const cashOutOfPocketCents = patientBillAfterMshlCents - medisaveUsedCents;

    return {
      ok: true,
      actionsAllowed: true,
      reason: null,
      errorField: null,
      ruleSetId: 'sg-medishield-life-medisave-2026',
      evaluationDate: evalDate,
      totalBillCents: Number(totalBillCents),
      wardProRationPct: Number(wardProRationPct),
      surgicalProRationPct: Number(surgicalProRationPct),
      totalProRatedCents: Number(totalProRatedCents),
      proRationReductionCents: Number(proRationReductionCents),
      episodeClaimableCents: Number(episodeClaimableCents),
      aboveLimitExcessCents: Number(aboveLimitExcessCents),
      nonClaimableBillCents: Number(nonClaimableBillCents),
      annualDeductibleCents: Number(annualDeductibleCents),
      deductiblePayableCents: Number(deductiblePayableCents),
      claimableAfterDeductibleCents: Number(claimableAfterDeductibleCents),
      coIns10Cents: Number(coIns10Cents),
      coIns5Cents: Number(coIns5Cents),
      coIns3Cents: Number(coIns3Cents),
      coInsuranceCents: Number(coInsuranceCents),
      annualCapReductionCents: Number(annualCapReductionCents),
      mshlPayoutCents: Number(mshlPayoutCents),
      patientBillAfterMshlCents: Number(patientBillAfterMshlCents),
      medisaveEligibleTotalCents: Number(medisaveEligibleTotalCents),
      maxMedisaveApplicableCents: Number(maxMedisaveApplicableCents),
      medisaveUsedCents: Number(medisaveUsedCents),
      cashOutOfPocketCents: Number(cashOutOfPocketCents)
    };
  }

  function evaluateRuntimeWithDrafts(state, drafts = {}, options = {}) {
    if (drafts && Object.keys(drafts).length > 0) {
      const firstKey = Object.keys(drafts)[0];
      return failResult('invalid-draft-input', firstKey, options.evaluationDate || getSingaporeTodayIso(new Date()));
    }
    return computeSgMediShieldGap(state, options);
  }

  // Scenario hash codec (compact keys, strict validation)
  const HASH_MAP = Object.freeze([
    ['r', 'residency', 'enum'],
    ['s', 'setting', 'enum'],
    ['w', 'wardClass', 'enum'],
    ['dt', 'daySurgeryTier', 'enum'],
    ['ot', 'outpatientType', 'enum'],
    ['or', 'outpatientTier', 'enum'],
    ['a', 'ageNextBirthday', 'int'],
    ['nd', 'normalWardDays', 'int'],
    ['id', 'icuDays', 'int'],
    ['wb', 'wardBillCents', 'cents'],
    ['st', 'surgicalTable', 'enum'],
    ['sb', 'surgicalBillCents', 'cents'],
    ['ib', 'implantBillCents', 'cents'],
    ['cdl', 'cdlMonthlyLimitCents', 'cents'],
    ['pd', 'priorDeductiblePaidCents', 'cents'],
    ['pc', 'priorClaimableAccumulatedCents', 'cents'],
    ['pp', 'priorPolicyYearPayoutCents', 'cents'],
    ['om', 'priorOutpatientMshlUsedCents', 'cents'],
    ['ov', 'priorOutpatientMsvUsedCents', 'cents'],
    ['bc', 'useMedisaveBalanceCap', 'enum'],
    ['bal', 'availableMedisaveBalanceCents', 'cents']
  ]);

  function encodeScenarioHash(st) {
    const params = new URLSearchParams();
    const isInpat = st.setting === 'inpatient';
    const isDs = st.setting === 'day_surgery';
    const isOut = st.setting === 'outpatient';
    const isCdl = isOut && (st.outpatientType === 'cancer_drug_t1' || st.outpatientType === 'cancer_drug_t2');
    for (const [shortKey, prop] of HASH_MAP) {
      if ((prop === 'wardClass' || prop === 'normalWardDays' || prop === 'icuDays') && !isInpat) continue;
      if (prop === 'daySurgeryTier' && !isDs) continue;
      if ((prop === 'outpatientType' || prop === 'outpatientTier' || prop === 'priorOutpatientMshlUsedCents' || prop === 'priorOutpatientMsvUsedCents') && !isOut) continue;
      if ((prop === 'surgicalTable' || prop === 'surgicalBillCents' || prop === 'implantBillCents') && isOut) continue;
      if (prop === 'cdlMonthlyLimitCents' && !isCdl) continue;
      if (prop === 'availableMedisaveBalanceCents' && st.useMedisaveBalanceCap !== '1') continue;
      params.set(shortKey, String(st[prop]));
    }
    return '#' + params.toString();
  }

  function parseScenarioHashStatus(hashStr) {
    if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    if (!raw.trim()) return { status: 'empty', state: null, reason: null };
    const params = new URLSearchParams(raw);
    const shortToMeta = new Map(HASH_MAP.map(row => [row[0], row]));
    const candidate = { ...DEFAULT_STATE };
    for (const [k, v] of params.entries()) {
      const meta = shortToMeta.get(k);
      if (!meta) return { status: 'invalid', state: null, reason: `unknown-hash-key:${k}` };
      const [, prop, kind] = meta;
      if (kind === 'enum') {
        candidate[prop] = v;
      } else {
        if (!/^(?:0|[1-9]\d*)$/.test(v)) return { status: 'invalid', state: null, reason: `invalid-hash-num:${k}` };
        candidate[prop] = Number(v);
      }
    }
    const check = computeSgMediShieldGap(candidate, { evaluationDate: '2026-12-15' });
    if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
    return { status: 'valid', state: candidate, reason: null };
  }

  function parseScenarioHash(hashStr) {
    const res = parseScenarioHashStatus(hashStr);
    return res.status === 'valid' ? res.state : null;
  }

  const api = Object.freeze({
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
    parseScenarioHash,
    parseScenarioHashStatus,
    computeSgMediShieldGap,
    evaluateRuntimeWithDrafts
  });

  if (isNodeCjs) {
    module.exports = api;
  } else {
    root.SgMediShieldCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
