# LAW-SPEC — `sg-medishield-gap` (`Singapore` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `sg-medishield-gap`
- **Primary Model / Region**: `M20` (L3) · `SG` (`timeZone`: `Asia/Singapore`)
- **Active Law Window**: `2026-12-01` to `2026-12-31` (`reviewDue`: `2027-03-31`)
  - *Effective-Date Regime (`2026` Post-December Table A Schedule)*: Models Singapore **MediShield Life** (administered by CPF Board on behalf of MOH under the *MediShield Life Scheme Act 2015* [Act 4 of 2015] and *MediShield Life Scheme Regulations 2015* [S 622/2015]) and **MediSave** withdrawal limits (*Central Provident Fund (MediSave Account Withdrawals) Regulations*) for admissions or treatments received from `2026-12-01` through `2026-12-31`, incorporating the cumulative enacted milestones:
    - **`2025-04-01`** (*MediShield Life Scheme (Amendment) Regulations 2025*, S 231/2025): Phase 1 inpatient deductible increases, revised pro-ration factors (Tables G, H, I), `$200,000` policy-year claim limit (no lifetime limit), and enhanced inpatient/surgical/outpatient limits.
    - **`2026-06-01`** (*MediShield Life Scheme (Amendment No. 2) Regulations 2026*, S 323/2026): New `$500/policy year` outpatient deductible (cross-accumulating with inpatient/day-surgery deductible; payable by MediSave up to `$500/policy year`) and surgical fertility-preservation coverage for iatrogenic infertility.
    - **`2026-12-01`** (MOH *MediShield Life Benefits* updated `2026-12-15` & CPF *Information Booklet* published `2026-12-01`): Current Table A claim limits in force (normal ward `$830/day`, ICU `$5,140/day`, first-2-days inpatient bonus `+$800/day`, surgical Tables 1A–7C `$240–$3,900`, implants `$7,000`, dialysis `$1,750/mo`, CDL cancer drugs `$200–$12,800/mo`, cancer drug services `$4,500/yr` single primary). *(Note: Dec 2026 Table A is NOT backdated to Jun–Nov 2026.)*
  - *Announced Future Change Excluded from 2026*: Phase 2 inpatient deductible increase announced by MOH for `2027-04-01` under the MediShield Life 2024 Review (`draft-or-announcement`, pending subsidiary legislation gazette; NOT applied to `2026` calculations).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `sg-medishield-life-medisave-2026` (`v2026.12.01`, in-force `2026-12-01`–`2026-12-31`, MOH *MediShield Life Benefits* updated `2026-12-15`, MOH *How to make a MediShield Life Claim* updated `2026-06-01`, CPF *Information Booklet on MediShield Life* published `2026-12-01`, CPF *Calculator Examples*, CPF *Using MediSave for hospitalisation* updated `2026-04-06`, CPF *Using MediSave for outpatient treatments* updated `2026-10-28`):
    - **Separate Component Pro-Ration (`Tables G, H, I`, eff. `2025-04-01`)**: Daily ward/hospitalisation charges use **Table G**, surgical procedures and implants use **Table I** (distinct percentages — e.g., Private Hospital `16%` ward vs `10%` surgical/implant; PR Ward B2 `50%` ward vs `60%` surgical/implant; SC Ward A `27%` ward vs `25%` surgical/implant), and outpatient charges use **Table H** (distinct for general outpatient vs dialysis/erythropoietin).
    - **MediShield Life Claim Limits (`Table A`, eff. `2026-12-01`)**: Normal ward `$830/day`, ICU `$5,140/day`, plus **`+$800/day` for the first 2 days of an inpatient stay** (`min(totalInpatientDays, 2) × $800`); Day surgery hospital charges `$830/day` (no inpatient `$800` bonus); Surgical Tables 1A–7C `$240–$3,900`; Implants `$7,000/treatment`; Dialysis `$1,750/mo`; Single-primary Cancer Drug List (CDL) `$200–$12,800/mo`; Single-primary Cancer Drug Services `$4,500/calendar year` *(calendar-year tracked, separate from policy-year deductible/co-insurance/`$200k` cap)*; Policy-year cap **`$200,000`** (no lifetime limit; CTGTPs exempt from `$200,000` policy-year cap). Outpatient recurring claims deduct user-supplied same-month / same-calendar-year prior MediShield Life & MediSave sub-limit usage (`priorOutpatientMshlUsedCents`, `priorOutpatientMsvUsedCents`).
    - **Policy-Year Deductible (`Table J`, eff. `2026-06-01`)**: Based on **Age Next Birthday at the start of the policy year** (`<=80` vs `>=81`): Class C `$2,000 / $2,750`; Class B2/B2+/B1 `$2,500 / $3,500`; Class A / Private `$3,500 / $4,500`; Day Surgery `$1,500 / $2,000`; Outpatient `$500` (all ages, cross-accumulating with inpatient/day-surgery deductible in the same policy year).
    - **Progressive Co-Insurance (`Table K`)**: On cumulative claimable amount within the policy year — First `$5,000` *(inclusive of deductible)*: **`10%`**; Next `$5,000` (`$5,000.01–$10,000`): **`5%`**; Above `$10,000`: **`3%`**.
    - **Per-Component MediSave Withdrawal Limits — Zero Cross-Allocation (`S4`, `S5`, `S7`)**: Each hospitalisation/day-surgery component is capped independently at `min(actualComponentBill, componentStatutoryCap)` BEFORE summing — unused surgical TOSP MediSave room NEVER spills over to cover ward charges! Implants have no separate statutory MediSave sub-limit and share the daily hospital/ward MediSave cap (`min(wardBillCents + implantBillCents, medisaveWardCapCents) + min(surgicalBillCents, medisaveSurgicalCapCents)`), then capped by `patientBillAfterMshlCents` and available MediSave balance. Outpatient MediSave combines remaining treatment-specific cap (`$450/mo` dialysis, `$600/$1,200/mo` CDL, `$600/calendar year` single-primary cancer drug services, radiotherapy per-session/course) plus up to `$500/policy year` for the MediShield Life outpatient deductible.
  - **Scope Exclusions**: Integrated Shield Plans (IPs) & IP riders, multiple primary cancers (requiring MOH clinician application & stacked CDL limits), MediSave Maternity Package / routine maternity, psychiatric inpatient stays (`$230/day`, 60-day cap), community hospital, short stay ward, and inpatient palliative care daily schedules, Cell/Tissue/Gene Therapy Products (CTGTPs, exempt from `$200,000` annual cap), multi-procedure TOSP stacking (up to 3 procedures across max 2 anatomical systems), cross-policy-year stays straddling renewal dates, MediFund hardship assistance, and `2027-04-01` Phase 2 inpatient deductible announcements.
  - **Input Validation**: Refuse calculation and retract outputs on negative/non-numeric monetary inputs, non-integer/negative day counts, `normalWardDays + icuDays === 0` when `setting === 'inpatient'`, `surgicalBillCents > 0 && surgicalTable === 'none'`, `priorDeductiblePaidCents > priorClaimableAccumulatedCents`, `priorPolicyYearPayoutCents > 20000000n`, `ageNextBirthday < 1 || ageNextBirthday > 120`, or outpatient CDL custom limit outside `$200–$12,800`.
