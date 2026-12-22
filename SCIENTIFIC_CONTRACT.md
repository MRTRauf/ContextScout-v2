# ContextScout v2.0 — Product Scientific Claim Contract
## Stage 08A-P Machine-Readable & UI Governance Specification

**Date:** 2026-12-22  
**Contract ID:** `ContextScout-v2.0-Stage08BP-Scientific-Claim-Contract`  
**Contract Version:** `2.0.0-stage08bp`  
**Author:** Independent football recruitment research prototype by Muhammad Rauf (not affiliated with Estoril Praia SAD, KAA Gent, or any football club)  
**Product Scope:** Private local research prototype backed exclusively by verified development data (`603` fixtures) and frozen Stage 07D-R pure-JSON models. **No publication, external deployment, raw-data redistribution, or external fetching is authorized.**

---

## 1. Authoritative Five-Category Claim Taxonomy

Every analytical card, table, plot, and metric inside ContextScout v2.0 is assigned one of five explicit machine-readable claim categories enforced by `contextscout/v2_product_contract.py` and verified in `outputs/product/stage08ap/scientific_claim_audit.json`:

| Claim Category | Permitted in v2.0 UI? | Scope & Interpretation Rules |
| :--- | :---: | :--- |
| **`MODEL_LEVEL_CONTEXTUAL`** | **Yes (Bounded)** | Frozen, zero-refit contextual expectation models (`Context-Only` vs `Simple-Context`) evaluated at the model/cohort level. Never implies validated individual ranking, player talent, or club-fit prediction. |
| **`DESCRIPTIVE_OBSERVATION`** | **Yes** | Historical observed counts, minutes, pass completion rates, joint completed progression rates, team progression shares, pass-origin zone summaries, and observed-vs-model-expected descriptive comparisons on the `603` development fixtures (`Aug 2015–Feb 2016`). |
| **`EXPLORATORY_UNCERTAINTY_DIAGNOSTIC`** | **Yes (Research Lab ONLY)** | Strictly non-ranking `M1` Empirical Bayes (`EB`) shrinkage diagnostics, approximate conditional `95%` uncertainty intervals, nested player-match dependence sensitivity intervals, and Stage 07B-R rank instability evidence. Always paired with exposure `N`, minutes, and explicit non-ranking warning. |
| **`UNSUPPORTED_PREDICTIVE_RANKING`** | **PROHIBITED** | Deterministic player rankings, Top-K leaderboards, `M2` individual player rankings, percentile talent badges, composite recruitment scores, operational GMM clustering, unsupported role benchmark bands, `CB` `M2` models, `RWB/LWB` contextual models, and causal/transferability/scout-yield claims. |
| **`WITHHELD_OR_DEFERRED_RESEARCH`** | **Disclosure ONLY** | `ISL 2021/22` pristine prospective test (`WITHHELD` at `37.27%` quarantine halt; `0` outcomes scored), `M4` progression share (`DEFERRED_UNTESTED`), `M3`, `M5`, and `ASA Track 2` MLS longitudinal integration (technically deferred). |

---

## 2. Feature-by-Feature Scientific Boundaries (Aligned with `scientific_verdict.json`)

### 2.1 Permitted Features & Mandatory Caveats
1. **Historical Player Exploration & Comparison (`DESCRIPTIVE_OBSERVATION`):**
   - Backed strictly by read-only `verified 2015/16 development cohort` (`603` accepted `2015/16` fixtures: `398` `dev_train` Aug–Dec, `205` `dev_validation` Jan–Feb across EPL, La Liga, and Serie A; `260` spent Mar–May holdout fixtures permanently excluded).
   - **Verified Historical Name Mapping & ID Fallback Policy:** Player and team names are resolved **strictly via exact 1-to-1 composite-invariant matching** against authorized local `verified local v1.0 feature store` (`134/134` `FB`/`WB` exact matches with `0` ambiguity and `88/88` Jan–Feb quality cross-check parity; `58/60` unanimous club names with `0` conflicts). Internal StatsBomb integer IDs (`player_id`, `team_id`) are always preserved, and all unmatched records (e.g., `CB`-only players and `2` unmatched Serie A teams) fall back cleanly to `Player #<id>` / `Team #<id>`. Zero guessing and zero external fetching.
   - **Clarified Exposure Windows & Pitch Units:** Explicitly separates **Aug–Feb descriptive exposure** (`900+` min primary / `600+` min sensitivity across `603` fixtures) from **pre-January predictive eligibility** (`900+` / `600+` min in one team-role across `398` Aug–Dec train fixtures). All spatial pass-origin strata use exact **StatsBomb standardized `120 × 80` pitch units (yards)** (`start_x ∈ [0, 120]`, unsigned `start_width_dist = |y - 40| ∈ [0, 40]`).
   - **Descriptive CB Progression vs Prohibited CB Contextual M2:** Observed CB progression rates (`completed progressive passes / open-play passes`, `completed progressions / 90`, `team progression share`) are explicitly labeled **descriptive observed progression**, strictly distinct from prohibited CB contextual `M2` model predictions (`NO-GO`).
   - Zero is never treated as missing; team share is explicitly shown as `Undefined` when `team_progression = 0`.
