# LAW-SPEC — `pl-aktywny-rodzic` (`Poland (PL)` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `pl-aktywny-rodzic`
- **Primary Model / Region**: `M14 / M15` · `PL` (`timeZone`: `Europe/Warsaw`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `R0-VERIFIED`（Checked At: `2026-12-30` · Independent R0 Audit verified all 2026 statutory parameters & 5/5 monthly spot checks with `0 P0`）
- **Rule pin**:
  - `PL-AR-2026-ACT`: *Ustawa z dnia 15 maja 2024 r. o wspieraniu rodziców w aktywności zawodowej oraz w wychowaniu dziecka – „Aktywny rodzic”* (original Dz.U. 2024 poz. 858, effective `2024-10-01`; consolidated text **Dz.U. 2026 poz. 532**). Governs all three mutually exclusive tracks (*Aktywni rodzice w pracy* Art. 9–13, *Aktywnie w żłobku* Art. 14–16, *Aktywnie w domu* Art. 17–21).
  - `PL-MW-2026`: *Rozporządzenie Rady Ministrów z dnia 11 września 2025 r.* (Dz.U. 2025 poz. 1242, effective `2026-01-01` to `2026-12-31`). Sets 2026 statutory minimum wage at **`4,806.00 PLN`** gross/month (hourly `31.40 PLN`), determining the 100% / 50% / 30% ZUS contribution-base thresholds for *Aktywni rodzice w pracy*. (Note: 2027 minimum wage `4,950.00 PLN` is `enacted-future` and strictly excluded from 2026 calculations.)
  - `PL-AR-CEIL-2026`: *Obwieszczenie MRPiPS z dnia 28 marca 2025 r.* (**M.P. 2025 poz. 283**, covering `2025-04-01` to `2026-03-31`) and *Obwieszczenie MRPiPS z dnia 23 marca 2026 r.* (**M.P. 2026 poz. 318**, covering `2026-04-01` to `2027-03-31`). Both fix the maximum monthly nursery stay-fee ceiling at **`2,200.00 PLN`** continuously across the entire 2026 calendar year.
  - `PL-800PLUS-2026`: *Ustawa z dnia 11 lutego 2016 r. o pomocy państwa w wychowywaniu dzieci* (Dz.U. 2016 poz. 195, as amended). Grants **`800.00 PLN/month`** per child under age 18, stackable with all three *Aktywny Rodzic* tracks.
  - Exclusions & out-of-window guard: Calculations are pinned to 2026 Polish statutory parameters (`2026-01-01`–`2026-12-31`); prior years (2024/2025 minimum wage `4,300`/`4,666 PLN`) and post-2026 years (`≥ 2027-01-01`, including 2027 minimum wage `4,950 PLN` and the `2027-04-01` nursery ceiling announcement) are out of scope and refused by `effectiveWindow`.
- **Review**: Verified against Polish primary gazettes (ISAP/ELI Sejmu RP), MRPiPS (*gov.pl/web/rodzina*), and ZUS (*zus.pl*), and independently audited during R0 review (`0 P0`, all P1/P2 clarifications incorporated). Product-level assumptions (e.g., initial/standard monthly eligibility without continuation grace periods, full calendar-month 800+ calculation, zero prior legacy RKO assumed unless user enters `priorRkoClaimedPln`, remaining-window projection assuming unchanged status, and meal costs shown separately as non-subsidized out-of-pocket expenses) are explicitly marked as non-statutory conveniences.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Sejm RP (ISAP) — *Ustawa z dnia 15 maja 2024 r. o wspieraniu rodziców w aktywności zawodowej oraz w wychowaniu dziecka – „Aktywny rodzic”* (t.j. **Dz.U. 2026 poz. 532**; pierwotnie Dz.U. 2024 poz. 858) | `2024-10-01` – `2026-12-31` | `in-force` | `https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20260000532` |
| S2 | Rada Ministrów (ISAP) — *Rozporządzenie Rady Ministrów z dnia 11 września 2025 r. w sprawie wysokości minimalnego wynagrodzenia za pracę oraz wysokości minimalnej stawki godzinowej w 2026 r.* (**Dz.U. 2025 poz. 1242**) | `2026-01-01` – `2026-12-31` | `in-force` | `https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20250001242` |
| S3a | Minister Rodziny, Pracy i Polityki Społecznej (ISAP) — *Obwieszczenie z dnia 28 marca 2025 r. w sprawie wysokości kosztu pobytu dziecka w żłobku lub klubie dziecięcym lub u dziennego opiekuna na okres od dnia 1 kwietnia 2025 r. do dnia 31 marca 2026 r.* (**M.P. 2025 poz. 283**) | `2025-04-01` – `2026-03-31` | `in-force` | `https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WMP20250000283` |
| S3b | Minister Rodziny, Pracy i Polityki Społecznej (ISAP) — *Obwieszczenie z dnia 23 marca 2026 r. w sprawie wysokości kosztu pobytu dziecka w żłobku lub klubie dziecięcym lub u dziennego opiekuna na okres od dnia 1 kwietnia 2026 r. do dnia 31 marca 2027 r.* (**M.P. 2026 poz. 318**) | `2026-04-01` – `2027-03-31` | `in-force` | `https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WMP20260000318` |
| S4 | Sejm RP (ISAP) — *Ustawa z dnia 11 lutego 2016 r. o pomocy państwa w wychowywaniu dzieci* (Świadczenie wychowawcze **800+**, Dz.U. 2016 poz. 195 ze zm.) | `2024-01-01` – `2026-12-31` | `in-force` | `https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20160000195` |
| S5 | Ministerstwo Rodziny, Pracy i Polityki Społecznej (MRPiPS) — *Program „Aktywny Rodzic”* official portal | `2024-10-01` – `2026-12-31` | `in-force` | `https://www.gov.pl/web/rodzina/aktywny-rodzic` |
| S6 | Zakład Ubezpieczeń Społecznych (ZUS) — *Program „Aktywny Rodzic”* official guidance & ZUS verification rules | `2024-10-01` – `2026-12-31` | `in-force` | `https://www.zus.pl/aktywnyrodzic` |
| S7 | Rada Ministrów — 2027 statutory minimum wage (`4,950.00 PLN` gross/month) | `2027-01-01` – `2027-12-31` | `enacted-future`（**禁止提前套用於 2026 年度**） | `https://www.gov.pl/web/rodzina` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

#### A. 2026 Monthly Benefit Amounts (Per Eligible Child, PLN)

| Program / Track | Statutory Basis (S1 / S4) | Standard Monthly Amount | With Qualifying Disability Certificate (Pts 7 & 8) | Payment Recipient | Age Window |
|---|---|---|---|---|---|
| **1. Aktywni rodzice w pracy** (*"babciowe"*) | Art. 9–13 (S1) | **`1,500.00 PLN`** | **`1,900.00 PLN`** (Art. 11 ust. 2) | Parent's bank account | 12th through 35th month of life (24 months max) |
| **2. Aktywnie w żłobku** | Art. 14–16 (S1) | **Up to `1,500.00 PLN`** (capped at actual stay fee) | **Up to `1,900.00 PLN`** (capped at actual stay fee) | Childcare facility (ZUS → nursery/club/day carer) | From nursery enrollment (institutional nursery starts from 20 weeks of age per Nursery Act Art. 7; no 12-month min) through end of school year (Aug 31) in which child turns 3 (or 4 if preschool unavailable, Art. 15 ust. 1) |
| **3. Aktywnie w domu** | Art. 17–21 (S1; age window Art. 19 ust. 2) | **`500.00 PLN`** | **`500.00 PLN`** (**no disability uplift**) | Parent's bank account | 12th through 35th month of life (24 months max; **`12,000.00 PLN`** lifetime cap per child, reduced by any prior legacy RKO claimed per Art. 75 ust. 10–11) |
| **Rodzina 800+** (*Świadczenie wychowawcze*) | Art. 5 (S4) | **`800.00 PLN`** | **`800.00 PLN`** | Parent's bank account | Birth until child turns 18 (stackable with any 1 track above; full calendar months modeled in v1) |

#### B. 2026 Nursery Stay-Fee Ceiling (*Aktywnie w żłobku*, S1 Art. 15 ust. 4–5 + S3a/S3b)

| Parameter | 2026 Statutory Value | Legal Effect |
|---|---|---|
| Maximum eligible monthly stay fee (*opłata za pobyt*, excluding meals / *wyżywienie*, net of municipal/facility discounts) | **`2,200.00 PLN`** (`2025-04-01` – `2026-03-31` per M.P. 2025 poz. 283; `2026-04-01` – `2027-03-31` per M.P. 2026 poz. 318) | **Hard eligibility cliff**: If `stayFee > 2,200.00 PLN`, *Aktywnie w żłobku* = **`0.00 PLN`** (complete disqualification, not partial). |
| Meal fee (*wyżywienie*) | Excluded from both ceiling check and subsidy | Always paid 100% out-of-pocket by parents; never counts toward the `2,200.00 PLN` ceiling and never covered by ZUS. |

#### C. 2026 Professional Activity Thresholds (*Aktywni rodzice w pracy*, S1 Art. 9–10 + S2)

Coupled to **2026 Polish Minimum Wage = `4,806.00 PLN` gross/month** (Dz.U. 2025 poz. 1242):

| Household & ZUS Status | Minimum Combined ZUS Pension/Disability Base | Minimum Individual ZUS Base (Each Parent) |
|---|---|---|
| **Two-parent household — both on standard ZUS** (employment contract *UoP*, mandate *UZ*, standard B2B) | `≥ 100%` min wage = **`4,806.00 PLN`** | Each parent `≥ 50%` min wage = **`2,403.00 PLN`** |
| **Two-parent household — parent on preferential ZUS / *ulga na start*** (*ulga na start*, *preferencyjne składki ZUS* 24m, *mały ZUS plus*) | `≥ 100%` min wage = **`4,806.00 PLN`** | Preferential-ZUS parent `≥ 30%` min wage = **`1,441.80 PLN`** (*ulga na start* carries statutory imputed base = `30%` = `1,441.80 PLN` per Art. 10 ust. 4–7); standard-ZUS partner `≥ 50%` = **`2,403.00 PLN`** (and sum `≥ 4,806.00 PLN`) |
| **Single parent** (*osoba samotnie wychowująca dziecko*) | `≥ 100%` min wage = **`4,806.00 PLN`** | Single parent alone must reach `≥ 100%` = **`4,806.00 PLN`** (preferential 30% base or *ulga na start* imputed `1,441.80 PLN` alone does **not** satisfy the 100% single-parent test unless combined with other ZUS-covered income reaching `4,806.00 PLN`) |
| **Special statutory bases & equivalents (Art. 10 ust. 4–7)** | Statutory base / equivalence rules apply | (a) **Maternity / sickness / care allowance recipients** (*zasiłek macierzyński / chorobowy / opiekuńczy*): use the underlying statutory contribution base from which the allowance is calculated (or the benefit amount if no underlying base exists); (b) **Mandatory KRUS / uniformed services / judges & prosecutors**: deemed `100%` min wage (`4,806.00 PLN`); (c) **Voluntary KRUS** (*ubezpieczenie na wniosek*): qualifies only after **12 continuous months** of coverage prior to the claim month. |

#### D. Shared Custody (*Opieka naprzemienna*, S1 Art. 15 ust. 8 & Art. 11/19; S4 Art. 5 ust. 2a)
- Under a final court order establishing alternating shared custody (*opieka naprzemienna*) in comparable, recurring periods:
  - *Aktywni rodzice w pracy*, *Aktywnie w domu*, and *Rodzina 800+*: each parent receives **50%** (`750.00` / `950.00` / `250.00 PLN`, plus `400.00 PLN` for 800+).
  - *Aktywnie w żłobku* (Art. 15 ust. 8): each parent's share is capped at **`min(parentStayFeeShare, cap / 2)`** (never exceeding that parent's actual share of the monthly stay fee, where the total stay fee must still be `≤ 2,200.00 PLN`).

