# Singapore MediShield Life & MediSave Out-of-Pocket Gap Calculator (2026)

Static, offline-first calculator (`sg-medishield-gap`, `M20` model, `calculator-kit` `v1.1.0`) for Singapore 2026 **MediShield Life** claims and **MediSave** out-of-pocket cash gap estimation based on official MOH and CPF Board rules (`2026-12-01` Table A schedule, `2026-06-01` `$500` outpatient deductible & revised inpatient deductibles, `2025-04-01` Tables G/H/I pro-ration factors & `$200,000` policy-year limit).

- **Bilingual**: English (`en-SG`) & Simplified Chinese (`zh-Hans`).
- **Exact Arithmetic**: 100% `BigInt` integer SGD cents (`S$1.00 = 100n`) with per-component MediSave limits (no cross-allocation).
- **Legal Spec**: See [docs/LAW-SPEC.md](./docs/LAW-SPEC.md).
