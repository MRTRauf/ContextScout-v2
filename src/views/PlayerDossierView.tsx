import { useMemo } from 'react';
import { ClaimBadge, VerdictBadge } from '../components/ClaimBadge';
import { ZoneWidthHeatmap } from '../components/ZoneWidthHeatmap';
import { fmtNum, fmtPct, fmtPp } from '../format';
import type { V2PlayerProfile } from '../types';

interface PlayerDossierViewProps {
  player: V2PlayerProfile;
  familyPlayers: V2PlayerProfile[];
  shortlisted: boolean;
  onSelect: (id: string) => void;
  onCompare: (id: string) => void;
  onToggleShortlist: (id: string) => void;
  onOpenResearchLab: () => void;
}

function sortNeutral(list: V2PlayerProfile[]): V2PlayerProfile[] {
  return [...list].sort((a, b) => {
    const an = a.identitySource === 'v1_exact_verified' ? 0 : 1;
    const bn = b.identitySource === 'v1_exact_verified' ? 0 : 1;
    if (an !== bn) return an - bn;
    if (an === 0) return a.displayLabel.localeCompare(b.displayLabel) || a.playerId - b.playerId;
    return a.playerId - b.playerId;
  });
}

export function PlayerDossierView({
  player: p,
  familyPlayers,
  shortlisted,
  onSelect,
  onCompare,
  onToggleShortlist,
  onOpenResearchLab,
}: PlayerDossierViewProps) {
  const orderedOptions = useMemo(() => sortNeutral(familyPlayers), [familyPlayers]);

  const augFebLabel =
    p.eligibilityTier === 900
      ? 'Aug–Feb 900+ min (descriptive primary)'
      : p.eligibilityTier === 600
        ? 'Aug–Feb 600–899 min (descriptive sens.)'
        : 'Aug–Feb <600 min (low exposure)';

  const preJanLabel =
    p.isDescriptiveOnlyFamily
      ? 'Pre-Jan predictive: N/A (descriptive family)'
      : p.preJanEligibilityTier === 900
        ? 'Pre-Jan 900+ min (predictive primary)'
        : p.preJanEligibilityTier === 600
          ? 'Pre-Jan 600–899 min (predictive sens.)'
          : 'Pre-Jan <600 min (outside predictive 600m)';

  return (
    <>
      <div className="page-header">
        <div>
          <div className="v2-claim-row">
            <ClaimBadge category="DESCRIPTIVE_OBSERVATION" />
            {p.isExploratoryFamily && <VerdictBadge verdict="Exploratory CB M1 · CB M2 NO-GO" />}
            {p.isDescriptiveOnlyFamily && <VerdictBadge verdict="RWB/LWB Descriptive only" />}
          </div>
          <h1 className="page-title">Player Dossier</h1>
          <p className="page-subtitle">
            Historical 2015/16 development record separating Aug–Feb descriptive statistics from pre-January predictive
            eligibility and frozen Jan–Feb model-level expectations.
          </p>
        </div>
        <select
          aria-label="Select historical player"
          className="select"
          value={p.id}
          onChange={(e) => onSelect(e.target.value)}
        >
          {orderedOptions.map((x) => (
            <option key={x.id} value={x.id}>
              {x.displayLabel} · {x.teamLabel} ({x.league}, {fmtNum(x.minutes, 0)}m · #{x.playerId})
            </option>
          ))}
        </select>
      </div>

      <section className="historical-player-heading">
        <div className="v2-claim-row" style={{ marginBottom: 6 }}>
          <span className="tag tag-neutral">{p.roleFamily}</span>
          <span className="tag tag-neutral">{augFebLabel}</span>
          <span className="tag tag-neutral">{preJanLabel}</span>
          {p.teamCount > 1 && <span className="tag tag-amber">{p.teamCount} teams observed</span>}
        </div>
        <h2>{p.displayLabel}</h2>
        <p>
          {p.teamLabel} · {p.league} · StatsBomb ID #{p.playerId} (Team #{p.teamId})
          {p.identitySource === 'id_fallback' ? ' · ID fallback (no matched historical name)' : ''}
          <br />
          {fmtNum(p.minutes, 1)} Aug–Feb role mins ({fmtNum(p.trainMinutes, 1)}m Aug–Dec train ·{' '}
          {fmtNum(p.valMinutes, 1)}m Jan–Feb validation) across {p.matches} dev matches
        </p>
      </section>

      <div className="action-row" style={{ margin: 0 }}>
        <button type="button" className="btn" onClick={() => onCompare(p.id)}>
          Compare same-family player
        </button>
        <button type="button" className="btn btn-primary" onClick={() => onToggleShortlist(p.id)}>
          {shortlisted ? 'Remove from manual shortlist' : 'Add to manual shortlist'}
        </button>
        <button type="button" className="btn" onClick={onOpenResearchLab}>
          Inspect Research Lab uncertainty
        </button>
      </div>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Model-level M1 contextual pass completion (Jan–Feb)</h2>
              <p className="panel-desc">
                Jan–Feb validation observation compared against frozen Stage 07D-R Context-Only expectation (zero refit).
              </p>
            </div>
            {p.isDescriptiveOnlyFamily ? (
              <VerdictBadge verdict="Descriptive only" />
            ) : p.isExploratoryFamily ? (
              <VerdictBadge verdict="Exploratory CB M1" />
            ) : (
              <ClaimBadge category="MODEL_LEVEL_CONTEXTUAL" />
            )}
          </div>

          {p.isDescriptiveOnlyFamily ? (
            <div className="note-strip note-strip-red">
              <strong>RWB/LWB has zero contextual models:</strong> Wingbacks are kept strictly descriptive and separate
              from RB/LB.
            </div>
          ) : !p.m1Contextual ? (
            <div className="note-strip note-strip-amber">
              No Jan–Feb 2016 validation open-play passes observed for {p.displayLabel} in {p.roleFamily}.
            </div>
          ) : (
            <div className="stack-col">
              <div className="kpi-strip quality-strip">
                <div className="kpi-cell">
                  <div className="kpi-label">Observed (N={p.m1Contextual.valPasses})</div>
                  <div className="kpi-value">{fmtPct(p.m1Contextual.observedRate)}</div>
                </div>
                <div className="kpi-cell">
                  <div className="kpi-label">Context-Only Exp</div>
                  <div className="kpi-value">{fmtPct(p.m1Contextual.expectedContextOnly)}</div>
                </div>
                <div className="kpi-cell">
                  <div className="kpi-label">O − E (pp)</div>
                  <div className={`kpi-value ${p.m1Contextual.diffPp >= 0 ? 'pos-val' : 'neg-val'}`}>
                    {fmtPp(p.m1Contextual.diffPp)}
                  </div>
                </div>
              </div>

              <div className="table-wrap">
                <table className="data-table verdict-table">
                  <thead>
                    <tr>
                      <th scope="col">Jan–Feb stratum (120×80)</th>
                      <th scope="col" className="num">N</th>
                      <th scope="col" className="num">Obs.</th>
                      <th scope="col" className="num">Ctx Exp</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>All passes (Simple {fmtPct(p.m1Contextual.expectedSimple)})</strong></td>
                      <td className="num">{fmtNum(p.m1Contextual.valPasses)}</td>
                      <td className="num">{fmtPct(p.m1Contextual.observedRate)}</td>
                      <td className="num">{fmtPct(p.m1Contextual.expectedContextOnly)}</td>
                    </tr>
                    <tr>
                      <td>Under recorded pressure</td>
                      <td className="num">{fmtNum(p.m1Contextual.underPressure.passes)}</td>
                      <td className="num">{fmtPct(p.m1Contextual.underPressure.observedRate)}</td>
                      <td className="num">{fmtPct(p.m1Contextual.underPressure.expectedContextOnly)}</td>
                    </tr>
                    {p.m1Contextual.byThird.map((t) => (
                      <tr key={t.label}>
                        <td>{t.label}</td>
                        <td className="num">{fmtNum(t.passes)}</td>
                        <td className="num">{fmtPct(t.observedRate)}</td>
                        <td className="num">{fmtPct(t.expectedContextOnly)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="note-strip note-strip-amber">
                <strong>Non-ranking boundary:</strong> {p.m1Contextual.caveat} Inspect shrinkage weights and overlapping
                95% intervals in Research Lab.
              </div>
            </div>
          )}

          {p.roleFamily === 'RB/LB' && (
            <div className="note-strip" style={{ marginTop: 14 }}>
              <strong>M2 Progression Boundary:</strong> RB/LB M2 joint progression is authorized strictly as a
              model-level contextual benchmark (see Player Explorer &rarr; M2 model progression). Individual player M2
              rankings are prohibited.
            </div>
          )}

          {p.roleFamily === 'CB' && (
            <div className="note-strip note-strip-red" style={{ marginTop: 14 }}>
              <strong>CB Contextual M2 is NO-GO:</strong> Raw Aug–Feb CB progression counts below are descriptive
              observations only. CB contextual M2 model expectations failed validation and are excluded.
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Observed pass-origin zone &amp; width distribution</h2>
              <p className="panel-desc">Aug–Feb 2015/16 descriptive open-play pass locations and native positions.</p>
            </div>
            <ClaimBadge category="DESCRIPTIVE_OBSERVATION" label="Descriptive" />
          </div>
          <ZoneWidthHeatmap cells={p.zoneWidthGrid} />

          <div className="compact-metrics grid-2" style={{ marginTop: 14 }}>
            {Object.entries(p.nativePositionPassCounts).map(([pos, cnt]) => (
              <div key={pos}>
                <small>Native {pos} passes</small>
                <strong>{fmtNum(cnt)}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Complete descriptive measurements (Aug 2015–Feb 2016)</h2>
            <p className="panel-desc">
              Zero is distinct from missing; team progression share is explicitly reported as Undefined when on-pitch
              team progression equals zero.
            </p>
          </div>
          <ClaimBadge category="DESCRIPTIVE_OBSERVATION" label="Descriptive" />
        </div>
        <div className="grid-2">
          <dl className="metric-list">
            <dt>Observed open-play passes (Aug–Feb)</dt>
            <dd>{fmtNum(p.openPasses)}</dd>
            <dt>Completed open-play passes</dt>
            <dd>{fmtNum(p.completedPasses)}</dd>
            <dt>Observed pass completion rate (raw)</dt>
            <dd>{fmtPct(p.completionRate, 2)}</dd>
            <dt>Open-play passes per 90 mins</dt>
            <dd>{fmtNum(p.openPassesPer90, 2)}</dd>
            <dt>Under-pressure passes / completion</dt>
            <dd>
              {fmtNum(p.underPressurePasses)} ({fmtPct(p.underPressureCompletion, 1)})
            </dd>
            <dt>From-counter open-play passes</dt>
            <dd>{fmtNum(p.counterPasses)}</dd>
          </dl>
          <dl className="metric-list">
            <dt>Attempted / completed progressive passes (desc.)</dt>
            <dd>
              {fmtNum(p.attemptedProgression)} / {fmtNum(p.completedProgression)}
            </dd>
            <dt>Observed joint progression rate (descriptive)</dt>
            <dd>{fmtPct(p.jointProgressionRate, 2)}</dd>
            <dt>Completed progressions per 90 mins (desc.)</dt>
            <dd>{fmtNum(p.completedProgressionsPer90, 2)}</dd>
            <dt>On-pitch team progressions / player share</dt>
            <dd>
              {fmtNum(p.teamProgressionOnPitch)} ({fmtPct(p.teamProgressionShare, 2)})
            </dd>
            <dt>Prior team-excl. completion / opp. conceded</dt>
            <dd>
              {fmtPct(p.priorContextSummary.meanTeamExclCompletionRate, 1)} /{' '}
              {fmtPct(p.priorContextSummary.meanOppCompletionConcededRate, 1)}
            </dd>
            <dt>Possession-validated / withheld profiles</dt>
            <dd>
              {p.possessionValidatedProfiles} / {p.possessionWithheldProfiles}
            </dd>
          </dl>
        </div>
      </section>
    </>
  );
}