2. **`RB/LB` Model-Level `M1` Contextual Pass Completion (`MODEL_LEVEL_CONTEXTUAL` — `CONDITIONAL GO`):**
   - Uses frozen `outputs/research/stage07dr/frozen_models/m1_rb_lb_frozen_model.json` (`Context-Only` `C=0.01` vs `Simple-Context` `C=10.0`, `Identity` calibration, `0.0` parity drift against Stage 07A-R/07D-R).
   - Displays model-level expected completion, actual vs expected (`O - E`), and contextual difficulty breakdowns (pitch zone, under pressure, counter-attack, home/away, league).
   - Mandatory external disclosure: replication confirmed on **non-pristine `Ligue 1 2015/16`** (`-0.005360` nats, `2.68×` MME, `41.1%` original quarantine), while pristine **`ISL 2021/22` was `WITHHELD`** at `37.27%` QA quarantine.
3. **`RB/LB` Model-Level `M2` Joint Completed Progression (`MODEL_LEVEL_CONTEXTUAL` — `CONDITIONAL GO`, Model Benchmark ONLY):**
   - Uses frozen `outputs/research/stage07dr/frozen_models/m2_rb_lb_frozen_model.json` (`Context-Only` `C=10.0` vs `Simple-Context` `C=0.1`, `lag_prog_pass_rate` permanently excluded, `Identity` calibration, `0.0` parity drift).
   - Explicitly defines `M2` as joint `P(completed AND progressive | observed open-play pass)` and distinguishes it from deferred `M3` (conditional completion given attempted progressive pass).
   - Preserves Holm-Bonferroni `m = 2` conservative `97.5%` CIs (`Ligue 1` `-0.001668` nats, both `97.5%` CIs `< 0`, MME met; `dev_validation 900m` `-0.001402` below `0.0015` MME).
   - **Individual `M2` player rankings are strictly prohibited.** Does NOT overturn Stage 02D-P's fullback progression-count `NO-GO`.
4. **Exploratory `CB` `M1` Contextual Expectations (`MODEL_LEVEL_CONTEXTUAL` — `CONDITIONAL GO` Exploratory):**
   - Uses frozen `outputs/research/stage07dr/frozen_models/m1_cb_frozen_model.json` (`Context-Only` `C=10.0` vs `Simple-Context` `C=10.0`, `Identity` calibration).
   - Carries a permanent **`Exploratory secondary generalization (non-confirmatory)`** badge everywhere `CB` contextual expectations appear (`Ligue 1` `-0.007501` nats).
   - **`CB` `M2` is `NO-GO`** (`dev 900m` `-0.000322`, `Ligue 1` `-0.000487`) and is NEVER promoted or shown in player workflows.
5. **Separate Descriptive-Only `RWB/LWB` (`DESCRIPTIVE_OBSERVATION` — `NO-GO` for Modeling):**
   - Physically separated tab/family with raw counts, minutes, pass completion, joint progression rate, and team share only (`0` contextual models, `0` EB diagnostics, `0` merging into `RB/LB`).
6. **Non-Ranking Exploratory `M1` EB Shrinkage & Uncertainty Diagnostics (`EXPLORATORY_UNCERTAINTY_DIAGNOSTIC` — Research Lab ONLY):**
   - Because `T1-H1b` is **`NO-GO`** on primary `900m` (`dev_validation` `+0.000122`, `Ligue 1` `-0.000032`) and split-half reliability is near-null (`RB/LB 450m`: `EB` $r = 0.145$, `ICC(2,1) = 0.146`), EB player diagnostics appear **only inside Research Lab**, sorted strictly by `player_id` (non-ranking), alongside:
     - Raw observed pass count `N` and role minutes,
     - Shrinkage weight $B_p = \hat{\tau}^2 I_p / (1 + \hat{\tau}^2 I_p)$ and Fisher information $I_p$,
     - Approximate conditional `95%` EB interval (`frozen dev_train tau2_hat`: `0.031013` `RB/LB`, `0.066907` `CB`),
     - Nested player-match dependence sensitivity `95%` interval (`tau2_player = 0.022951`, `tau2_pm = 0.053681` `RB/LB`; `tau2_player = 0.051405`, `tau2_pm = 0.118468` `CB`),
     - Prominent rank-width warning (`40.0 / 48` `RB/LB`, `57.0 / 72` `CB`; `0` players with `P(Top-10) >= 80%`).