- **Review**: Independently audited against live December 2026 MOH/CPF primary sources and Codex R0 dual-audit (`01a2c79e-931e-7030-ac3c-efa1e65de4a4`). All P0 (`P0-01` per-component MediSave cap without cross-allocation), P1 (`P1-01`–`P1-05`), and P2 (`P2-01`–`P2-04`) findings resolved.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Ministry of Health Singapore (`moh.gov.sg`) — *MediShield Life Benefits* (Table A claim limits: inpatient normal/ICU + `$800/day` first-2-days bonus, TOSP 1A–7C surgical limits, `$7,000` implant limit, outpatient cancer/dialysis/radiotherapy, `$200,000` policy-year limit, exclusions; updated `2026-12-15`) | `2026-12-01` – `2026-12-31` | `in-force` | https://www.moh.gov.sg/managing-expenses/schemes-and-subsidies/medishield-life/medishield-life-benefits/ |
| S2 | Ministry of Health Singapore (`moh.gov.sg`) — *How to make a MediShield Life Claim* (Table I Deductibles eff. `2026-06-01`, Table J Co-insurance `10%/5%/3%`, cross-accumulation of outpatient and inpatient deductibles, `$200,000` annual cap; updated `2026-06-01`) | `2026-06-01` – `2026-12-31` | `in-force` | https://www.moh.gov.sg/managing-expenses/schemes-and-subsidies/medishield-life/how-to-make-a-medishield-life-claim/ |
| S3 | Central Provident Fund Board (`cpf.gov.sg`) — *Information Booklet on MediShield Life* (Published `2026-12-01`; administering *MediShield Life Scheme Act 2015* & *Regulations 2015* [S 622/2015], amended by S 231/2025 & S 323/2026; Tables A, G, H, I, J, K + Official Worked Examples 1–3 on pp. 29–31 + Exclusions p. 32) | `2026-12-01` – `2026-12-31` | `in-force` | https://www.cpf.gov.sg/content/dam/web/member/healthcare/documents/InformationBookletForTheNewlyInsured.pdf |
| S4 | Central Provident Fund Board (`cpf.gov.sg`) — *Using MediSave for hospitalisation* (Inpatient `$1,130/day` first 2 days + `$400/day` Day 3+, Day Surgery `$830/day`, TOSP Table 1A–7C `$240–$5,290`, approved dependants; updated `2026-04-06`) | `2026-04-06` – `2026-12-31` | `in-force` | https://www.cpf.gov.sg/member/healthcare-financing/using-your-medisave-savings/using-medisave-for-hospitalisation |
| S5 | Central Provident Fund Board (`cpf.gov.sg`) — *Using MediSave for outpatient treatments* (MediShield Life outpatient deductible up to `$500/policy year`, dialysis `$450/mo`, CDL cancer drugs `$600/$1,200/mo`, cancer drug services/scans `$600/$1,200/calendar year`, radiotherapy limits; updated `2026-10-28`) | `2026-06-01` – `2026-12-31` | `in-force` | https://www.cpf.gov.sg/member/healthcare-financing/using-your-medisave-savings/using-medisave-for-outpatient-treatments |
| S6 | Ministry of Health Singapore (`moh.gov.sg`) — *Government Accepts MediShield Life Council's Recommendations to Enhance MediShield Life Scheme* & *MediShield Life Reviews* (Phased rollout: `2025-04-01` Phase 1 inpatient deductibles & benefits, `2026-06-01` outpatient deductible, `2027-04-01` Phase 2 inpatient deductible announcement) | `2027-04-01` – | `draft-or-announcement`（**官方已公告時程，待附屬法規正式刊憲；禁止提前套用於現行年度**） | https://www.moh.gov.sg/newsroom/government-accepts-medishield-life-council-s-recommendations-to-enhance-medishield-life-scheme---government-support-more-than-offsets-premium-increases/ |
| S7 | Central Provident Fund Board (`cpf.gov.sg`) — *MediShield Life Calculator Examples* (Per-component MediSave cap enforcement & outpatient dialysis `$450 + $500` deductible MediSave illustration) | `2026-06-01` – `2026-12-31` | `in-force` | https://www.cpf.gov.sg/member/healthcare-financing/medishield-life/medishieldlife-calculator-examples |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026`)

