'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sg-medishield-gap",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D",
    "F",
    "G"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SG",
    "jurisdiction": "Singapore",
    "taxYear": 2026,
    "effectiveFrom": "2026-12-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-03-31",
    "authority": "Ministry of Health Singapore (MOH) & Central Provident Fund Board (CPF) — MediShield Life Scheme Act 2015 (Act 4 of 2015), MediShield Life Scheme Regulations 2015 (S 622/2015, amended by S 231/2025 & S 323/2026), and CPF (MediSave Account Withdrawals) Regulations",
    "officialUrl": "https://www.moh.gov.sg/managing-expenses/schemes-and-subsidies/medishield-life/medishield-life-benefits/",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Singapore",
    "sources": [
      "moh.gov.sg — MediShield Life Benefits (Table A claim limits eff. 2026-12-01, updated 2026-12-15).",
      "moh.gov.sg — How to make a MediShield Life Claim (Table I Deductibles eff. 2026-06-01, Table J Co-insurance 10%/5%/3%, cross-accumulation).",
      "cpf.gov.sg — Information Booklet on MediShield Life (published 2026-12-01; Tables A, G, H, I, J, K, Examples 1–3 pp. 29–31, Exclusions p. 32).",
      "cpf.gov.sg — Using MediSave for hospitalisation (updated 2026-04-06), Using MediSave for outpatient treatments (updated 2026-10-28), and MediShield Life Calculator Examples."
    ],
    "exclusions": [
      "Excludes Integrated Shield Plans (IPs) and private riders, multiple primary cancers (requiring MOH clinician application and stacked CDL limits), MediSave Maternity Package / routine maternity, psychiatric inpatient stays ($230/day, 60-day cap), community hospital, short stay ward, and inpatient palliative care daily schedules.",
      "Excludes Cell, Tissue and Gene Therapy Products (CTGTPs, exempt from the $200,000 policy-year cap), multi-procedure TOSP stacking (up to 3 procedures across max 2 anatomical systems), cross-policy-year stays straddling renewal dates, MediFund hardship assistance, and MOH-announced 2027-04-01 Phase 2 inpatient deductible increases.",
      "All statutory exclusions under MediShield Life Scheme Regulations 2015 (CPF Booklet p. 32) apply, including expenses after the 7th calendar day from being certified medically fit for discharge and assessed to have a feasible discharge option."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt integer Singapore cents (S$1.00 = 100n; zero IEEE-754 floats) with half-up cent rounding (modeling assumption; reproduces CPF Booklet Examples 1–3 to the exact cent).",
      "MediSave withdrawal limits are capped strictly per component (min of actual component charge and component statutory cap; zero cross-allocation of unused surgical TOSP room to ward/implant charges).",
      "Implants have no separate statutory MediSave sub-limit and share the daily hospital/ward MediSave cap."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "sg-medishield-life-medisave-2026",
      "from": "2026-12-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "sg2026"
    }
  ],
  "format": {
    "currency": "SGD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "residency",
      "type": "enum",
      "options": [
        "sc",
        "pr"
      ],
      "default": "sc",
      "privacy": "private",
      "required": true
    },
    {
      "id": "setting",
      "type": "enum",
      "options": [
        "inpatient",
        "day_surgery",
        "outpatient"
      ],
      "default": "inpatient",
      "privacy": "public",
      "required": true
    },
    {
      "id": "wardClass",
      "type": "enum",
      "options": [
        "class_c",
        "class_b2",
        "class_b2_plus",
        "class_b1",
        "class_a",
        "private"
      ],
      "default": "class_c",
      "privacy": "public",
      "required": true
    },
    {
      "id": "daySurgeryTier",
      "type": "enum",
      "options": [
        "ds_subsidised",
        "ds_public_unsubsidised",
        "ds_private"
      ],
      "default": "ds_subsidised",
      "privacy": "public",
      "required": true
    },
    {
      "id": "outpatientType",
      "type": "enum",
      "options": [
        "dialysis",
        "cancer_drug_t1",
        "cancer_drug_t2",
        "cancer_services",
        "radio_external",
        "radio_brachy",
        "radio_hemi",
        "radio_stereo",
        "radio_surgery"
      ],
      "default": "dialysis",
      "privacy": "private",
      "required": true
    },
    {
      "id": "outpatientTier",
      "type": "enum",
      "options": [
        "subsidised",
        "non_subsidised",
        "private",
        "vwo"
      ],
      "default": "subsidised",
      "privacy": "public",
      "required": true
    },
    {
      "id": "ageNextBirthday",
      "type": "integer",
      "min": "1",
      "max": "120",
      "default": "35",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "normalWardDays",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "icuDays",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "8",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "wardBillSgd",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "8600.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "surgicalTable",
      "type": "enum",
      "options": [
        "none",
        "1A",
        "1B",
        "1C",
        "2A",
        "2B",
        "2C",
        "3A",
        "3B",
        "3C",
        "4A",
        "4B",
        "4C",
        "5A",
        "5B",
        "5C",
        "6A",
        "6B",
        "6C",
        "7A",
        "7B",
        "7C"
      ],
      "default": "6B",
      "privacy": "private",
      "required": true
    },
    {
      "id": "surgicalBillSgd",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "1250.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "implantBillSgd",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "cdlMonthlyLimitSgd",
      "type": "money",
      "min": "0",
      "max": "1280000",
      "default": "2000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorDeductiblePaidSgd",
      "type": "money",
      "min": "0",
      "max": "450000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorClaimableAccumulatedSgd",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorPolicyYearPayoutSgd",
      "type": "money",
      "min": "0",
      "max": "20000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorOutpatientMshlUsedSgd",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorOutpatientMsvUsedSgd",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "useMedisaveBalanceCap",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "availableMedisaveBalanceSgd",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "cpfEx1WardC",
      "kind": "official",
      "values": {
        "residency": "sc",
        "setting": "inpatient",
        "wardClass": "class_c",
        "daySurgeryTier": "ds_subsidised",
        "outpatientType": "dialysis",
        "outpatientTier": "subsidised",
        "ageNextBirthday": "35",
        "normalWardDays": "2",
        "icuDays": "8",
        "wardBillSgd": "8600.00",
        "surgicalTable": "6B",
        "surgicalBillSgd": "1250.00",
        "implantBillSgd": "0.00",
        "cdlMonthlyLimitSgd": "2000.00",
        "priorDeductiblePaidSgd": "0.00",
        "priorClaimableAccumulatedSgd": "0.00",
        "priorPolicyYearPayoutSgd": "0.00",
        "priorOutpatientMshlUsedSgd": "0.00",
        "priorOutpatientMsvUsedSgd": "0.00",
        "useMedisaveBalanceCap": "0",
        "availableMedisaveBalanceSgd": "0.00"
      }
    },
    {
      "id": "cpfEx2WardA",
      "kind": "official",
      "values": {
        "residency": "sc",
        "setting": "inpatient",
        "wardClass": "class_a",
        "daySurgeryTier": "ds_subsidised",
        "outpatientType": "dialysis",
        "outpatientTier": "subsidised",
        "ageNextBirthday": "60",
        "normalWardDays": "18",
        "icuDays": "0",
        "wardBillSgd": "12000.00",
        "surgicalTable": "5C",
        "surgicalBillSgd": "8500.00",
        "implantBillSgd": "4000.00",
        "cdlMonthlyLimitSgd": "2000.00",
        "priorDeductiblePaidSgd": "0.00",
        "priorClaimableAccumulatedSgd": "0.00",
        "priorPolicyYearPayoutSgd": "0.00",
        "priorOutpatientMshlUsedSgd": "0.00",
        "priorOutpatientMsvUsedSgd": "0.00",
        "useMedisaveBalanceCap": "0",
        "availableMedisaveBalanceSgd": "0.00"
      }
    },
    {
      "id": "cpfEx3PrB2",
      "kind": "official",
      "values": {
        "residency": "pr",
        "setting": "inpatient",
        "wardClass": "class_b2",
        "daySurgeryTier": "ds_subsidised",
        "outpatientType": "dialysis",
        "outpatientTier": "subsidised",
        "ageNextBirthday": "40",
        "normalWardDays": "52",
        "icuDays": "2",
        "wardBillSgd": "21340.00",
        "surgicalTable": "6B",
        "surgicalBillSgd": "1350.00",
        "implantBillSgd": "0.00",
        "cdlMonthlyLimitSgd": "2000.00",
        "priorDeductiblePaidSgd": "0.00",
        "priorClaimableAccumulatedSgd": "0.00",
        "priorPolicyYearPayoutSgd": "0.00",
        "priorOutpatientMshlUsedSgd": "0.00",
        "priorOutpatientMsvUsedSgd": "0.00",
        "useMedisaveBalanceCap": "0",
        "availableMedisaveBalanceSgd": "0.00"
      }
    },
    {
      "id": "dialysisOutpatient",
      "kind": "official",
      "values": {
        "residency": "sc",
        "setting": "outpatient",
        "wardClass": "class_c",
        "daySurgeryTier": "ds_subsidised",
        "outpatientType": "dialysis",
        "outpatientTier": "subsidised",
        "ageNextBirthday": "68",
        "normalWardDays": "1",
        "icuDays": "0",
        "wardBillSgd": "2000.00",
        "surgicalTable": "none",
        "surgicalBillSgd": "0.00",
        "implantBillSgd": "0.00",
        "cdlMonthlyLimitSgd": "2000.00",
        "priorDeductiblePaidSgd": "0.00",
        "priorClaimableAccumulatedSgd": "0.00",
        "priorPolicyYearPayoutSgd": "0.00",
        "priorOutpatientMshlUsedSgd": "0.00",
        "priorOutpatientMsvUsedSgd": "0.00",
        "useMedisaveBalanceCap": "0",
        "availableMedisaveBalanceSgd": "0.00"
      }
    }
  ],
  "params": {
    "sg2026": {
      "normalWardDailyCents": "83000",
      "icuDailyCents": "514000",
      "firstTwoDaysBonusCents": "80000",
      "daySurgeryDailyCents": "83000",
      "implantLimitCents": "700000",
      "policyYearCapCents": "20000000",
      "coInsTier1CapCents": "500000",
      "coInsTier2CapCents": "1000000",
      "msvInpatientFirst2Cents": "113000",
      "msvInpatientDay3PlusCents": "40000",
      "msvDaySurgeryCents": "83000",
      "outpatientDeductibleCents": "50000",
      "daySurgeryDedLe80Cents": "150000",
      "daySurgeryDedGt80Cents": "200000",
      "wardProRationSc": {
        "class_c": "100",
        "class_b2": "100",
        "class_b2_plus": "100",
        "class_b1": "34",
        "class_a": "27",
        "private": "16"
      },
      "wardProRationPr": {
        "class_c": "50",
        "class_b2": "50",
        "class_b2_plus": "50",
        "class_b1": "29",
        "class_a": "25",
        "private": "16"
      },
      "surgProRationSc": {
        "class_c": "100",
        "class_b2": "100",
        "class_b2_plus": "100",
        "class_b1": "35",
        "class_a": "25",
        "private": "10"
      },
      "surgProRationPr": {
        "class_c": "60",
        "class_b2": "60",
        "class_b2_plus": "60",
        "class_b1": "30",
        "class_a": "25",
        "private": "10"
      },
      "dsWardProRationSc": {
        "ds_subsidised": "100",
        "ds_public_unsubsidised": "33",
        "ds_private": "21"
      },
      "dsWardProRationPr": {
        "ds_subsidised": "54",
        "ds_public_unsubsidised": "33",
        "ds_private": "21"
      },
      "dsSurgProRationSc": {
        "ds_subsidised": "100",
        "ds_public_unsubsidised": "25",
        "ds_private": "15"
      },
      "dsSurgProRationPr": {
        "ds_subsidised": "58",
        "ds_public_unsubsidised": "25",
        "ds_private": "15"
      },
      "outGenProRationSc": {
        "subsidised": "100",
        "non_subsidised": "35",
        "private": "30",
        "vwo": "0"
      },
      "outGenProRationPr": {
        "subsidised": "56",
        "non_subsidised": "35",
        "private": "30",
        "vwo": "0"
      },
      "outDialProRationSc": {
        "subsidised": "100",
        "non_subsidised": "100",
        "private": "100",
        "vwo": "100"
      },
      "outDialProRationPr": {
        "subsidised": "67",
        "non_subsidised": "56",
        "private": "56",
        "vwo": "67"
      },
      "wardDedLe80": {
        "class_c": "200000",
        "class_b2": "250000",
        "class_b2_plus": "250000",
        "class_b1": "250000",
        "class_a": "350000",
        "private": "350000"
      },
      "wardDedGt80": {
        "class_c": "275000",
        "class_b2": "350000",
        "class_b2_plus": "350000",
        "class_b1": "350000",
        "class_a": "450000",
        "private": "450000"
      },
      "mshlSurgicalCents": {
        "none": "0",
        "1A": "24000",
        "1B": "42000",
        "1C": "49000",
        "2A": "76000",
        "2B": "112000",
        "2C": "112000",
        "3A": "139000",
        "3B": "174000",
        "3C": "192000",
        "4A": "231000",
        "4B": "237000",
        "4C": "246000",
        "5A": "270000",
        "5B": "327000",
        "5C": "327000",
        "6A": "354000",
        "6B": "354000",
        "6C": "354000",
        "7A": "390000",
        "7B": "390000",
        "7C": "390000"
      },
      "msvSurgicalCents": {
        "none": "0",
        "1A": "24000",
        "1B": "42000",
        "1C": "49000",
        "2A": "76000",
        "2B": "112000",
        "2C": "112000",
        "3A": "139000",
        "3B": "174000",
        "3C": "192000",
        "4A": "238000",
        "4B": "244000",
        "4C": "254000",
        "5A": "261000",
        "5B": "266000",
        "5C": "277000",
        "6A": "326000",
        "6B": "361000",
        "6C": "396000",
        "7A": "434000",
        "7B": "483000",
        "7C": "529000"
      },
      "outpatientMshlFixedCents": {
        "dialysis": "175000",
        "cancer_drug_t1": "0",
        "cancer_drug_t2": "0",
        "cancer_services": "450000",
        "radio_external": "40000",
        "radio_brachy": "62000",
        "radio_hemi": "62000",
        "radio_stereo": "46000",
        "radio_surgery": "1570000"
      },
      "outpatientMsvFixedCents": {
        "dialysis": "45000",
        "cancer_drug_t1": "60000",
        "cancer_drug_t2": "120000",
        "cancer_services": "60000",
        "radio_external": "8000",
        "radio_brachy": "36000",
        "radio_hemi": "8000",
        "radio_stereo": "32500",
        "radio_surgery": "375000"
      }
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "two",
      "op": "const",
      "value": {
        "int": "2"
      }
    },
    {
      "id": "three",
      "op": "const",
      "value": {
        "int": "3"
      }
    },
    {
      "id": "five",
      "op": "const",
      "value": {
        "int": "5"
      }
    },
    {
      "id": "ten",
      "op": "const",
      "value": {
        "int": "10"
      }
    },
    {
      "id": "eighty",
      "op": "const",
      "value": {
        "int": "80"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "cdlMin",
      "op": "const",
      "value": {
        "int": "20000"
      }
    },
    {
      "id": "cdlMax",
      "op": "const",
      "value": {
        "int": "1280000"
      }
    },
    {
      "id": "isSc",
      "op": "logic.eq",
      "args": [
        "$in.residency",
        "sc"
      ]
    },
    {
      "id": "isInpatient",
      "op": "logic.eq",
      "args": [
        "$in.setting",
        "inpatient"
      ]
    },
    {
      "id": "isDaySurgery",
      "op": "logic.eq",
      "args": [
        "$in.setting",
        "day_surgery"
      ]
    },
    {
      "id": "isOutpatient",
      "op": "logic.eq",
      "args": [
        "$in.setting",
        "outpatient"
      ]
    },
    {
      "id": "isAgeLe80",
      "op": "logic.lte",
      "args": [
        "$in.ageNextBirthday",
        "$n.eighty"
      ]
    },
    {
      "id": "isDialysis",
      "op": "logic.eq",
      "args": [
        "$in.outpatientType",
        "dialysis"
      ]
    },
    {
      "id": "isCdlT1",
      "op": "logic.eq",
      "args": [
        "$in.outpatientType",
        "cancer_drug_t1"
      ]
    },
    {
      "id": "isCdlT2",
      "op": "logic.eq",
      "args": [
        "$in.outpatientType",
        "cancer_drug_t2"
      ]
    },
    {
      "id": "isCdl",
      "op": "logic.or",
      "args": [
        "$n.isCdlT1",
        "$n.isCdlT2"
      ]
    },
    {
      "id": "isVwo",
      "op": "logic.eq",
      "args": [
        "$in.outpatientTier",
        "vwo"
      ]
    },
    {
      "id": "isSurgNone",
      "op": "logic.eq",
      "args": [
        "$in.surgicalTable",
        "none"
      ]
    },
    {
      "id": "hasBalanceCap",
      "op": "logic.eq",
      "args": [
        "$in.useMedisaveBalanceCap",
        "1"
      ]
    },
    {
      "id": "totalInpatientDays",
      "op": "math.add",
      "args": [
        "$in.normalWardDays",
        "$in.icuDays"
      ]
    },
    {
      "id": "hasInpatientDays",
      "op": "logic.gt",
      "args": [
        "$n.totalInpatientDays",
        "$n.zero"
      ]
    },
    {
      "id": "notInpatient",
      "op": "logic.not",
      "args": [
        "$n.isInpatient"
      ]
    },
    {
      "id": "g1Bool",
      "op": "logic.or",
      "args": [
        "$n.notInpatient",
        "$n.hasInpatientDays"
      ]
    },
    {
      "id": "g1Num",
      "op": "logic.if",
      "args": [
        "$n.g1Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardInpatientDays",
      "op": "round.clamp",
      "args": [
        "$n.g1Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "normalWardDays"
    },
    {
      "id": "surgBillZero",
      "op": "logic.eq",
      "args": [
        "$in.surgicalBillSgd",
        "$n.zero"
      ]
    },
    {
      "id": "notSurgNone",
      "op": "logic.not",
      "args": [
        "$n.isSurgNone"
      ]
    },
    {
      "id": "g2Part",
      "op": "logic.or",
      "args": [
        "$n.surgBillZero",
        "$n.notSurgNone"
      ]
    },
    {
      "id": "g2Bool",
      "op": "logic.or",
      "args": [
        "$n.isOutpatient",
        "$n.g2Part"
      ]
    },
    {
      "id": "g2Num",
      "op": "logic.if",
      "args": [
        "$n.g2Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardSurgicalTable",
      "op": "round.clamp",
      "args": [
        "$n.g2Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "surgicalTable"
    },
    {
      "id": "g3Bool",
      "op": "logic.lte",
      "args": [
        "$in.priorDeductiblePaidSgd",
        "$in.priorClaimableAccumulatedSgd"
      ]
    },
    {
      "id": "g3Num",
      "op": "logic.if",
      "args": [
        "$n.g3Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardPriorDed",
      "op": "round.clamp",
      "args": [
        "$n.g3Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "priorDeductiblePaidSgd"
    },
    {
      "id": "notOutpatient",
      "op": "logic.not",
      "args": [
        "$n.isOutpatient"
      ]
    },
    {
      "id": "notVwo",
      "op": "logic.not",
      "args": [
        "$n.isVwo"
      ]
    },
    {
      "id": "g4Part",
      "op": "logic.or",
      "args": [
        "$n.notVwo",
        "$n.isDialysis"
      ]
    },
    {
      "id": "g4Bool",
      "op": "logic.or",
      "args": [
        "$n.notOutpatient",
        "$n.g4Part"
      ]
    },
    {
      "id": "g4Num",
      "op": "logic.if",
      "args": [
        "$n.g4Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardVwo",
      "op": "round.clamp",
      "args": [
        "$n.g4Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "outpatientTier"
    },
    {
      "id": "cdlGeMin",
      "op": "logic.gte",
      "args": [
        "$in.cdlMonthlyLimitSgd",
        "$n.cdlMin"
      ]
    },
    {
      "id": "cdlLeMax",
      "op": "logic.lte",
      "args": [
        "$in.cdlMonthlyLimitSgd",
        "$n.cdlMax"
      ]
    },
    {
      "id": "cdlInRange",
      "op": "logic.and",
      "args": [
        "$n.cdlGeMin",
        "$n.cdlLeMax"
      ]
    },
    {
      "id": "notCdl",
      "op": "logic.not",
      "args": [
        "$n.isCdl"
      ]
    },
    {
      "id": "g5Part",
      "op": "logic.or",
      "args": [
        "$n.notCdl",
        "$n.cdlInRange"
      ]
    },
    {
      "id": "g5Bool",
      "op": "logic.or",
      "args": [
        "$n.notOutpatient",
        "$n.g5Part"
      ]
    },
    {
      "id": "g5Num",
      "op": "logic.if",
      "args": [
        "$n.g5Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardCdl",
      "op": "round.clamp",
      "args": [
        "$n.g5Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "cdlMonthlyLimitSgd"
    },
    {
      "id": "inpWardPctSc",
      "op": "lookup.exact",
      "args": [
        "$p.wardProRationSc",
        "$in.wardClass"
      ]
    },
    {
      "id": "inpWardPctPr",
      "op": "lookup.exact",
      "args": [
        "$p.wardProRationPr",
        "$in.wardClass"
      ]
    },
    {
      "id": "inpWardPct",
      "op": "logic.if",
      "args": [
        "$n.isSc",
        "$n.inpWardPctSc",
        "$n.inpWardPctPr"
      ]
    },
    {
      "id": "inpSurgPctSc",
      "op": "lookup.exact",
      "args": [
        "$p.surgProRationSc",
        "$in.wardClass"
      ]
    },
    {
      "id": "inpSurgPctPr",
      "op": "lookup.exact",
      "args": [
        "$p.surgProRationPr",
        "$in.wardClass"
      ]
    },
    {
      "id": "inpSurgPct",
      "op": "logic.if",
      "args": [
        "$n.isSc",
        "$n.inpSurgPctSc",
        "$n.inpSurgPctPr"
      ]
    },
    {
      "id": "dsWardPctSc",
      "op": "lookup.exact",
      "args": [
        "$p.dsWardProRationSc",
        "$in.daySurgeryTier"
      ]
    },
    {
      "id": "dsWardPctPr",
      "op": "lookup.exact",
      "args": [
        "$p.dsWardProRationPr",
        "$in.daySurgeryTier"
      ]
    },
    {
      "id": "dsWardPct",
      "op": "logic.if",
      "args": [
        "$n.isSc",
        "$n.dsWardPctSc",
        "$n.dsWardPctPr"
      ]
    },
    {
      "id": "dsSurgPctSc",
      "op": "lookup.exact",
      "args": [
        "$p.dsSurgProRationSc",
        "$in.daySurgeryTier"
      ]
    },
    {
      "id": "dsSurgPctPr",
      "op": "lookup.exact",
      "args": [
        "$p.dsSurgProRationPr",
        "$in.daySurgeryTier"
      ]
    },
    {
      "id": "dsSurgPct",
      "op": "logic.if",
      "args": [
        "$n.isSc",
        "$n.dsSurgPctSc",
        "$n.dsSurgPctPr"
      ]
    },
    {
      "id": "outGenPctSc",
      "op": "lookup.exact",
      "args": [
        "$p.outGenProRationSc",
        "$in.outpatientTier"
      ]
    },
    {
      "id": "outGenPctPr",
      "op": "lookup.exact",
      "args": [
        "$p.outGenProRationPr",
        "$in.outpatientTier"
      ]
    },
    {
      "id": "outGenPct",
      "op": "logic.if",
      "args": [
        "$n.isSc",
        "$n.outGenPctSc",
        "$n.outGenPctPr"
      ]
    },
    {
      "id": "outDialPctSc",
      "op": "lookup.exact",
      "args": [
        "$p.outDialProRationSc",
        "$in.outpatientTier"
      ]
    },
    {
      "id": "outDialPctPr",
      "op": "lookup.exact",
      "args": [
        "$p.outDialProRationPr",
        "$in.outpatientTier"
      ]
    },
    {
      "id": "outDialPct",
      "op": "logic.if",
      "args": [
        "$n.isSc",
        "$n.outDialPctSc",
        "$n.outDialPctPr"
      ]
    },
    {
      "id": "outPct",
      "op": "logic.if",
      "args": [
        "$n.isDialysis",
        "$n.outDialPct",
        "$n.outGenPct"
      ]
    },
    {
      "id": "wardProRationRaw",
      "op": "logic.if",
      "args": [
        "$n.isInpatient",
        "$n.inpWardPct",
        "$n.dsOrOutWardPct"
      ]
    },
    {
      "id": "wardProRationPct",
      "op": "math.add",
      "args": [
        "$n.wardProRationRaw",
        "$n.zero"
      ]
    },
    {
      "id": "dsOrOutWardPct",
      "op": "logic.if",
      "args": [
        "$n.isDaySurgery",
        "$n.dsWardPct",
        "$n.outPct"
      ]
    },
    {
      "id": "surgicalProRationRaw",
      "op": "logic.if",
      "args": [
        "$n.isInpatient",
        "$n.inpSurgPct",
        "$n.dsOrOutSurgPct"
      ]
    },
    {
      "id": "surgicalProRationPct",
      "op": "math.add",
      "args": [
        "$n.surgicalProRationRaw",
        "$n.zero"
      ]
    },
    {
      "id": "dsOrOutSurgPct",
      "op": "logic.if",
      "args": [
        "$n.isDaySurgery",
        "$n.dsSurgPct",
        "$n.zero"
      ]
    },
    {
      "id": "effWardBill",
      "op": "math.add",
      "args": [
        "$in.wardBillSgd",
        "$n.zero"
      ],
      "requires": [
        "$n.guardInpatientDays",
        "$n.guardSurgicalTable",
        "$n.guardPriorDed",
        "$n.guardVwo",
        "$n.guardCdl"
      ]
    },
    {
      "id": "effSurgBill",
      "op": "logic.if",
      "args": [
        "$n.isOutpatient",
        "$n.zero",
        "$in.surgicalBillSgd"
      ]
    },
    {
      "id": "effImpBill",
      "op": "logic.if",
      "args": [
        "$n.isOutpatient",
        "$n.zero",
        "$in.implantBillSgd"
      ]
    },
    {
      "id": "billWS",
      "op": "math.add",
      "args": [
        "$n.effWardBill",
        "$n.effSurgBill"
      ]
    },
    {
      "id": "totalBillCents",
      "op": "math.add",
      "args": [
        "$n.billWS",
        "$n.effImpBill"
      ]
    },
    {
      "id": "proRatedWardCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.effWardBill",
        "$n.wardProRationPct",
        "$n.hundred"
      ]
    },
    {
      "id": "proRatedSurgicalCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.effSurgBill",
        "$n.surgicalProRationPct",
        "$n.hundred"
      ]
    },
    {
      "id": "proRatedImplantCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.effImpBill",
        "$n.surgicalProRationPct",
        "$n.hundred"
      ]
    },
    {
      "id": "prWS",
      "op": "math.add",
      "args": [
        "$n.proRatedWardCents",
        "$n.proRatedSurgicalCents"
      ]
    },
    {
      "id": "totalProRatedCents",
      "op": "math.add",
      "args": [
        "$n.prWS",
        "$n.proRatedImplantCents"
      ]
    },
    {
      "id": "proRationReductionCents",
      "op": "math.sub",
      "args": [
        "$n.totalBillCents",
        "$n.totalProRatedCents"
      ]
    },
    {
      "id": "bonusDays",
      "op": "math.min",
      "args": [
        "$n.totalInpatientDays",
        "$n.two"
      ]
    },
    {
      "id": "bonusCents",
      "op": "math.mul",
      "args": [
        "$n.bonusDays",
        "$p.firstTwoDaysBonusCents"
      ]
    },
    {
      "id": "normLimit",
      "op": "math.mul",
      "args": [
        "$in.normalWardDays",
        "$p.normalWardDailyCents"
      ]
    },
    {
      "id": "icuLimit",
      "op": "math.mul",
      "args": [
        "$in.icuDays",
        "$p.icuDailyCents"
      ]
    },
    {
      "id": "inpWardBase",
      "op": "math.add",
      "args": [
        "$n.normLimit",
        "$n.icuLimit"
      ]
    },
    {
      "id": "inpWardLimit",
      "op": "math.add",
      "args": [
        "$n.inpWardBase",
        "$n.bonusCents"
      ]
    },
    {
      "id": "outMshlFixed",
      "op": "lookup.exact",
      "args": [
        "$p.outpatientMshlFixedCents",
        "$in.outpatientType"
      ]
    },
    {
      "id": "outMshlRaw",
      "op": "logic.if",
      "args": [
        "$n.isCdl",
        "$in.cdlMonthlyLimitSgd",
        "$n.outMshlFixed"
      ]
    },
    {
      "id": "outMshlDiff",
      "op": "math.sub",
      "args": [
        "$n.outMshlRaw",
        "$in.priorOutpatientMshlUsedSgd"
      ]
    },
    {
      "id": "outMshlRemain",
      "op": "math.max",
      "args": [
        "$n.outMshlDiff",
        "$n.zero"
      ]
    },
    {
      "id": "dsOrOutLimit",
      "op": "logic.if",
      "args": [
        "$n.isDaySurgery",
        "$p.daySurgeryDailyCents",
        "$n.outMshlRemain"
      ]
    },
    {
      "id": "wardLimitCents",
      "op": "logic.if",
      "args": [
        "$n.isInpatient",
        "$n.inpWardLimit",
        "$n.dsOrOutLimit"
      ]
    },
    {
      "id": "mshlSurgLookup",
      "op": "lookup.exact",
      "args": [
        "$p.mshlSurgicalCents",
        "$in.surgicalTable"
      ]
    },
    {
      "id": "surgicalLimitCents",
      "op": "logic.if",
      "args": [
        "$n.isOutpatient",
        "$n.zero",
        "$n.mshlSurgLookup"
      ]
    },
    {
      "id": "implantLimitCents",
      "op": "logic.if",
      "args": [
        "$n.isOutpatient",
        "$n.zero",
        "$p.implantLimitCents"
      ]
    },
    {
      "id": "claimableWardCents",
      "op": "math.min",
      "args": [
        "$n.proRatedWardCents",
        "$n.wardLimitCents"
      ]
    },
    {
      "id": "claimableSurgicalCents",
      "op": "math.min",
      "args": [
        "$n.proRatedSurgicalCents",
        "$n.surgicalLimitCents"
      ]
    },
    {
      "id": "claimableImplantCents",
      "op": "math.min",
      "args": [
        "$n.proRatedImplantCents",
        "$n.implantLimitCents"
      ]
    },
    {
      "id": "clWS",
      "op": "math.add",
      "args": [
        "$n.claimableWardCents",
        "$n.claimableSurgicalCents"
      ]
    },
    {
      "id": "episodeClaimableCents",
      "op": "math.add",
      "args": [
        "$n.clWS",
        "$n.claimableImplantCents"
      ]
    },
    {
      "id": "aboveLimitExcessCents",
      "op": "math.sub",
      "args": [
        "$n.totalProRatedCents",
        "$n.episodeClaimableCents"
      ]
    },
    {
      "id": "nonClaimableBillCents",
      "op": "math.sub",
      "args": [
        "$n.totalBillCents",
        "$n.episodeClaimableCents"
      ]
    },
    {
      "id": "inpDedLe80",
      "op": "lookup.exact",
      "args": [
        "$p.wardDedLe80",
        "$in.wardClass"
      ]
    },
    {
      "id": "inpDedGt80",
      "op": "lookup.exact",
      "args": [
        "$p.wardDedGt80",
        "$in.wardClass"
      ]
    },
    {
      "id": "inpDed",
      "op": "logic.if",
      "args": [
        "$n.isAgeLe80",
        "$n.inpDedLe80",
        "$n.inpDedGt80"
      ]
    },
    {
      "id": "dsDed",
      "op": "logic.if",
      "args": [
        "$n.isAgeLe80",
        "$p.daySurgeryDedLe80Cents",
        "$p.daySurgeryDedGt80Cents"
      ]
    },
    {
      "id": "dsOrOutDed",
      "op": "logic.if",
      "args": [
        "$n.isDaySurgery",
        "$n.dsDed",
        "$p.outpatientDeductibleCents"
      ]
    },
    {
      "id": "annualDeductibleRaw",
      "op": "logic.if",
      "args": [
        "$n.isInpatient",
        "$n.inpDed",
        "$n.dsOrOutDed"
      ]
    },
    {
      "id": "annualDeductibleCents",
      "op": "math.add",
      "args": [
        "$n.annualDeductibleRaw",
        "$n.zero"
      ]
    },
    {
      "id": "remDedDiff",
      "op": "math.sub",
      "args": [
        "$n.annualDeductibleCents",
        "$in.priorDeductiblePaidSgd"
      ]
    },
    {
      "id": "remainingDeductibleCents",
      "op": "math.max",
      "args": [
        "$n.remDedDiff",
        "$n.zero"
      ]
    },
    {
      "id": "deductiblePayableCents",
      "op": "math.min",
      "args": [
        "$n.episodeClaimableCents",
        "$n.remainingDeductibleCents"
      ]
    },
    {
      "id": "claimableAfterDeductibleCents",
      "op": "math.sub",
      "args": [
        "$n.episodeClaimableCents",
        "$n.deductiblePayableCents"
      ]
    },
    {
      "id": "bandStart",
      "op": "math.add",
      "args": [
        "$in.priorClaimableAccumulatedSgd",
        "$n.deductiblePayableCents"
      ]
    },
    {
      "id": "bandEnd",
      "op": "math.add",
      "args": [
        "$in.priorClaimableAccumulatedSgd",
        "$n.episodeClaimableCents"
      ]
    },
    {
      "id": "t1Hi",
      "op": "math.min",
      "args": [
        "$n.bandEnd",
        "$p.coInsTier1CapCents"
      ]
    },
    {
      "id": "t1Diff",
      "op": "math.sub",
      "args": [
        "$n.t1Hi",
        "$n.bandStart"
      ]
    },
    {
      "id": "tier10BaseCents",
      "op": "math.max",
      "args": [
        "$n.t1Diff",
        "$n.zero"
      ]
    },
    {
      "id": "coIns10Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier10BaseCents",
        "$n.ten",
        "$n.hundred"
      ]
    },
    {
      "id": "t2Lo",
      "op": "math.max",
      "args": [
        "$n.bandStart",
        "$p.coInsTier1CapCents"
      ]
    },
    {
      "id": "t2Hi",
      "op": "math.min",
      "args": [
        "$n.bandEnd",
        "$p.coInsTier2CapCents"
      ]
    },
    {
      "id": "t2Diff",
      "op": "math.sub",
      "args": [
        "$n.t2Hi",
        "$n.t2Lo"
      ]
    },
    {
      "id": "tier5BaseCents",
      "op": "math.max",
      "args": [
        "$n.t2Diff",
        "$n.zero"
      ]
    },
    {
      "id": "coIns5Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier5BaseCents",
        "$n.five",
        "$n.hundred"
      ]
    },
    {
      "id": "t3Lo",
      "op": "math.max",
      "args": [
        "$n.bandStart",
        "$p.coInsTier2CapCents"
      ]
    },
    {
      "id": "t3Diff",
      "op": "math.sub",
      "args": [
        "$n.bandEnd",
        "$n.t3Lo"
      ]
    },
    {
      "id": "tier3BaseCents",
      "op": "math.max",
      "args": [
        "$n.t3Diff",
        "$n.zero"
      ]
    },
    {
      "id": "coIns3Cents",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier3BaseCents",
        "$n.three",
        "$n.hundred"
      ]
    },
    {
      "id": "coIns12",
      "op": "math.add",
      "args": [
        "$n.coIns10Cents",
        "$n.coIns5Cents"
      ]
    },
    {
      "id": "coInsuranceCents",
      "op": "math.add",
      "args": [
        "$n.coIns12",
        "$n.coIns3Cents"
      ]
    },
    {
      "id": "rawMshlPayoutCents",
      "op": "math.sub",
      "args": [
        "$n.claimableAfterDeductibleCents",
        "$n.coInsuranceCents"
      ]
    },
    {
      "id": "remAnnualDiff",
      "op": "math.sub",
      "args": [
        "$p.policyYearCapCents",
        "$in.priorPolicyYearPayoutSgd"
      ]
    },
    {
      "id": "remainingAnnualCapCents",
      "op": "math.max",
      "args": [
        "$n.remAnnualDiff",
        "$n.zero"
      ]
    },
    {
      "id": "mshlPayoutCents",
      "op": "math.min",
      "args": [
        "$n.rawMshlPayoutCents",
        "$n.remainingAnnualCapCents"
      ]
    },
    {
      "id": "annualCapReductionCents",
      "op": "math.sub",
      "args": [
        "$n.rawMshlPayoutCents",
        "$n.mshlPayoutCents"
      ]
    },
    {
      "id": "patientBillAfterMshlCents",
      "op": "math.sub",
      "args": [
        "$n.totalBillCents",
        "$n.mshlPayoutCents"
      ]
    },
    {
      "id": "msvFirst2",
      "op": "math.mul",
      "args": [
        "$n.bonusDays",
        "$p.msvInpatientFirst2Cents"
      ]
    },
    {
      "id": "day3PlusDiff",
      "op": "math.sub",
      "args": [
        "$n.totalInpatientDays",
        "$n.two"
      ]
    },
    {
      "id": "day3PlusDays",
      "op": "math.max",
      "args": [
        "$n.day3PlusDiff",
        "$n.zero"
      ]
    },
    {
      "id": "msvDay3Plus",
      "op": "math.mul",
      "args": [
        "$n.day3PlusDays",
        "$p.msvInpatientDay3PlusCents"
      ]
    },
    {
      "id": "msvInpWardCap",
      "op": "math.add",
      "args": [
        "$n.msvFirst2",
        "$n.msvDay3Plus"
      ]
    },
    {
      "id": "wardPlusImpBill",
      "op": "math.add",
      "args": [
        "$n.effWardBill",
        "$n.effImpBill"
      ]
    },
    {
      "id": "msvHospWardCap",
      "op": "logic.if",
      "args": [
        "$n.isInpatient",
        "$n.msvInpWardCap",
        "$p.msvDaySurgeryCents"
      ]
    },
    {
      "id": "msvWardEligible",
      "op": "math.min",
      "args": [
        "$n.wardPlusImpBill",
        "$n.msvHospWardCap"
      ]
    },
    {
      "id": "msvSurgCap",
      "op": "lookup.exact",
      "args": [
        "$p.msvSurgicalCents",
        "$in.surgicalTable"
      ]
    },
    {
      "id": "msvSurgEligible",
      "op": "math.min",
      "args": [
        "$n.effSurgBill",
        "$n.msvSurgCap"
      ]
    },
    {
      "id": "msvHospEligibleTotal",
      "op": "math.add",
      "args": [
        "$n.msvWardEligible",
        "$n.msvSurgEligible"
      ]
    },
    {
      "id": "outMsvFixed",
      "op": "lookup.exact",
      "args": [
        "$p.outpatientMsvFixedCents",
        "$in.outpatientType"
      ]
    },
    {
      "id": "outMsvDiff",
      "op": "math.sub",
      "args": [
        "$n.outMsvFixed",
        "$in.priorOutpatientMsvUsedSgd"
      ]
    },
    {
      "id": "outMsvRemain",
      "op": "math.max",
      "args": [
        "$n.outMsvDiff",
        "$n.zero"
      ]
    },
    {
      "id": "outDedMsvAllow",
      "op": "math.min",
      "args": [
        "$n.deductiblePayableCents",
        "$p.outpatientDeductibleCents"
      ]
    },
    {
      "id": "msvOutEligibleTotal",
      "op": "math.add",
      "args": [
        "$n.outMsvRemain",
        "$n.outDedMsvAllow"
      ]
    },
    {
      "id": "medisaveEligibleTotalCents",
      "op": "logic.if",
      "args": [
        "$n.isOutpatient",
        "$n.msvOutEligibleTotal",
        "$n.msvHospEligibleTotal"
      ]
    },
    {
      "id": "maxMedisaveApplicableCents",
      "op": "math.min",
      "args": [
        "$n.patientBillAfterMshlCents",
        "$n.medisaveEligibleTotalCents"
      ]
    },
    {
      "id": "balCappedMsv",
      "op": "math.min",
      "args": [
        "$n.maxMedisaveApplicableCents",
        "$in.availableMedisaveBalanceSgd"
      ]
    },
    {
      "id": "medisaveUsedCents",
      "op": "logic.if",
      "args": [
        "$n.hasBalanceCap",
        "$n.balCappedMsv",
        "$n.maxMedisaveApplicableCents"
      ]
    },
    {
      "id": "cashOutOfPocketCents",
      "op": "math.sub",
      "args": [
        "$n.patientBillAfterMshlCents",
        "$n.medisaveUsedCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "totalBillCents",
      "ref": "$n.totalBillCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "wardProRationPct",
      "ref": "$n.wardProRationPct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "surgicalProRationPct",
      "ref": "$n.surgicalProRationPct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalProRatedCents",
      "ref": "$n.totalProRatedCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "proRationReductionCents",
      "ref": "$n.proRationReductionCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "episodeClaimableCents",
      "ref": "$n.episodeClaimableCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "aboveLimitExcessCents",
      "ref": "$n.aboveLimitExcessCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "nonClaimableBillCents",
      "ref": "$n.nonClaimableBillCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "annualDeductibleCents",
      "ref": "$n.annualDeductibleCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "deductiblePayableCents",
      "ref": "$n.deductiblePayableCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "claimableAfterDeductibleCents",
      "ref": "$n.claimableAfterDeductibleCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "coIns10Cents",
      "ref": "$n.coIns10Cents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "coIns5Cents",
      "ref": "$n.coIns5Cents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "coIns3Cents",
      "ref": "$n.coIns3Cents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "coInsuranceCents",
      "ref": "$n.coInsuranceCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "annualCapReductionCents",
      "ref": "$n.annualCapReductionCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "mshlPayoutCents",
      "ref": "$n.mshlPayoutCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "patientBillAfterMshlCents",
      "ref": "$n.patientBillAfterMshlCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "medisaveEligibleTotalCents",
      "ref": "$n.medisaveEligibleTotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "maxMedisaveApplicableCents",
      "ref": "$n.maxMedisaveApplicableCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "medisaveUsedCents",
      "ref": "$n.medisaveUsedCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "cashOutOfPocketCents",
      "ref": "$n.cashOutOfPocketCents",
      "type": "money",
      "role": "primary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "cashOutOfPocketCents",
          "mshlPayoutCents",
          "medisaveUsedCents",
          "deductiblePayableCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "sg-01-cpf-ex1-sc-ward-c-icu-6b",
      "sg-02-cpf-ex2-sc-ward-a-5c-implant",
      "sg-03-cpf-ex3-pr-ward-b2-icu-6b",
      "sg-04-sc-senior85-private-7c-implant",
      "sg-05-sc-day-surgery-sub-limits-bind",
      "sg-06-sc-outpatient-dialysis-sub-jun2026-ded",
      "sg-07-sc-2nd-claim-cross-accum-outpatient-to-b2",
      "sg-08-sc-ward-c-1day-below-ded-balance-cap",
      "sg-09-sc-catastrophic-icu-200k-annual-cap",
      "sg-10-p0-day-surgery-7c-no-cross-alloc",
      "sg-11-half-cent-rounding-coinsurance-5pct",
      "sg-12-sc-ward-b1-pro-ration-34-35",
      "sg-13-pr-ward-b1-pro-ration-29-30",
      "sg-14-pr-ward-a-pro-ration-25-25",
      "sg-15-pr-private-pro-ration-16-10",
      "sg-16-sc-ward-c-age80-boundary",
      "sg-17-sc-ward-c-age81-boundary",
      "sg-18-sc-ward-b2-age81-ded-3500",
      "sg-19-sc-day-surgery-age81-ded-2000",
      "sg-20-pr-day-surgery-sub-54-58",
      "sg-21-sc-day-surgery-pub-unsub-33-25",
      "sg-22-sc-day-surgery-private-21-15",
      "sg-23-sc-implant-7000-cap-binds",
      "sg-24-pr-outpatient-dialysis-vwo-67",
      "sg-25-pr-outpatient-dialysis-private-56",
      "sg-26-sc-outpatient-cdl-t1-sub-prior-used",
      "sg-27-sc-outpatient-cdl-t2-nonsub-35",
      "sg-28-sc-outpatient-cancer-services-cal-yr",
      "sg-29-sc-outpatient-radio-external-400",
      "sg-30-sc-outpatient-radio-surgery-15700",
      "sg-31-prior-annual-payout-195k-cap-binds",
      "sg-32-dec31-window-end-boundary",
      "sg-33-dec01-window-start-boundary"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
