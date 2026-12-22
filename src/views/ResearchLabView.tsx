import { useState } from 'react';
import { CalibrationSvg } from '../components/CalibrationSvg';
import { ClaimBadge, VerdictBadge } from '../components/ClaimBadge';
import { UncertaintyIntervalSvg } from '../components/UncertaintyIntervalSvg';
import { fmtCi, fmtDeltaLl, fmtNum, fmtPct, fmtPp } from '../format';
import type { V2Evidence, V2Workspace } from '../types';

type LabSection = 'verdict' | 'datasets' | 'models' | 'uncertainty' | 'governance';

export function ResearchLabView({ evidence: ev, workspace }: { evidence: V2Evidence; workspace?: V2Workspace }) {
  const [section, setSection] = useState<LabSection>('verdict');
  const [modelFamily, setModelFamily] = useState<'RB/LB' | 'CB'>('RB/LB');
  const [ebFamily, setEbFamily] = useState<'RB/LB' | 'CB'>('RB/LB');
  const [calView, setCalView] = useState<'dev_m1' | 'l1_m1' | 'l1_m2'>('l1_m1');

  const ext = ev.externalEvaluation;
  const ebData = ev.exploratoryEbDiagnostics.families[ebFamily];
  const relRb = ev.reliabilityAndDependence['RB/LB'];
  const relCb = ev.reliabilityAndDependence['CB'];
  const idAudit = workspace?.dataSource.identityMappingAudit;

  const activeCal =
    calView === 'dev_m1'
      ? ev.calibration.devValidation.M1_RB_LB_ContextOnly
      : calView === 'l1_m1'
        ? ev.calibration.ligue1ExternalReplication.M1_RB_LB_ContextOnly
        : ev.calibration.ligue1ExternalReplication.M2_RB_LB_ContextOnly;

  return (
    <>
      <div className="page-header">
        <div>
          <div className="v2-claim-row">
            <ClaimBadge category="MODEL_LEVEL_CONTEXTUAL" label="Stage 07A-R → 07E-R Evidence" />
            <span className="tag tag-amber">No pristine confirmation achieved</span>
          </div>
          <h1 className="page-title">Research Lab &amp; Uncertainty Diagnostics</h1>
          <p className="page-subtitle">
            Frozen scientific verdicts, external replication &amp; ISL QA-halt disclosures, model comparisons,
            calibration curves, non-ranking M1 Empirical Bayes diagnostics, and governance audit trail.
          </p>
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label="Research Lab sections">
        {(
          [
            ['verdict', 'Scientific verdict'],
            ['datasets', 'Datasets & external QA'],
            ['models', 'Models & calibration'],
            ['uncertainty', 'Exploratory M1 EB uncertainty'],
            ['governance', 'Limits, issues & audit'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={section === id}
            className={`subtab ${section === id ? 'active' : ''}`}
            onClick={() => setSection(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {section === 'verdict' && (
        <>
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Stage 07E-R Scientific Verdict &amp; Product Claim Contract</h2>
                <p className="panel-desc">
                  Authoritative verdicts from the frozen Stage 07E-R scientific verdict{' '}
                  (Protocol v{ev.scientificVerdict.protocol_version}).
                </p>
              </div>
              <span className="tag tag-neutral">Contract {ev.claimContract.contract_version}</span>
            </div>

            <div className="table-wrap">
              <table className="data-table verdict-table">
                <thead>
                  <tr>
                    <th scope="col">Claim / research surface</th>
                    <th scope="col">Claim category</th>
                    <th scope="col">Stage 07E-R verdict</th>
                    <th scope="col">Permitted in v2.0?</th>
                    <th scope="col">Mandatory boundary / rationale</th>
                  </tr>
                </thead>
                <tbody>
                  {ev.claimContract.feature_permissions.map((fp) => (
                    <tr key={fp.claim_id}>
                      <td><strong>{fp.title}</strong></td>
                      <td><ClaimBadge category={fp.category} /></td>
                      <td><VerdictBadge verdict={fp.stage07er_verdict} /></td>
                      <td>
                        <span className={`tag ${fp.permitted ? 'tag-go' : 'tag-nogo'}`}>
                          {fp.permitted ? 'Permitted (bounded)' : 'Not permitted'}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                        {fp.mandatory_disclosures[0]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Preserved ContextScout v1.0 Scientific Gates (Unchanged)</h2>
                <p className="panel-desc">
                  All historical v1.0 gates remain permanently intact alongside v2.0 research outcomes.
                </p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table verdict-table">
                <thead>
                  <tr>
                    <th scope="col">Preserved v1.0 gate</th>
                    <th scope="col" className="num">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(ev.scientificVerdict.preserved_v1_scientific_gates).map(([k, v]) => (
                    <tr key={k}>
                      <td><strong>{k.replaceAll('_', ' ')}</strong></td>
                      <td className="num"><VerdictBadge verdict={v} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {section === 'datasets' && (
        <>
          <div className="v2-disclosure-grid">
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Ligue 1 2015/16 — Non-Pristine External Replication</h2>
                  <p className="panel-desc">Previously audited in Stage 01G; explicitly NOT an unseen holdout.</p>
                </div>
                <VerdictBadge verdict="REPLICATION (NOT PRISTINE)" />
              </div>
              <div className="note-strip note-strip-amber" style={{ marginBottom: 12 }}>
                <strong>Original quarantine disclosure:</strong> {ext.ligue1.acceptedFixtures} accepted of{' '}
                {ext.ligue1.cataloguedFixtures} catalogued fixtures (<strong>{ext.ligue1.originalQuarantineRatePct}%</strong>{' '}
                original Stage 01G quarantine).
              </div>
              <dl className="metric-list">
                <dt>Profiling / scoring split (cutoff 2016-03-01)</dt>
                <dd>{ext.ligue1.profilingFixtures} pre-March / {ext.ligue1.scoringFixtures} Mar–May</dd>
                <dt>Extracted role profiles / open-play passes</dt>
                <dd>{fmtNum(ext.ligue1.profilesExtracted)} / {fmtNum(ext.ligue1.passesExtracted)}</dd>
                <dt>Unseen-league zero-refit encoding</dt>
                <dd style={{ fontSize: 12 }}>{ext.ligue1.unseenLeagueEncoding}</dd>
                <dt>RWB/LWB descriptive passes (0 models)</dt>
                <dd>
                  {fmtNum(ext.ligue1.rwbLwbDescriptive.open_play_passes)} (M1{' '}
                  {fmtPct(ext.ligue1.rwbLwbDescriptive.m1_completion_rate, 2)} · M2{' '}
                  {fmtPct(ext.ligue1.rwbLwbDescriptive.m2_joint_progression_rate, 2)})
                </dd>
                <dt>One-shot marker consumed (UTC)</dt>
                <dd className="hash-mono" style={{ fontSize: 11.5 }}>{ext.ligue1.consumedMarkerUtc}</dd>
              </dl>
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">ISL 2021/22 — QA-Accessed &amp; Halted (WITHHELD)</h2>
                  <p className="panel-desc">
                    Formerly designated as prospective holdout; accessed for QA in Stage 07E-R (no longer untouched) and
                    halted before scoring.
                  </p>
                </div>
                <VerdictBadge verdict="WITHHELD" />
              </div>
              <div className="note-strip note-strip-red" style={{ marginBottom: 12 }}>
                <strong>Quarantine halt triggered:</strong> {ext.isl.regularSeasonQuarantined}/{ext.isl.regularSeasonTotal}{' '}
                (<strong>{ext.isl.quarantineRatePct.toFixed(2)}%</strong>) Regular Season fixtures quarantined, breaching
                the preregistered <strong>{ext.isl.haltThresholdPct.toFixed(1)}%</strong> halt limit.{' '}
                <strong>Zero ISL outcomes were scored</strong> and the consumed one-shot marker is permanently preserved.
              </div>
              <dl className="metric-list">
                <dt>Current status</dt>
                <dd>QA-accessed &amp; halted (not untouched)</dd>
                <dt>Regular Season accepted / quarantined</dt>
                <dd>{ext.isl.regularSeasonAccepted} / {ext.isl.regularSeasonQuarantined} ({ext.isl.quarantineRatePct.toFixed(2)}%)</dd>
                <dt>Playoffs accepted / quarantined (separated)</dt>
                <dd>{ext.isl.playoffsAccepted} / {ext.isl.playoffsQuarantined}</dd>
                <dt>ISL model outcomes scored</dt>
                <dd>0 (HALTED)</dd>
                <dt>One-shot marker consumed (UTC)</dt>
                <dd className="hash-mono" style={{ fontSize: 11.5 }}>{ext.isl.consumedMarkerUtc}</dd>
              </dl>
              <div className="note-strip note-strip-amber" style={{ marginTop: 12 }}>
                <strong>Documented QA logging defect:</strong> {ext.isl.loggingDefectNote}
              </div>
            </section>
          </div>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Withheld / Deferred Research Branches (M4, M3, M5, ASA Track 2)</h2>
                <p className="panel-desc">
                  Displayed v2.0 metrics use StatsBomb Open Data exclusively. Deferred research sources contribute zero
                  data to this interface.
                </p>
              </div>
              <ClaimBadge category="WITHHELD_OR_DEFERRED_RESEARCH" />
            </div>
            <div className="stack-col" style={{ gap: 10 }}>
              <div className="note-strip">
                <strong>M4 Conditional Progression Share ({ev.m4DeferralAudit.verdict}):</strong>{' '}
                {ev.m4DeferralAudit.deferralRationale} {ev.m4DeferralAudit.multiplicityRule}
              </div>
              <div className="note-strip">
                <strong>M3 &amp; M5 (Deferred since Stage 06B-R2):</strong> M3 (conditional completion given attempted
                progressive pass) and M5 (progressive carries &amp; final-third entries) remain deferred.
              </div>
              <div className="note-strip note-strip-amber">
                <strong>{ev.governance.asaAttributionText} — Deferred Research Source (0 records in v2.0 display):</strong>{' '}
                {ev.governance.asaPermissionSupplementNote}
              </div>
            </div>
          </section>
        </>
      )}

      {section === 'models' && (
        <>
          <section className="panel">
            <div className="panel-header">
              <div>
                <div className="v2-claim-row">
                  <ClaimBadge category="MODEL_LEVEL_CONTEXTUAL" />
                  {modelFamily === 'CB' && <VerdictBadge verdict="Exploratory secondary generalization" />}
                </div>
                <h2 className="panel-title">M1 6-Tier Comparator Ladder ({modelFamily})</h2>
                <p className="panel-desc">
                  Development validation (205 fixtures) and Ligue 1 2015/16 non-pristine replication (post-cutoff 63
                  fixtures). Primary 900m T1-H1b failed: EB vs Unshrunk is +0.000122 (dev) and -0.000032 (Ligue 1, CIs
                  cross zero).
                </p>
              </div>
              <div className="scope-switcher" role="group" aria-label="Model comparison family">
                {(['RB/LB', 'CB'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`scope-btn ${modelFamily === f ? 'active' : ''}`}
                    onClick={() => setModelFamily(f)}
                  >
                    {f === 'CB' ? 'CB (Exploratory)' : 'RB/LB (Primary)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: 14 }}>Dev validation — Pre-Jan 900m predictive cohort</h3>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Model tier</th>
                        <th scope="col" className="num">Log loss</th>
                        <th scope="col" className="num">Brier</th>
                        <th scope="col" className="num">ECE-10</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ev.m1SixTierLadder.devValidation[modelFamily].eligible_900.map((r) => (
                        <tr key={r.model}>
                          <td><strong>{r.model}</strong></td>
                          <td className="num">{r.logLoss.toFixed(6)}</td>
                          <td className="num">{r.brier.toFixed(6)}</td>
                          <td className="num">{r.ece10.toFixed(5)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: 14 }}>Ligue 1 replication (NOT pristine) — Post-cutoff 900m</h3>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Model tier</th>
                        <th scope="col" className="num">Log loss</th>
                        <th scope="col" className="num">Brier</th>
                        <th scope="col" className="num">CITL diff</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ev.m1SixTierLadder.ligue1PostCutoff[modelFamily].eligible_900.map((r) => (
                        <tr key={r.model}>
                          <td><strong>{r.model}</strong></td>
                          <td className="num">{r.logLoss.toFixed(6)}</td>
                          <td className="num">{r.brier.toFixed(6)}</td>
                          <td className="num">{fmtDeltaLl(r.citlDiff, 5)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <div className="v2-claim-row">
                  <ClaimBadge category="MODEL_LEVEL_CONTEXTUAL" />
                  <span className="tag tag-nogo">Individual M2 ranking prohibited</span>
                </div>
                <h2 className="panel-title">M1 &amp; M2 Full-Season Ligue 1 Replication Summary (Holm m=2 for M2)</h2>
                <p className="panel-desc">{ev.m2ModelComparison.distinctionNote}</p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table verdict-table">
                <thead>
                  <tr>
                    <th scope="col">Metric &amp; Family</th>
                    <th scope="col" className="num">Passes (N)</th>
                    <th scope="col" className="num">Simple LL</th>
                    <th scope="col" className="num">Context-Only LL</th>
                    <th scope="col" className="num">Delta LL</th>
                    <th scope="col" className="num">Player CI</th>
                    <th scope="col" className="num">Date CI</th>
                    <th scope="col">Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {(['RB/LB', 'CB'] as const).map((fam) => {
                    const m1 = ev.m1Ligue1FullSeason[fam];
                    return (
                      <tr key={`m1-${fam}`}>
                        <td><strong>M1 {fam} {fam === 'CB' ? '(Expl.)' : '(Primary)'}</strong></td>
                        <td className="num">{fmtNum(m1.passes)}</td>
                        <td className="num">{m1.simpleLogLoss.toFixed(6)}</td>
                        <td className="num">{m1.contextOnlyLogLoss.toFixed(6)}</td>
                        <td className="num pos-val">{fmtDeltaLl(m1.deltaLogLoss)}</td>
                        <td className="num">{fmtCi(m1.playerCi95, 5)} (95%)</td>
                        <td className="num">{fmtCi(m1.dateCi95, 5)} (95%)</td>
                        <td><VerdictBadge verdict={fam === 'CB' ? `${m1.verdict} (Expl.)` : m1.verdict} /></td>
                      </tr>
                    );
                  })}
                  {(['RB/LB', 'CB'] as const).map((fam) => {
                    const m2 = ev.m2ModelComparison.ligue1FullSeason[fam];
                    return (
                      <tr key={`m2-${fam}`}>
                        <td><strong>M2 {fam} {fam === 'CB' ? '(Expl.)' : '(Model only)'}</strong></td>
                        <td className="num">{fmtNum(m2.passes)}</td>
                        <td className="num">{m2.simpleLogLoss.toFixed(6)}</td>
                        <td className="num">{m2.contextOnlyLogLoss.toFixed(6)}</td>
                        <td className={`num ${m2.verdict.includes('GO') && !m2.verdict.includes('NO-GO') ? 'pos-val' : ''}`}>
                          {fmtDeltaLl(m2.deltaLogLoss)}
                        </td>
                        <td className="num">{fmtCi(m2.playerHolmCi975, 5)} (97.5%)</td>
                        <td className="num">{fmtCi(m2.dateHolmCi975, 5)} (97.5%)</td>
                        <td><VerdictBadge verdict={m2.verdict} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Calibration &amp; Zero-Shot Domain Shift Diagnostics</h2>
                <p className="panel-desc">{ev.calibration.identityRetentionRule}</p>
              </div>
              <div className="scope-switcher" role="group" aria-label="Calibration plot view">
                <button
                  type="button"
                  className={`scope-btn ${calView === 'dev_m1' ? 'active' : ''}`}
                  onClick={() => setCalView('dev_m1')}
                >
                  Dev M1 RB/LB
                </button>
                <button
                  type="button"
                  className={`scope-btn ${calView === 'l1_m1' ? 'active' : ''}`}
                  onClick={() => setCalView('l1_m1')}
                >
                  Ligue 1 M1 RB/LB
                </button>
                <button
                  type="button"
                  className={`scope-btn ${calView === 'l1_m2' ? 'active' : ''}`}
                  onClick={() => setCalView('l1_m2')}
                >
                  Ligue 1 M2 RB/LB
                </button>
              </div>
            </div>

            <div className="grid-12">
              <CalibrationSvg
                bins={activeCal.bins}
                title={`Calibration reliability curve (${calView})`}
                domainMin={calView === 'l1_m2' ? 0.0 : 0.45}
                domainMax={calView === 'l1_m2' ? 0.35 : 1.0}
                xLabel={calView === 'l1_m2' ? 'Mean Predicted Joint Progression Probability (%)' : 'Mean Predicted Pass Completion Probability (%)'}
                yLabel={calView === 'l1_m2' ? 'Observed Joint Progression Rate (%)' : 'Observed Pass Completion Rate (%)'}
              />
              <div className="stack-col" style={{ gap: 10 }}>
                <div className="context-col">
                  <div className="context-col-title">Calibration metrics ({calView.replace('_', ' ').toUpperCase()})</div>
                  <dl className="metric-list">
                    <dt>Observed mean</dt>
                    <dd>{fmtPct(activeCal.observed_mean, 2)}</dd>
                    <dt>Predicted mean</dt>
                    <dd>{fmtPct(activeCal.predicted_mean, 2)}</dd>
                    <dt>CITL diff (Obs − Pred)</dt>
                    <dd>{fmtDeltaLl(activeCal.calibration_in_the_large_diff, 5)}</dd>
                    <dt>ECE (fixed / 10 bins)</dt>
                    <dd>
                      {activeCal.ece_fixed_bins.toFixed(5)} / {activeCal.ece_10_bins.toFixed(5)}
                    </dd>
                    <dt>Calibration slope</dt>
                    <dd>{activeCal.calibration_slope !== null ? activeCal.calibration_slope.toFixed(4) : '—'}</dd>
                  </dl>
                </div>
                <div className="note-strip note-strip-amber">
                  <strong>Zero-shot domain shift disclosure:</strong> On unseen Ligue 1 (mapped to frozen La Liga
                  &apos;11&apos; baseline), Context-Only cut M1 RB/LB CITL from +0.01755 (Simple) to -0.00561, while
                  slope steepening (1.3629) reflects cross-league shift under zero-shot transfer.
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {section === 'uncertainty' && (
        <>
          <div className="note-strip note-strip-red">
            <strong>Exploratory Uncertainty Diagnostic ONLY (Ranking Prohibited):</strong>{' '}
            {ev.exploratoryEbDiagnostics.warningBanner}
          </div>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Stage 07B-R Split-Half Reliability, Overdispersion &amp; Rank Instability</h2>
                <p className="panel-desc">
                  Empirical evidence explaining why deterministic player ranking failed validation (NO-GO) despite EB
                  reducing player H1&rarr;H2 MSE.
                </p>
              </div>
              <ClaimBadge category="EXPLORATORY_UNCERTAINTY_DIAGNOSTIC" />
            </div>
            <div className="table-wrap">
              <table className="data-table verdict-table">
                <thead>
                  <tr>
                    <th scope="col">Family</th>
                    <th scope="col" className="num">450m matched</th>
                    <th scope="col" className="num">EB H1–H2 r / ICC</th>
                    <th scope="col" className="num">MSE delta (EB−Unsh)</th>
                    <th scope="col" className="num">Overdisp. φ</th>
                    <th scope="col" className="num">Nested var. drop</th>
                    <th scope="col" className="num">Nested rank 95% width</th>
                    <th scope="col" className="num">P(Top-10)&ge;80%</th>
                  </tr>
                </thead>
                <tbody>
                  {([
                    ['RB/LB (Primary)', relRb],
                    ['CB (Exploratory)', relCb],
                  ] as const).map(([label, r]) => (
                    <tr key={label}>
                      <td><strong>{label}</strong></td>
                      <td className="num">{r.matchedPlayers450m}</td>
                      <td className="num">{r.ebPearsonR.toFixed(3)} / {r.ebIcc21.toFixed(3)}</td>
                      <td className="num pos-val">{r.h1ToH2MseDeltaEbVsUnshrunk.toFixed(4)}</td>
                      <td className="num neg-val">{r.overdispersionPhi.toFixed(3)}</td>
                      <td className="num">{r.nestedPlayerVarianceDropPct.toFixed(1)}%</td>
                      <td className="num neg-val">
                        {r.nestedRankWidthMedian.toFixed(1)} / {r.prospectiveRankCohortN}
                      </td>
                      <td className="num neg-val">{r.playersPTop10Ge80PctNested}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <div className="v2-claim-row">
                  <ClaimBadge category="EXPLORATORY_UNCERTAINTY_DIAGNOSTIC" />
                  {ebFamily === 'CB' && <VerdictBadge verdict="Exploratory CB" />}
                </div>
                <h2 className="panel-title">
                  Non-Ranking Exploratory M1 EB Shrinkage &amp; Uncertainty Intervals ({ebFamily}, n={ebData.playerCount})
                </h2>
                <p className="panel-desc">
                  Pre-January 900+ min cohort (frozen dev_train &tau;&sup2; = {ebData.frozenTau2Hat.toFixed(6)}; nested
                  &tau;&sup2;_player = {ebData.nestedTau2PlayerHat.toFixed(6)}, &tau;&sup2;_pm ={' '}
                  {ebData.nestedTau2PlayerMatchHat.toFixed(6)}). Zero falls inside the conditional 95% CI for{' '}
                  <strong>{ebData.zeroInsideCondCiCount}/{ebData.playerCount}</strong> players and inside the nested
                  player-match 95% CI for <strong>{ebData.zeroInsideNestedCiCount}/{ebData.playerCount}</strong> players.
                </p>
              </div>
              <div className="scope-switcher" role="group" aria-label="EB diagnostic family">
                {(['RB/LB', 'CB'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`scope-btn ${ebFamily === f ? 'active' : ''}`}
                    onClick={() => setEbFamily(f)}
                  >
                    {f === 'CB' ? 'CB (Exploratory, 72)' : 'RB/LB (Primary, 48)'}
                  </button>
                ))}
              </div>
            </div>

            <UncertaintyIntervalSvg
              players={ebData.players}
              familyLabel={ebFamily === 'CB' ? 'CB (Exploratory)' : 'RB/LB (Primary)'}
            />

            <p className="panel-desc" style={{ margin: '10px 0 12px' }}>
              Complete non-ranking table of all {ebData.playerCount} pre-January 900+ min players ordered strictly by
              ascending StatsBomb Player ID (never sorted by rank or residual).
            </p>

            <div className="table-wrap historical-longlist">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Player / Club (ordered by Player ID)</th>
                    <th scope="col" className="num">Pre-Jan mins</th>
                    <th scope="col" className="num">Passes (N)</th>
                    <th scope="col" className="num">Shrinkage B_p</th>
                    <th scope="col" className="num">Raw O−E</th>
                    <th scope="col" className="num">EB log-odds</th>
                    <th scope="col" className="num">Cond. 95% CI</th>
                    <th scope="col" className="num">Nested PM 95% CI</th>
                  </tr>
                </thead>
                <tbody>
                  {ebData.players.map((p) => (
                    <tr key={p.playerId}>
                      <td>
                        <strong>{p.displayLabel}</strong>
                        <div className="panel-desc" style={{ margin: 0, fontSize: 12 }}>
                          {p.teamLabel} · {p.league} · ID #{p.playerId}
                        </div>
                      </td>
                      <td className="num">{fmtNum(p.roleMinutes, 1)}</td>
                      <td className="num">{fmtNum(p.passesN)}</td>
                      <td className="num">{p.shrinkageWeightBp.toFixed(3)}</td>
                      <td className="num">{fmtPp(p.rawResidualPp)}</td>
                      <td className="num">{fmtDeltaLl(p.ebLogOdds, 3)}</td>
                      <td className="num">{fmtCi(p.condCi95, 3)}</td>
                      <td className="num">{fmtCi(p.nestedCi95, 3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {section === 'governance' && (
        <>
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Known Technical Issues (Preserved Without Altering Frozen Files)</h2>
                <p className="panel-desc">
                  Documented transparently while keeping all Stage 07D-R2 and Stage 07E-R scientific artifacts
                  byte-for-byte untouched.
                </p>
              </div>
              <span className="tag tag-amber">2 documented issues</span>
            </div>
            <div className="stack-col" style={{ gap: 12 }}>
              {Object.entries(ev.knownTechnicalIssues).map(([key, issue]) => (
                <div key={key} className="note-strip note-strip-amber">
                  <strong>{key.replaceAll('_', ' ')} ({issue.frozen_file}):</strong> {issue.description}{' '}
                  <em>Resolution:</em> {issue.resolution_in_stage08bp}
                </div>
              ))}
            </div>
          </section>

          {idAudit && (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Verified Identity Mapping &amp; Pitch Coordinate Provenance</h2>
                  <p className="panel-desc">
                    Historical player and club names are resolved strictly via exact 9-field 1-to-1 invariant matching
                    against the verified 2015/16 historical cohort. Unmatched records fall back to StatsBomb IDs.
                  </p>
                </div>
                <span className="tag tag-go">Zero guessed names</span>
              </div>
              <div className="grid-2">
                <dl className="metric-list">
                  <dt>Exact v1.0 FB/WB 1-to-1 matches</dt>
                  <dd>{idAudit.exactFbWbMatched} / {idAudit.v1FbWbProfilesTotal} (0 ambiguous)</dd>
                  <dt>Jan–Feb quality cross-check parity</dt>
                  <dd>{idAudit.qualityCrossChecked} / {idAudit.qualityCrossChecked} (0 mismatches)</dd>
                  <dt>Verified unique player names resolved</dt>
                  <dd>{idAudit.uniqueMatchedPlayers} (unmatched use Player #ID)</dd>
                </dl>
                <dl className="metric-list">
                  <dt>Verified club names resolved</dt>
                  <dd>{idAudit.matchedTeams} / {idAudit.totalV2Teams} unanimous (0 conflicts)</dd>
                  <dt>Unmatched club ID fallbacks</dt>
                  <dd>Team #{idAudit.unmatchedTeamIds.join(', Team #')}</dd>
                  <dt>Pitch coordinate units</dt>
                  <dd>{workspace?.dataSource.pitchCoordinateUnits}</dd>
                </dl>
              </div>
            </section>
          )}

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Protected Artifact Audit Trail &amp; Governance Status</h2>
                <p className="panel-desc">
                  Verified fail-closed via SHA-256 static snapshot checks before rendering. Zero external runtime fetches
                  and zero raw event/lineup redistribution.
                </p>
              </div>
              <span className="tag tag-go">
                {ev.governance.protectedArtifactsVerified.all_verified ? 'All hashes verified' : 'Check failed'}
              </span>
            </div>
            <div className="grid-2">
              <dl className="metric-list">
                <dt>Protected v1.0 &rarr; Stage 07D-R2 files</dt>
                <dd>{ev.governance.protectedArtifactsVerified.prior_protected_41_count} / 41 untouched</dd>
                <dt>Stage 07E-R outputs &amp; consumed markers</dt>
                <dd>{ev.governance.protectedArtifactsVerified.stage07er_verified_count} / 9 untouched</dd>
                <dt>Historical QA archive files (Stage 05A-P)</dt>
                <dd>{ev.governance.protectedArtifactsVerified.historical_qa_verified_count} / 60 untouched</dd>
                <dt>v1.0 public-source release files (Stage 05E-P)</dt>
                <dd>{ev.governance.protectedArtifactsVerified.v1_release_source_verified_count} / 50 untouched</dd>
                <dt>Runtime data mode &amp; raw redistribution</dt>
                <dd>Static verified snapshot only · 0 raw event files</dd>
              </dl>
              <div className="stack-col" style={{ gap: 8 }}>
                <div className="note-strip">
                  <strong>StatsBomb Open Data (sole displayed dataset):</strong> {ev.governance.statsbombCredit}.{' '}
                  {ev.governance.statsbombExtendedAuthNote}
                </div>
                <div className="note-strip">
                  <strong>{ev.governance.asaAttributionText} (deferred, 0 records displayed):</strong>{' '}
                  {ev.governance.asaPermissionSupplementNote}
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
}