#### A. Policy-Year Deductibles (CPF Table J / MOH Table I — Phase 1 Inpatient eff. `2025-04-01`; Outpatient `$500` eff. `2026-06-01`, Age Next Birthday at Start of Policy Year)

| Ward Class / Care Setting | Aged `80` & Below | Aged `81` & Above | Exact `BigInt` Cents (`<=80` / `>=81`) | Source |
|---|---|---|---|---|
| **Class C** | **`$2,000`** | **`$2,750`** | `200000n` / `275000n` | S2, S3 (p. 25) |
| **Class B2 / B2+ / B1** | **`$2,500`** | **`$3,500`** | `250000n` / `350000n` | S2, S3 (p. 25) |
| **Class A (including Private Hospitals)** | **`$3,500`** | **`$4,500`** | `350000n` / `450000n` | S2, S3 (p. 25) |
| **Day Surgery** | **`$1,500`** | **`$2,000`** | `150000n` / `200000n` | S2, S3 (p. 25) |
| **Outpatient Treatments** *(eff. `2026-06-01`; cross-accumulates with inpatient/day surgery)* | **`$500`** | **`$500`** | `50000n` / `50000n` | S2, S3 (p. 25) |

#### B. Progressive Co-Insurance Tiers (CPF Table K / MOH Table J)

| Cumulative Claimable Amount Within Policy Year | Co-Insurance Rate | Exact Rational | Source |
|---|---|---|---|
| **First `$5,000`** *(inclusive of deductible)* | **`10%`** | `10n / 100n` | S2, S3 (pp. 27–28) |
| **Next `$5,000`** (`$5,000.01` to `$10,000.00`) | **`5%`** | `5n / 100n` | S2, S3 (pp. 27–28) |
| **Above `$10,000`** | **`3%`** | `3n / 100n` | S2, S3 (pp. 27–28) |

#### C. Pro-Ration Factors (CPF Tables G, H, I — Eff. `2025-04-01`)

| Ward Class / Care Setting | Hospitalisation / Ward (`Table G`) SC / PR | Surgical & Implants (`Table I`) SC / PR | Source |
|---|---|---|---|
| **Class C** | `100%` / `50%` | `100%` / `60%` | S3 (pp. 23–24) |
| **Class B2** | `100%` / `50%` | `100%` / `60%` | S3 (pp. 23–24) |
| **Class B2+** | `100%` / `50%` | `100%` / `60%` | S3 (pp. 23–24) |
| **Class B1** | `34%` / `29%` | `35%` / `30%` | S3 (pp. 23–24) |
| **Class A** | `27%` / `25%` | `25%` / `25%` | S3 (pp. 23–24) |
| **Private Hospital** | `16%` / `16%` | `10%` / `10%` | S3 (pp. 23–24) |
| **Day Surgery (Subsidised)** | `100%` / `54%` | `100%` / `58%` | S3 (pp. 23–24) |
| **Day Surgery (Public Non-subsidised)** | `33%` / `33%` | `25%` / `25%` | S3 (pp. 23–24) |
| **Day Surgery (Private Hospital)** | `21%` / `21%` | `15%` / `15%` | S3 (pp. 23–24) |

| Outpatient Category (`Table H`) | Singapore Citizen (SC) | Permanent Resident (PR) | Source |
|---|---|---|---|
| **General Outpatient (excl. Dialysis & EPO) — Subsidised** | `100%` | `56%` | S3 (p. 24) |
| **General Outpatient (excl. Dialysis & EPO) — Non-subsidised** | `35%` | `35%` | S3 (p. 24) |
| **General Outpatient (excl. Dialysis & EPO) — Private** | `30%` | `30%` | S3 (p. 24) |
| **Dialysis & Erythropoietin — Subsidised / VWO** | `100%` | `67%` | S3 (p. 24) |
| **Dialysis & Erythropoietin — Non-subsidised / Private** | `100%` | `56%` | S3 (p. 24) |

