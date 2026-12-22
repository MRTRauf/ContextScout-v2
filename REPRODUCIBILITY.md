# ContextScout v2.0 — Static Snapshot Reproducibility & Verification

This repository contains the sanitized static web release of **ContextScout v2.0**.

## 1. Snapshot Integrity Verification

Run the built-in digest check:

```bash
npm run verify
```

`verify-snapshot.mjs` verifies:
1. `public/snapshots/v2/manifest.json` matches the pinned `MANIFEST_SHA256` constant in `src/staticSnapshot.ts`.
2. `public/snapshots/v2/workspace.json` and `public/snapshots/v2/evidence.json` match the exact `bytes` and `sha256` entries recorded in `manifest.json`.
3. At runtime in the browser, `src/staticSnapshot.ts` repeats these Web Crypto SHA-256 checks and enforces scientific claim invariants (strict separation of `RB/LB`, exploratory `CB`, descriptive `RWB/LWB`; `individualRankingProhibited === true`; `isl.verdict === 'WITHHELD'`; `isl.currentlyPristine === false`; `ligue1.pristine === false`; `asaContributesToV2Display === false`) before rendering.

## 2. Deterministic Production Build

```bash
npm ci
npm run build
```

- `tsc -p tsconfig.build.json` verifies strict TypeScript compilation with zero warnings/errors.
- `vite build` produces a deterministic static bundle in `dist/` (`sourcemap: false`) with zero runtime dependencies on external APIs or databases.
- `npm run preview` serves `dist/` locally on `http://127.0.0.1:4174` with the exact security headers configured in `vercel.json`.

## 3. Data Provenance

- **Displayed data:** Derived exclusively from StatsBomb Open Data (pinned revision `4b73468fc5b0f1950f9f66fada70ad3a4f9327cb`), men's 2015/16 Premier League, La Liga, and Serie A development cohort (`603` accepted fixtures).
- **External research evidence:** Aggregate Stage 07E-R model-level metrics from `Ligue 1 2015/16` (`222/377` accepted, `41.1%` original quarantine, explicitly non-pristine replication) and QA halt summary for `ISL 2021/22` (`41/110 = 37.27%` quarantined `> 30.0%`, `0` outcomes scored, `WITHHELD`). Zero individual external player or match records are bundled.
- **Deferred source:** `Data Source: American Soccer Analysis (ASA)` is technically deferred and contributes `0` records to this application.