### 3.2 Formula, Calculation Order & Statutory Rounding

All calculations use exact integer Polish grosze (`1 PLN = 100 groszy`, BigInt exact arithmetic):

1. **Determine Disability Cap**:
   - `capGrosze = hasDisabilityCertPts7And8 ? 190000n : 150000n` (`1,900.00` or `1,500.00 PLN`).
2. **Evaluate Age Windows**:
   - `inWindow12to35 = (childAgeMonths >= 12 && childAgeMonths <= 35)` (1st day of the 12th month through last day of the 35th month).
   - `inNurseryAgeWindow`: institutional nursery enrollment starts from **exact 20 weeks of age** (Nursery Act Art. 7: `childAgeMonths >= 5 || (childAgeMonths === 4 && reached20Weeks === true)`; ages `0–3` months or `4` months before reaching 20 weeks are ineligible) through the end of the school year (August 31) in which the child turns **3** (months `5–35`, plus `36–47` while `withinNurserySchoolYear === true`), or through the end of the school year (August 31) in which the child turns **4** when preschool placement is impossible/impeded (`48–59` months while `preschoolUnavailableExtTo4 === true && withinNurserySchoolYear === true`, Art. 15 ust. 1).
3. **Evaluate Track 1 — *Aktywni rodzice w pracy* (`workBenefit`)**:
   - Determine effective ZUS base per parent: for *ulga na start*, statutory imputed base is **fixed at `144180n` = `1,441.80 PLN`** (Art. 10 ust. 4 — ignores any residual entered base); for standard/preferential ZUS or allowance recipients, user enters actual/underlying statutory contribution base; for statutory 100% equivalent such as mandatory KRUS / ≥12m voluntary KRUS / uniformed service, effective base = **`480600n`** (`4,806.00 PLN`).
   - Check activity condition (`activityQualified`):
     - If `householdType === 'single'`: `effectiveBaseA >= 480600n`.
     - If `householdType === 'couple'`:
       - `floorA = parentAPreferentialOrUlga ? 144180n : 240300n`
       - `floorB = parentBPreferentialOrUlga ? 144180n : 240300n`
       - `activityQualified = (effectiveBaseA >= floorA) && (effectiveBaseB >= floorB) && ((effectiveBaseA + effectiveBaseB) >= 480600n)`
   - Check institutional-care exclusion (Art. 9 ust. 1): `notInInstitutionalCare = !attendsNursery`.
   - Full-custody monthly benefit: `workFull = (inWindow12to35 && notInInstitutionalCare && activityQualified) ? capGrosze : 0n`.
   - Shared custody adjustment: `workBenefit = sharedCustody ? (workFull / 2n) : workFull`.