#### D. MediShield Life Claim Limits (Table A — Eff. `2026-12-01`) vs MediSave Withdrawal Limits (`S4`, `S5`)

| Benefit Component | MediShield Life Claim Limit (`S1`, `S3`) | MediSave Withdrawal Limit (`S4`, `S5`) |
|---|---|---|
| **Inpatient Normal Ward** | **`$830/day`** *(+`$800/day` first 2 inpatient days)* | **`$1,130/day`** first 2 days; **`$400/day`** Day 3+ |
| **Inpatient ICU Ward** | **`$5,140/day`** *(+`$800/day` first 2 inpatient days)* | **`$1,130/day`** first 2 days; **`$400/day`** Day 3+ |
| **Day Surgery Hospital Charges** | **`$830/day`** *(no `$800` inpatient bonus)* | **`$830/day`** |
| **Implants** | **`$7,000/treatment`** | No separate MediSave sub-limit; shares hospital/ward MediSave cap *(never taps unused surgical TOSP room)* |
| **Policy-Year / Lifetime Cap** | **`$200,000/policy year`**; **No lifetime limit** | Subject to MediSave account balance *(account holder / approved dependants)* |
| **Outpatient Kidney Dialysis** | **`$1,750/month`** | **`$450/month`** *(+ up to `$500/policy year` outpatient deductible)* |
| **Outpatient Cancer Drug (Single Primary CDL)** | **`$200–$12,800/month`** *(per CDL category)* | **`$600/mo`** (Cat 1–37) or **`$1,200/mo`** (Cat 38–64) *(+ up to `$500/policy year` ded.)* |
| **Outpatient Cancer Drug Services (Single Primary)** | **`$4,500/calendar year`** *(calendar-year tracked; multiple primary `$9,000/calendar year` via MOH application excluded)* | **`$600/calendar year`** *(multiple primary `$1,200/calendar year` excluded)* *(+ up to `$500/policy year` ded.)* |
| **Outpatient Radiotherapy** | External/PBT-1 `$400`; Brachy/Hemi/PBT-2 `$620`; Stereo/PBT-3 `$460`; Radiosurgery/PBT-4 `$15,700/course` | External/Hemi/PBT-1 `$80`; Brachy/PBT-2 `$360`; Stereo/PBT-3 `$325`; Radiosurgery/PBT-4 `$3,750/course` |

#### E. Surgical Procedure Limits by TOSP Tier (`Table 1A–7C`) — MediShield Life vs MediSave

| TOSP Table | MediShield Life (`A` / `B` / `C`) (`S1`, `S3`) | MediSave (`A` / `B` / `C`) (`S4`) |
|---|---|---|
| **Table 1** | `$240` / `$420` / `$490` | `$240` / `$420` / `$490` |
| **Table 2** | `$760` / `$1,120` / `$1,120` | `$760` / `$1,120` / `$1,120` |
| **Table 3** | `$1,390` / `$1,740` / `$1,920` | `$1,390` / `$1,740` / `$1,920` |
| **Table 4** | `$2,310` / `$2,370` / `$2,460` | `$2,380` / `$2,440` / `$2,540` |
| **Table 5** | `$2,700` / `$3,270` / `$3,270` | `$2,610` / `$2,660` / `$2,770` |
| **Table 6** | `$3,540` / `$3,540` / `$3,540` | `$3,260` / `$3,610` / `$3,960` |
| **Table 7** | `$3,900` / `$3,900` / `$3,900` | `$4,340` / `$4,830` / `$5,290` |

### 3.2 Formula, Calculation Order & Statutory Rounding

All monetary arithmetic uses **exact `BigInt` integer Singapore cents** (`S$1.00 = 100n`; zero IEEE-754 floats).

1. **Exact Rounding Primitive & Modeling Assumption**:
   - `roundHalfUpCents(num, den) = (num * 2n + den) / (den * 2n)` for `num >= 0n, den > 0n` (half-up to nearest cent).
   - *Modeling assumption*: Applied uniformly to component pro-ration and co-insurance tier calculations. Reproduces CPF Booklet Examples 1–3 (`$542.50`, `$218.25`, `$544.40`) to the exact cent; actual CPF sub-cent rounding on odd half-cent bills may differ by `±$0.01`.
2. **Step 1 — Component-Specific Pro-Ration (`Tables G, H, I`)**:
   - For `inpatient` / `day_surgery`:
     - `proRatedWardCents = roundHalfUpCents(wardBillCents * wardProRationPct, 100n)` (`Table G`)
     - `proRatedSurgicalCents = roundHalfUpCents(surgicalBillCents * surgicalProRationPct, 100n)` (`Table I`)
     - `proRatedImplantCents = roundHalfUpCents(implantBillCents * surgicalProRationPct, 100n)` (`Table I`, verified by CPF Example 2, p. 30)
     - `totalBillCents = wardBillCents + surgicalBillCents + implantBillCents`
     - `totalProRatedCents = proRatedWardCents + proRatedSurgicalCents + proRatedImplantCents`
   - For `outpatient`:
     - `totalBillCents = outpatientBillCents`
     - `totalProRatedCents = roundHalfUpCents(outpatientBillCents * outpatientProRationPct, 100n)` (`Table H`)
   - `proRationReductionCents = totalBillCents - totalProRatedCents`