7. **Manual Player Shortlisting Only (`DESCRIPTIVE_OBSERVATION`):**
   - Session-only in-memory React state (`0` `localStorage` keys, `0` `sessionStorage` keys, `0` automated scores, `0` automated ranking, `0` file export).

### 2.2 Strictly Prohibited Features (Zero Tolerance)
- Deterministic player rankings, Top-K leaderboards, or "best fullback/defender" claims (`NO-GO`).
- Individual `M2` player rankings or composite recruitment scores (`NO-GO`).
- Operational GMM clustering or unsupported role benchmark bands (`NO-GO` / excluded from v2.0).
- `M4` progression-share models (`WITHHELD / DEFERRED_UNTESTED`), `M3` and `M5` models (`DEFERRED`).
- `CB` `M2` contextual model display (`NO-GO`) or `RWB/LWB` contextual modeling (`NO-GO`).
- Claims of pristine independent external confirmation (`FALSE`).
- Causal ability, club-fit, transferability, market valuation, or validated recruitment-yield claims (`NO-GO`).
- New model fitting, hyperparameter tuning, recalibration, external fetches, synthetic player records, or ASA data integration.

---

## 3. Mandatory External Evaluation & Technical-Issue Disclosures

1. **Ligue 1 2015/16 (`222` Accepted Fixtures):** Explicitly disclosed everywhere external results appear as a **previously audited external same-season replication (`41.1%` original Stage 01G quarantine; `155 / 377` quarantined)** — **NOT a pristine independent test**. Unseen `league_id = '7'` mapped deterministically to the frozen **La Liga (`'11'`) OHE baseline** with zero refitting.
2. **ISL 2021/22 (`110` Regular Season + `5` Playoffs):** Formerly designated as the pristine prospective holdout; explicitly disclosed as **QA-accessed in Stage 07E-R and halted without scoring (`WITHHELD`)** because **`41 / 110` (`37.27%`)** Regular Season fixtures were quarantined, breaching the `30.0%` halt threshold (`0` outcomes scored; one-shot marker permanently consumed `2026-12-21T21:40:43.473196+00:00`). Because ISL was accessed for QA, it is **no longer an untouched/pristine dataset**.
3. **Known Technical Issue #1 — ISL Quarantine-Reason Logging Defect:** In frozen `frozen Stage 07D-R2 external adapter::extract_external_match_bundle`, the summary extractor read `audit.get("reasons", [])` instead of `audit.get("issues", [])`, recording empty lists `[]` in `frozen Stage 07E-R QA audit` while accurately enforcing the `41 / 110` quarantine count. **Per one-shot governance, frozen Stage 07D-R2/07E-R files are untouched and ISL is NOT reopened.**
4. **Known Technical Issue #2 — Obsolete Stage 07D-R2 Pre-Unlock Assertion:** Frozen `frozen Stage 07D-R2 pre-unlock guard test` line 376 asserts `assertFalse(Path("frozen Stage 07E-R evaluation archive").exists())`, which was valid only before Stage 07E-R unlock. That file is preserved byte-for-byte untouched (`SHA-256 cc93e13430d2...`). Raw `unittest discover` therefore yields `1` expected historical failure; phase-aware post-evaluation replacement checks live in `phase-aware post-evaluation integrity suite`.

---

## 4. Preserved ContextScout v1.0 Scientific Gates & Attribution

All v1.0 gates remain permanently unchanged and visible in Research Lab:
- Stage 03-P historical `RB/LB` pass completion (`2015/16` spent holdout): **`GO` (model-level only)**
- Stage 02D-P fullback progression count: **`NO-GO`**
- Stage 02B-P winger (`RW/LW`) contextual benchmark: **`NO-GO`**
- Operational GMM role clustering: **`NO-GO`**
- Original MSc recruitment validation: **`NO-GO`**
- Under-pressure & independent workload increments: **`UNCONFIRMED`**

**Attribution & Data Contributors:** All displayed v2.0 metrics derive exclusively from **StatsBomb Open Data** (visible credit and unmodified official StatsBomb positive lockup logo `statsbomb-logo.png`, SHA-256 `8ba5480785f0...`), with **Blangkon Football** circular branding (`blangkon-logo.png`). **American Soccer Analysis (ASA)** (`Data Source: American Soccer Analysis (ASA)`) is a **deferred research source** and contributes **zero records or metrics** to the displayed ContextScout v2.0 prototype.