4. **Evaluate Track 2 — *Aktywnie w żłobku* (`nurseryBenefit`)**:
   - `feeWithinCeiling = (nurseryStayFeeGrosze > 0n && nurseryStayFeeGrosze <= 220000n)` (stay fee excludes meals).
   - If `sharedCustody === false`:
     - `nurseryBenefit = (attendsNursery && inNurseryAgeWindow && feeWithinCeiling) ? min(nurseryStayFeeGrosze, capGrosze) : 0n`.
     - `parentNetStayFee = attendsNursery ? max(0n, nurseryStayFeeGrosze - nurseryBenefit) : 0n`.
   - If `sharedCustody === true` (Art. 15 ust. 8):
     - Each parent's half-cap is `capGrosze / 2n` (`750.00` or `950.00 PLN`).
     - Parent's actual stay-fee share (`parentStayFeeSharePln`, editable when `sharedCustody === true`, capped at total `nurseryStayFeeGrosze`) caps that parent's benefit: `nurseryBenefit = (attendsNursery && inNurseryAgeWindow && feeWithinCeiling) ? min(actualParentShareGrosze, capGrosze / 2n) : 0n`.
     - `parentNetStayFee = attendsNursery ? max(0n, actualParentShareGrosze - nurseryBenefit) : 0n`.
   - `parentTotalNurseryOutOfPocket = parentNetStayFee + (attendsNursery ? nurseryMealFeeGrosze : 0n)`.