3. **Step 2 — Component-Specific MediShield Life Claim Limits (`Table A`)**:
   - For `inpatient`:
     - `totalInpatientDays = normalWardDays + icuDays` (`>= 1`)
     - `firstTwoDaysBonusCents = BigInt(Math.min(totalInpatientDays, 2)) * 80000n`
     - `wardLimitCents = BigInt(normalWardDays) * 83000n + BigInt(icuDays) * 514000n + firstTwoDaysBonusCents`
     - `claimableWardCents = min(proRatedWardCents, wardLimitCents)`
     - `claimableSurgicalCents = surgicalTable === 'none' ? 0n : min(proRatedSurgicalCents, MSHL_SURGICAL[surgicalTable])`
     - `claimableImplantCents = min(proRatedImplantCents, 700000n)`
     - `episodeClaimableCents = claimableWardCents + claimableSurgicalCents + claimableImplantCents`
   - For `day_surgery`:
     - `wardLimitCents = 83000n` (`$830`, no `$800` inpatient bonus)
     - `claimableWardCents = min(proRatedWardCents, 83000n)`
     - `claimableSurgicalCents = surgicalTable === 'none' ? 0n : min(proRatedSurgicalCents, MSHL_SURGICAL[surgicalTable])`
     - `claimableImplantCents = min(proRatedImplantCents, 700000n)`
     - `episodeClaimableCents = claimableWardCents + claimableSurgicalCents + claimableImplantCents`
   - For `outpatient`:
     - `remainingOutpatientMshlLimitCents = max(0n, outpatientMshlLimitCents - priorOutpatientMshlUsedCents)` (monthly cap for dialysis/CDL; **calendar-year** cap for cancer drug services; per-session/course cap for radiotherapy).
     - `episodeClaimableCents = min(totalProRatedCents, remainingOutpatientMshlLimitCents)`
   - `aboveLimitExcessCents = totalProRatedCents - episodeClaimableCents`
   - `nonClaimableBillCents = totalBillCents - episodeClaimableCents` (`= proRationReductionCents + aboveLimitExcessCents`)
4. **Step 3 — Policy-Year Deductible with Cross-Accumulation (`Table J`)**:
   - `annualDeductibleCents` from Table J using `setting` / `wardClass` and `ageNextBirthday <= 80` vs `>= 81`.
   - `remainingDeductibleCents = max(0n, annualDeductibleCents - priorDeductiblePaidCents)`
   - `deductiblePayableCents = min(episodeClaimableCents, remainingDeductibleCents)`
   - `claimableAfterDeductibleCents = episodeClaimableCents - deductiblePayableCents`
5. **Step 4 — Progressive Co-Insurance Tiers (`Table K`)**:
   - Co-insurance applies along the policy-year cumulative claimable axis `[bandStart, bandEnd]`:
     - `bandStart = priorClaimableAccumulatedCents + deductiblePayableCents`
     - `bandEnd = priorClaimableAccumulatedCents + episodeClaimableCents`
     - `overlap(a, b, lo, hi) = max(0n, min(b, hi) - max(a, lo))`
     - `tier10Base = overlap(bandStart, bandEnd, 0n, 500000n)`
     - `tier5Base = overlap(bandStart, bandEnd, 500000n, 1000000n)`
     - `tier3Base = bandEnd > 1000000n ? bandEnd - max(bandStart, 1000000n) : 0n`
     - `coIns10Cents = roundHalfUpCents(tier10Base * 10n, 100n)`
     - `coIns5Cents = roundHalfUpCents(tier5Base * 5n, 100n)`
     - `coIns3Cents = roundHalfUpCents(tier3Base * 3n, 100n)`
     - `coInsuranceCents = coIns10Cents + coIns5Cents + coIns3Cents`
6. **Step 5 — Policy-Year Maximum Payout Cap (`$200,000`)**:
   - `rawMshlPayoutCents = claimableAfterDeductibleCents - coInsuranceCents`
   - `remainingAnnualCapCents = max(0n, 20000000n - priorPolicyYearPayoutCents)`
   - `mshlPayoutCents = min(rawMshlPayoutCents, remainingAnnualCapCents)`
   - `annualCapReductionCents = rawMshlPayoutCents - mshlPayoutCents`
   - `patientBillAfterMshlCents = totalBillCents - mshlPayoutCents`
