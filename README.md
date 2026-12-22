# ContextScout v2.0 — Uncertainty-Aware Football Passing Intelligence

Independent men's football statistical research prototype by **Muhammad Rauf** (*not affiliated with Estoril Praia SAD, KAA Gent, or any football club*).

ContextScout v2.0 is a **separate public portfolio release** building on [ContextScout v1.0](https://github.com/MRTRauf/ContextScout) ([live v1.0 deployment](https://contextscout-coral.vercel.app/)). ContextScout v1.0 remains permanently preserved and unmodified.

---

## What ContextScout v2.0 Demonstrates (and What It Explicitly Rejects)

ContextScout v2.0 evaluates whether strictly leakage-safe, target-player-excluded contextual models and Empirical Bayes (EB) hierarchical shrinkage improve out-of-sample open-play passing evaluation for men's fullbacks (`RB/LB` primary) and center backs (`CB` exploratory secondary), while keeping wingbacks (`RWB/LWB`) strictly descriptive and separate.

### Enforced Stage 07E-R Scientific Verdicts

| Research Surface | Scope | Stage 07E-R Verdict | Key Evidence & Mandatory Disclosure |
| --- | --- | --- | --- |
| **RB/LB `M1` Pass Completion** | Model-level contextual | **CONDITIONAL GO** | Replicated on non-pristine `Ligue 1 2015/16` (`ΔLL = -0.005360`, 95% player & date CIs `< 0`, `41.1%` original quarantine); `Identity` calibration retained |
| **RB/LB `M2` Joint Completed Progression** | Model-level benchmark **only** | **CONDITIONAL GO (Model only)** | `P(completed AND progressive | observed pass)` replicated on `Ligue 1 2015/16` (`ΔLL = -0.001668`, Holm `m=2` 97.5% CIs `< 0`). **Individual M2 player ranking is prohibited**; v1.0 Stage 02D-P progression-count `NO-GO` is unchanged |
| **CB `M1` Pass Completion** | Exploratory secondary | **CONDITIONAL GO (Exploratory)** | Non-confirmatory exploratory display (`ΔLL = -0.007501` on Ligue 1). **CB contextual M2 is NO-GO** and excluded (raw descriptive CB progression counts are shown separately) |
| **RWB/LWB Wingbacks** | Descriptive only | **NO-GO (0 models)** | Strictly separated (`4` players `>= 900m` Aug–Feb); zero contextual models or merging into RB/LB |
| **Individual Player Ranking (`T1-H1b`)** | Deterministic / Top-K ranking | **NO-GO** | Primary `900m` EB vs Unshrunk failed in dev (`+0.000122`) and Ligue 1 (`-0.000032`); split-half contextual reliability `r = 0.145`; nested player-match 95% rank widths span `40.0/48` (`RB/LB`) and `57.0/72` (`CB`); `0` players at `P(Top-10) >= 80%`. Shown strictly as non-ranking uncertainty diagnostics inside Research Lab |
| **ISL 2021/22 Prospective Holdout** | External prospective test | **WITHHELD** | Formerly designated as prospective holdout; accessed for QA in Stage 07E-R (no longer untouched) and halted before scoring (`41/110 = 37.27%` Regular Season quarantine `> 30.0%` halt limit; **`0` outcomes scored**) |
| **`M4`, `M3`, `M5`, ASA Track 2** | Deferred research | **WITHHELD / DEFERRED** | `M4` deferred (`99.7%–100.0%` shared team-match denominators); `M3`/`M5` deferred; ASA Track 2 deferred (**0 records displayed in v2.0**) |

---

## Verified Data Scope & Identity Mapping

- **Displayed Data Source:** **StatsBomb Open Data** (pinned revision `4b73468fc5b0f1950f9f66fada70ad3a4f9327cb`), `2015/16` men's Premier League, La Liga, and Serie A development cohort (`603` accepted fixtures: `398` Aug–Dec train + `205` Jan–Feb validation; `260` Mar–May fixtures permanently excluded).
- **Pitch Coordinates:** StatsBomb standardized `120 × 80` pitch units (yards): `start_x ∈ [0, 120]` and unsigned centerline distance `|y - 40| ∈ [0, 40]`.
- **Player-Family Records:** `965` observed records (`94` RB/LB, `124` CB, `4` RWB/LWB at Aug–Feb `900+` min descriptive; `48` RB/LB and `72` CB at Pre-Jan `900+` min predictive eligibility).
- **Verified Historical Identities:** `134/134` exact 1-to-1 historical FB/WB profiles (`0` collisions, `88/88` Jan–Feb quality parity) and `58/60` clubs resolved unanimously. StatsBomb integer IDs remain preserved internally; unmatched CBs and 2 Serie A teams (`Team #224`, `Team #239`) fall back cleanly to `Player #<id>` / `Team #<id>`.
- **Zero Raw Data / Zero Persistence:** This static build bundles only SHA-256-verified aggregate JSON snapshots (`/snapshots/v2/*.json`), zero raw event/lineup files, zero SQLite databases, zero external runtime network requests, and zero browser storage writes (`localStorage = 0`, `sessionStorage = 0`).

---

## Interface Previews

| Overview & Claim Contract | Player Explorer (RB/LB) |
| --- | --- |
| ![Overview](docs/screenshots/01-overview.png) | ![Player Explorer](docs/screenshots/02-player-explorer.png) |

| Calibration & Domain Shift | Non-Ranking M1 EB Uncertainty (Research Lab) |
| --- | --- |
| ![Calibration](docs/screenshots/03-calibration.png) | ![EB Uncertainty](docs/screenshots/04-eb-uncertainty.png) |

---

## Local Verification & Build

- **Node.js requirement:** `24.x` (configured for Vercel production deployment; local preflight verification also confirmed deterministic output against the locked `package-lock.json`).

```bash
npm ci
npm run verify
npm run build
npm run preview
```

`npm run verify` validates the pinned SHA-256 digest of `public/snapshots/v2/manifest.json` and the exact byte lengths and SHA-256 digests of `workspace.json` and `evidence.json`. The browser runtime re-verifies those same SHA-256 digests using Web Crypto (`crypto.subtle.digest`) before rendering.

---

## Licensing, Attribution & Governance

- **Source Code:** Licensed under the [MIT License](LICENSE) (Copyright © 2026 Muhammad Rauf; see also `public/project-source-license.txt` and `public/third-party-notices.txt`).
- **StatsBomb Open Data Attribution:** Displayed football data is derived solely from **StatsBomb Open Data** under owner-reported extended written authorization from the StatsBomb Data Team, with mandatory source credit and unmodified official StatsBomb positive lockup logo (`public/statsbomb-logo.png`). Original written authorization correspondence is retained privately by the project owner. Zero raw StatsBomb event/lineup files are redistributed.
- **Deferred Research Attribution:** **Data Source: American Soccer Analysis (ASA)** — covered by an owner-reported written permission supplement (original correspondence retained privately by the project owner), technically deferred in v2.0 and contributing **`0` records** to displayed metrics.
- **Branding:** Blangkon Football circular emblem (`public/blangkon-logo.png`, `public/favicon.png`) and StatsBomb brand marks remain distinct from the MIT source code license.