5. **Evaluate Track 3 — *Aktywnie w domu* (`homeBenefit`)**:
   - Remaining lifetime cap under Art. 75 ust. 10–11: `remainingHomeCapGrosze = max(0n, 1200000n - priorRkoClaimedGrosze)`.
   - Monthly rate: `homeFull = (inWindow12to35 && remainingHomeCapGrosze > 0n) ? min(50000n, remainingHomeCapGrosze) : 0n`.
   - Shared custody adjustment: `homeBenefit = sharedCustody ? (homeFull / 2n) : homeFull`.
   - Remaining eligible months in 12–35m window from current child age: `remainingWindowMonths = childAgeMonths > 35 ? 0 : (36 - max(12, childAgeMonths))`.
   - Remaining *Aktywnie w domu* projection (capped by `remainingHomeCapGrosze`): `homeRemainingTotal = min(homeBenefit * BigInt(remainingWindowMonths), sharedCustody ? remainingHomeCapGrosze / 2n : remainingHomeCapGrosze)`.
6. **Mutual Exclusivity & Stacking with 800+**:
   - Only **one** of `{workBenefit, nurseryBenefit, homeBenefit}` may be claimed for the same child in a given month.
   - `rodzina800 = include800Plus ? (sharedCustody ? 40000n : 80000n) : 0n` (full calendar month modeled in v1).
   - `totalMonthlyStateSupport = selectedTrackBenefit + rodzina800`.