7. **Step 6 — Per-Component MediSave Withdrawal Limit & Cash Out-of-Pocket Gap (`S4`, `S5`, `S7`)**:
   - **No Cross-Allocation Rule**: Each component's MediSave withdrawal is capped independently at the **lower of the actual incurred charge for that component and that component's statutory MediSave limit** before summing:
     - For `inpatient`:
       - `medisaveWardCapCents = BigInt(Math.min(totalInpatientDays, 2)) * 113000n + BigInt(Math.max(totalInpatientDays - 2, 0)) * 40000n`
       - `medisaveWardEligibleCents = min(wardBillCents + implantBillCents, medisaveWardCapCents)` *(implants have no separate statutory MediSave sub-limit and share hospital charges; never cross-allocated to unused surgical room)*
       - `medisaveSurgicalCapCents = surgicalTable === 'none' ? 0n : MSV_SURGICAL[surgicalTable]`
       - `medisaveSurgicalEligibleCents = min(surgicalBillCents, medisaveSurgicalCapCents)`
       - `medisaveEligibleTotalCents = medisaveWardEligibleCents + medisaveSurgicalEligibleCents`
     - For `day_surgery`:
       - `medisaveWardCapCents = 83000n`
       - `medisaveWardEligibleCents = min(wardBillCents + implantBillCents, 83000n)`
       - `medisaveSurgicalCapCents = surgicalTable === 'none' ? 0n : MSV_SURGICAL[surgicalTable]`
       - `medisaveSurgicalEligibleCents = min(surgicalBillCents, medisaveSurgicalCapCents)`
       - `medisaveEligibleTotalCents = medisaveWardEligibleCents + medisaveSurgicalEligibleCents`
     - For `outpatient`:
       - `remainingOutpatientMsvLimitCents = max(0n, outpatientMsvLimitCents - priorOutpatientMsvUsedCents)`
       - `medisaveOutpatientDeductibleCapCents = min(deductiblePayableCents, 50000n)` *(CPF `S5`: MediSave pays MediShield Life outpatient deductible up to `$500/policy year`)*
       - `medisaveEligibleTotalCents = remainingOutpatientMsvLimitCents + medisaveOutpatientDeductibleCapCents`
   - `maxMedisaveApplicableCents = min(patientBillAfterMshlCents, medisaveEligibleTotalCents)`
   - `medisaveUsedCents = availableMedisaveBalanceCents === null ? maxMedisaveApplicableCents : min(maxMedisaveApplicableCents, availableMedisaveBalanceCents)`
   - `cashOutOfPocketCents = patientBillAfterMshlCents - medisaveUsedCents`
   - *Approved Dependants Direction (`S4`)*: A MediSave account holder may use their MediSave for themselves or their **approved dependants**: *spouse, parent, grandparent, sibling, or child* (grandparents and siblings must be SC or PR).

### 3.3 Eligibility, Exceptions & Exclusions

- **Automatic Coverage**: All Singapore Citizens (SCs) and Permanent Residents (PRs) are automatically covered for life under MediShield Life regardless of age or pre-existing conditions (serious pre-existing conditions carry a 30% Additional Premium for 10 years, not claim exclusions).
- **Complete Statutory Exclusions (`S1`, `S3` p. 32)**: Ambulance fees; cosmetic surgery; dental work (except due to accidental injuries); vaccination; infertility, sub-fertility, assisted conception or contraceptive operations including related complications (other than surgical procedures associated with freezing of any embryo, egg or ovarian tissue in cases of potential iatrogenic infertility eff. `2026-06-01`); sex change operations and related complications; maternity charges (including Caesarean operations) or abortions and related complications (except 24 listed serious pregnancy/delivery complications); injuries arising from the insured's criminal act; injuries arising directly or indirectly from nuclear fallout, war and related risks; injuries arising from direct participation in civil commotion, riot or strike; **expenses incurred after the 7th calendar day from being certified to be medically fit for discharge from inpatient treatment and assessed to have a feasible discharge option by a medical practitioner**; surgical interventions (including related complications) for severe fatal congenital conditions (Trisomy 13, Bilateral Renal Agenesis, Bart's Hydrops, Anencephaly); optional items outside the scope of medical treatment; overseas medical treatment; private nursing charges; purchase of kidney dialysis machines, iron-lung and other special appliances; and treatment already reimbursed by Work Injury Compensation or other insurance coverage.
- **Calculator Scope Exclusions**: Integrated Shield Plans (IPs) & riders, multiple primary cancers (MOH clinician application & stacked CDL limits), psychiatric inpatient stays (`$230/day`, 60-day cap), community hospital, **short stay ward**, and inpatient palliative care daily schedules, CTGTPs (`$97k–$141k`, exempt from `$200k` annual cap), multi-procedure TOSP stacking (up to 3 procedures across 2 anatomical systems), cross-policy-year stays straddling renewal dates, MediFund hardship assistance, and `2027-04-01` Phase 2 inpatient deductible announcements.

---

## 4. Independent Ground-Truth Spot Checks（10 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text & CPF Information Booklet (`S3` pp. 29–31) BEFORE coding:

1. **Case 1 (Official CPF Booklet Example 1 — SC Aged 35, Ward C, 2 Normal + 8 ICU Days, Table 6B Surgery)**: `residency = sc`, `setting = inpatient`, `wardClass = class_c`, `ageNextBirthday = 35`, `normalWardDays = 2`, `icuDays = 8`, `wardBill = $8,600.00`, `surgicalTable = 6B`, `surgicalBill = $1,250.00`, `implantBill = $0.00` → Pro-ration `100% / 100%`; Ward limit `(2×$830)+(8×$5,140)+(2×$800) = $44,380` → `$8,600.00`; Surgery 6B limit `$3,540` → `$1,250.00`; Total claimable = **`$9,850.00`**; Deductible = **`$2,000.00`**; Co-insurance = `($3,000×10%) + ($4,850×5%)` = **`$542.50`**; MediShield Life Payout = **`$7,307.50`**; Patient Bill After MSHL = **`$2,542.50`**; Per-component MediSave eligible = `min($8,600, $5,460) + min($1,250, $3,610) = $5,460 + $1,250 = $6,710.00` → MediSave Used = **`$2,542.50`**, Cash Gap = **`$0.00`**.
2. **Case 2 (Official CPF Booklet Example 2 — SC Aged 60, Ward A, 18 Normal Days, Table 5C Surgery + Implant)**: `residency = sc`, `setting = inpatient`, `wardClass = class_a`, `ageNextBirthday = 60`, `normalWardDays = 18`, `icuDays = 0`, `wardBill = $12,000.00`, `surgicalTable = 5C`, `surgicalBill = $8,500.00`, `implantBill = $4,000.00` → Total Bill = `$24,500.00`; Pro-rated: Ward `$12,000×27% = $3,240.00`, Surgery `$8,500×25% = $2,125.00`, Implant `$4,000×25% = $1,000.00`; Total claimable = **`$6,365.00`**; Deductible = **`$3,500.00`**; Co-insurance = `($1,500×10%) + ($1,365×5%)` = **`$218.25`**; MediShield Life Payout = **`$2,646.75`**; Patient Bill After MSHL = **`$21,853.25`**; Per-component MediSave eligible = `min($16,000, $8,660) + min($8,500, $2,770) = $11,430.00` → MediSave Used = **`$11,430.00`**, Cash Gap = **`$10,423.25`**.
3. **Case 3 (Official CPF Booklet Example 3 — PR Aged 40, Ward B2, 52 Normal + 2 ICU Days, Table 6B Surgery)**: `residency = pr`, `setting = inpatient`, `wardClass = class_b2`, `ageNextBirthday = 40`, `normalWardDays = 52`, `icuDays = 2`, `wardBill = $21,340.00`, `surgicalTable = 6B`, `surgicalBill = $1,350.00` → Total Bill = `$22,690.00`; Pro-rated: Ward `$21,340×50% = $10,670.00`, Surgery `$1,350×60% = $810.00`; Total claimable = **`$11,480.00`**; Deductible = **`$2,500.00`**; Co-insurance = `($2,500×10%) + ($5,000×5%) + ($1,480×3%)` = **`$544.40`**; MediShield Life Payout = **`$8,435.60`**; Patient Bill After MSHL = **`$14,254.40`**; Per-component MediSave eligible = `min($21,340, $23,060) + min($1,350, $3,610) = $21,340 + $1,350 = $22,690.00` → MediSave Used = **`$14,254.40`**, Cash Gap = **`$0.00`**.
4. **Case 4 (Senior Aged 85, SC, Private Hospital, 4 Normal Days, Table 7C Surgery + `$12,000` Implant — Age `>=81` Deductible & Steep Private Pro-Ration)**: `residency = sc`, `setting = inpatient`, `wardClass = private`, `ageNextBirthday = 85`, `normalWardDays = 4`, `icuDays = 0`, `wardBill = $18,000.00`, `surgicalTable = 7C`, `surgicalBill = $25,000.00`, `implantBill = $12,000.00` → Total Bill = `$55,000.00`; Pro-rated: Ward `$2,880.00`, Surgery `$2,500.00`, Implant `$1,200.00`; Total claimable = **`$6,580.00`**; Deductible = **`$4,500.00`**; Co-insurance = `($500×10%) + ($1,580×5%)` = **`$129.00`**; MediShield Life Payout = **`$1,951.00`**; Patient Bill After MSHL = **`$53,049.00`**; Per-component MediSave eligible = `min($30,000, $3,060) + min($25,000, $5,290) = $8,350.00` → Cash Gap = **`$44,699.00`**.
5. **Case 5 (Day Surgery — SC Aged 50, Public Subsidised, Claim Limits Binding on Both Hospital & Surgical)**: `residency = sc`, `setting = day_surgery`, `daySurgeryTier = ds_subsidised`, `ageNextBirthday = 50`, `wardBill = $1,200.00`, `surgicalTable = 3B`, `surgicalBill = $2,000.00` → Total Bill = `$3,200.00`; Limits bind: Hospital `$830.00`, Surgery 3B `$1,740.00`; Total claimable = **`$2,570.00`**; Deductible = **`$1,500.00`**; Co-insurance = **`$107.00`**; MediShield Life Payout = **`$963.00`**; Patient Bill After MSHL = **`$2,237.00`**; Per-component MediSave eligible = `min($1,200, $830) + min($2,000, $1,740) = $2,570.00` → MediSave Used = **`$2,237.00`**, Cash Gap = **`$0.00`**.
6. **Case 6 (Outpatient Kidney Dialysis — SC Aged 68, Subsidised, Post-`2026-06-01` `$500` Outpatient Deductible)**: `residency = sc`, `setting = outpatient`, `outpatientType = dialysis`, `outpatientTier = subsidised`, `ageNextBirthday = 68`, `outpatientBill = $2,000.00` → Dialysis limit `$1,750.00/mo` binds; Claimable = **`$1,750.00`**; Deductible = **`$500.00`**; Co-insurance = **`$125.00`**; MediShield Life Payout = **`$1,125.00`**; Patient Bill After MSHL = **`$875.00`**; MediSave Eligible = `$450.00` (dialysis) + `$500.00` (outpatient deductible) = `$950.00` → MediSave Used = **`$875.00`**, Cash Gap = **`$0.00`**.
7. **Case 7 (Second Claim in Same Policy Year — Cross-Accumulated Outpatient Deductible `$500` + Cumulative Co-Insurance Axis)**: `residency = sc`, `setting = inpatient`, `wardClass = class_b2`, `ageNextBirthday = 55`, `normalWardDays = 3`, `icuDays = 0`, `wardBill = $6,000.00`, `surgicalTable = none`, `priorDeductiblePaid = $500.00`, `priorClaimableAccumulated = $1,750.00` → Ward limit `$4,090.00` binds; Remaining deductible = **`$2,000.00`**; Co-insurance on `[$3,750, $5,840]` = `($1,250×10%) + ($840×5%)` = **`$167.00`**; MediShield Life Payout = **`$1,923.00`**; Patient Bill After MSHL = **`$4,077.00`**; MediSave eligible = `min($6,000, $2,660) = $2,660.00` → Cash Gap = **`$1,417.00`**.
8. **Case 8 (Below-Deductible Single-Day Stay + Per-Component MediSave Cap & Balance Shortfall)**: `residency = sc`, `setting = inpatient`, `wardClass = class_c`, `ageNextBirthday = 30`, `normalWardDays = 1`, `icuDays = 0`, `wardBill = $1,500.00`, `surgicalTable = 1B`, `surgicalBill = $400.00`, `availableMedisaveBalance = $1,000.00` → Claimable = **`$1,900.00`** `< $2,000.00` deductible → Deductible Paid = **`$1,900.00`**, MediShield Life Payout = **`$0.00`**; Per-component MediSave eligible = `min($1,500, $1,130) + min($400, $420) = $1,530.00`, capped by balance `$1,000.00` → MediSave Used = **`$1,000.00`**, Cash Gap = **`$900.00`**.
9. **Case 9 (`$200,000` Policy-Year Maximum Claim Limit Cap Binding — Catastrophic ICU Stay)**: `residency = sc`, `setting = inpatient`, `wardClass = class_b2`, `ageNextBirthday = 72`, `normalWardDays = 0`, `icuDays = 50`, `wardBill = $220,000.00`, `surgicalTable = none`, `priorPolicyYearPayout = $0.00` → Claimable = **`$220,000.00`**; Deductible = **`$2,500.00`**; Co-insurance = **`$6,800.00`**; Raw Payout = `$210,700.00`, capped at **`$200,000.00`** (`annualCapReduction = $10,700.00`); Patient Bill After MSHL = **`$20,000.00`**; MediSave eligible = `min($220,000, $21,460) = $21,460.00` → MediSave Used = **`$20,000.00`**, Cash Gap = **`$0.00`**.
10. **Case 10 (Per-Component MediSave Non-Cross-Allocation Counterexample `P0-01` + Half-Cent Rounding `P2-01`)**: Day Surgery Subsidised (`sc`, `age 50`, `wardBill = $3,000.00`, `surgicalTable = 7C`, `surgicalBill = $100.00`) → Claimable `$930.00 < $1,500.00` ded., MSHL = `$0.00`, Per-component MediSave `min($3,000, $830) + min($100, $5,290)` = **`$930.00`** (no cross-allocation of unused 7C room) → Minimum Cash Gap = **`$2,170.00`**; Half-cent boundary: SC Ward C (`<=80`), 5 normal days, `wardBill = $5,000.10` → Co-insurance `($3,000×10%) + roundHalfUp($0.10×5%)` = **`$300.01`**.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex R0 dual-audit (`01a2c79e-931e-7030-ac3c-efa1e65de4a4`) fixes: per-component MediSave cap without cross-allocation (`P0-01`) + Case 10 counterexample, prior outpatient monthly/calendar-year sub-limit tracking (`P1-01`), calendar-year cancer drug services separation (`P1-02`), single-primary vs multi-primary cancer scope (`P1-03`), `2026-12-01`–`2026-12-31` active window with `2025-04-01` / `2026-06-01` / `2026-12-01` milestone attribution (`P1-04`), complete 7-day feasible-discharge wording (`P1-05`), half-up rounding modeling assumption + `0.5c` test (`P2-01`), approved dependants direction (`P2-03`), and full 17-item exclusion list + short stay ward exclusion (`P2-04`) | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S7 | Updated `docs/LAW-SPEC.md`, marked `R0-VERIFIED`; cleared for build |
| `2026-12-30` | MediShield Life 2024 Review Phase 2 inpatient deductible increase announced for `2027-04-01` (pending subsidiary legislation gazette) | `draft-or-announcement` | S6 | Logged for `reviewDue: 2027-03-31`; excluded from `2026` calculation engine |