7. **Rounding**: All statutory monetary amounts are computed in exact Polish grosze (`0.01 PLN`) via BigInt integer arithmetic (`4,806.00 × 0.50 = 2,403.00 PLN` exact; `4,806.00 × 0.30 = 1,441.80 PLN` exact; `1,500.00 / 2 = 750.00 PLN` exact; `1,900.00 / 2 = 950.00 PLN` exact).
8. **Statutory Rules vs Product Assumptions**:
   - **Statutory**: All benefit rates (`1,500` / `1,900` / `500` / `800 PLN`), `2,200 PLN` nursery ceiling, `4,806 PLN` 2026 minimum wage & 100%/50%/30% ZUS thresholds, age windows, `12,000 PLN` lifetime cap minus prior RKO (Art. 75 ust. 10–11), mutual exclusivity, and alternating-custody split & fee-share cap (Art. 15 ust. 8).
   - **Product Assumptions (v1 scope, non-statutory)**:
     - **Initial / standard monthly eligibility**: v1 models standard monthly eligibility; existing *Aktywni rodzice w pracy* recipients who lose employment benefit from a statutory continuation grace period through the end of the following calendar month (max twice per entitlement window, Art. 11 ust. 4) which is documented as out-of-scope for single-month v1 calculation.
     - **Full calendar months for 800+**: Partial birth-month or 18th-birthday-month daily pro-rating (rounded up to `0.10 PLN` per S4 Art. 5 ust. 2) is out of scope in v1.
     - **Prior RKO default**: Defaults to `0.00 PLN` unless entered by the user (`priorRkoClaimedPln`).
     - **Remaining-window projection**: Assumes unchanged employment, nursery stay fee, and 2026 statutory rates across remaining months in the 12–35m window.

### 3.3 Eligibility, Exceptions & Exclusions

- **Qualifying Disability Certificate (Art. 11 ust. 2 & Art. 15 ust. 3)**: The `1,900.00 PLN` rate applies **only** when the child's *orzeczenie o niepełnosprawności* contains **both** indication point 7 (need for permanent or long-term care/assistance due to significantly limited ability to live independently) AND point 8 (need for permanent daily co-participation of the child's guardian in treatment, rehabilitation, and education).
- **No Income Cap**: None of the three *Aktywny Rodzic* tracks nor *Rodzina 800+* has a maximum household income ceiling.
- **Nursery Fee > 2,200 PLN Interaction**: If a child aged 12–35 months attends a nursery with stay fee `> 2,200.00 PLN`:
  - *Aktywnie w żłobku* = **`0.00 PLN`** (exceeds statutory ceiling, Art. 15 ust. 4 + S3a/S3b).
  - *Aktywni rodzice w pracy* = **`0.00 PLN`** (excluded because the child is in institutional childcare, Art. 9 ust. 1).
  - *Aktywnie w domu* = **`500.00 PLN`** remains legally claimable under Art. 21 pkt 3 because neither *Aktywnie w żłobku* nor *Aktywni rodzice w pracy* is granted for that month.
- **Exclusions (Out of Scope)**: Continuation grace periods after job loss (Art. 11 ust. 4), partial-month 800+ daily pro-rating (S4 Art. 5 ust. 2), foreign/EU social-security coordination offsets, foster care (*piecza zastępcza*), municipal nursery top-ups, and *umowa uaktywniająca* nanny ZUS-contribution subsidies.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (Default / Representative — Dual-Earner Couple, Nursery Stay Fee Below 1,500 PLN)**: Child age `18 months`, no disability certificate, two-parent household, Parent A ZUS base `6,000.00 PLN` (standard), Parent B ZUS base `4,806.00 PLN` (standard), nursery stay fee `1,150.00 PLN/mo` (excl. `350.00 PLN` meals), prior RKO `0.00 PLN` → Both parents `≥ 2,403.00 PLN` and combined `10,806.00 PLN ≥ 4,806.00 PLN` (activity test passed). Track comparison with 800+ (`800.00 PLN`): (a) *Aktywnie w żłobku* (enrolled in nursery, `1,150.00 ≤ 2,200.00`): `min(1,150.00, 1,500.00) = 1,150.00 PLN` (parent net stay fee `0.00 PLN`, meals `350.00 PLN`) + `800.00` = **`1,950.00 PLN/mo`**; (b) *Aktywni rodzice w pracy* (if NOT in nursery): `1,500.00 + 800.00` = **`2,300.00 PLN/mo`**; (c) *Aktywnie w domu*: `500.00 + 800.00` = **`1,300.00 PLN/mo`**.
2. **Case 2 (Key Cliff — Nursery Stay Fee Above 2,200 PLN Ceiling Disqualifying Aktywnie w żłobku)**: Child age `20 months`, no disability certificate, two-parent household, Parent A ZUS base `7,500.00 PLN`, Parent B ZUS base `5,000.00 PLN`, private nursery stay fee `2,350.00 PLN/mo` (excl. `400.00 PLN` meals) → Stay fee `2,350.00 PLN > 2,200.00 PLN` ceiling (M.P. 2026 poz. 318) disqualifies *Aktywnie w żłobku* (`0.00 PLN`, full `2,350.00 PLN` stay fee + `400.00 PLN` meals paid by parent; total state support with 800+ = **`800.00 PLN/mo`**); *Aktywni rodzice w pracy* while enrolled in nursery = **`0.00 PLN`** (Art. 9 ust. 1 exclusion; would be `1,500.00 + 800.00 = 2,300.00 PLN/mo` if withdrawn from nursery); *Aktywnie w domu* statutory fallback (Art. 21 pkt 3, no conflicting benefit granted) = `500.00 + 800.00` = **`1,300.00 PLN/mo`**.
3. **Case 3 (Disability Uplift 1,900 PLN + Preferential 30% ZUS Floor)**: Child age `15 months`, disability certificate with **both** pts 7 & 8 (`cap = 1,900.00 PLN`), two-parent household, Parent A ZUS base `5,500.00 PLN` (standard `≥ 2,403.00 PLN`), Parent B on preferential ZUS with base `1,441.80 PLN` (`= 30% × 4,806.00 PLN`, passes `≥ 1,441.80 PLN` floor; combined `6,941.80 PLN ≥ 4,806.00 PLN`), nursery stay fee `2,100.00 PLN/mo` (`≤ 2,200.00 PLN`) → (a) *Aktywnie w żłobku* (enrolled): `min(2,100.00, 1,900.00) = 1,900.00 PLN` (parent net stay fee `200.00 PLN/mo`) + `800.00` = **`2,700.00 PLN/mo`**; (b) *Aktywni rodzice w pracy* (if NOT in nursery): `1,900.00 + 800.00` = **`2,700.00 PLN/mo`**; (c) *Aktywnie w domu* (no disability uplift): `500.00 + 800.00` = **`1,300.00 PLN/mo`**.
4. **Case 4 (Single-Earner Couple Failing 50% Individual Floor → Aktywnie w domu 500 PLN)**: Child age `24 months`, no disability certificate, two-parent household, Parent A ZUS base `9,000.00 PLN`, Parent B ZUS base `0.00 PLN` (stay-at-home), no nursery, prior RKO `0.00 PLN` → Parent B fails `50%` individual floor (`0.00 < 2,403.00 PLN`), so *Aktywni rodzice w pracy* = **`0.00 PLN`** despite combined `9,000.00 ≥ 4,806.00 PLN`; *Aktywnie w żłobku* = **`0.00 PLN`** (not enrolled); *Aktywnie w domu* = `500.00 PLN/mo` + `800.00 PLN` (800+) = **`1,300.00 PLN/mo`** (remaining window from age 24m through 35m = `12 months` = **`6,000.00 PLN`** for *Aktywnie w domu* alone out of the full 24-month `12,000.00 PLN` lifetime cap).
5. **Case 5 (Early Nursery Enrollment Before 12 Months + Single-Parent 100% ZUS Edge)**: Child age `8 months` (`< 12m`, `≥ 20 weeks`), no disability certificate, single parent on preferential ZUS with base `1,441.80 PLN` (`< 4,806.00 PLN` 100% single-parent floor), enrolled in nursery with stay fee `1,800.00 PLN/mo` (`≤ 2,200.00 PLN`) → *Aktywni rodzice w pracy* = **`0.00 PLN`** (age `< 12m`, in nursery, and single parent `< 4,806.00 PLN`); *Aktywnie w domu* = **`0.00 PLN`** (age `< 12m`); *Aktywnie w żłobku* qualifies (no 12-month minimum and no parental ZUS requirement under Art. 15 ust. 1) = `min(1,800.00, 1,500.00) = 1,500.00 PLN` (parent net stay fee `300.00 PLN/mo`) + `800.00 PLN` (800+) = **`2,300.00 PLN/mo`**.

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 baseline for Poland 2026 Program Aktywny Rodzic + Rodzina 800+ (Dz.U. 2026 poz. 532 t.j., 2026 min wage 4,806 PLN per Dz.U. 2025 poz. 1242, nursery ceiling 2,200 PLN per M.P. 2025 poz. 283 & M.P. 2026 poz. 318) | `verified-enacted-in-force` | S1, S2, S3a, S3b, S4, S5, S6 | Independent R0 Audit passed (`0 P0`); all 5 P1 and 4 P2 clarifications incorporated; flipped to `R0-VERIFIED` and cleared for build |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
