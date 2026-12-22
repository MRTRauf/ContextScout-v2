import { useMemo, useState } from 'react';
import { ClaimBadge, VerdictBadge } from '../components/ClaimBadge';
import { ZoneWidthHeatmap } from '../components/ZoneWidthHeatmap';
import { fmtNum, fmtPct, fmtPp } from '../format';
import type { V2PlayerProfile } from '../types';

interface PlayerComparisonViewProps {
  familyPlayers: V2PlayerProfile[];
  reference: V2PlayerProfile;
  shortlistIds: Set<string>;
  onSelectReference: (id: string) => void;
  onToggleShortlist: (id: string) => void;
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

export function PlayerComparisonView({
  familyPlayers,
  reference,
  shortlistIds,
  onSelectReference,
  onToggleShortlist,
}: PlayerComparisonViewProps) {
  const [targetId, setTargetId] = useState('');
  const ordered = useMemo(() => sortNeutral(familyPlayers), [familyPlayers]);
  const a = reference;
  const b =
    ordered.find((p) => p.id === targetId && p.id !== a.id) ??
    ordered.find((p) => p.id !== a.id && p.eligibilityTier >= 900 && p.identitySource === 'v1_exact_verified') ??
    ordered.find((p) => p.id !== a.id && p.eligibilityTier >= 900) ??
    ordered.find((p) => p.id !== a.id);

  const rows: Array<{
    label: string;
    note: string;
    va: number | null;
    vb: number | null;
    max: number;
    fmt: (v: number | null) => string;
  }> = [
    {
      label: 'Aug–Feb role minutes',
      note: 'Observed on-pitch exposure',
      va: a.minutes,
      vb: b?.minutes ?? null,
      max: Math.max(900, a.minutes, b?.minutes ?? 0),
      fmt: (v) => fmtNum(v, 1),
    },
    {
      label: 'Open-play passes / 90',
      note: 'Aug–Feb passing volume',
      va: a.openPassesPer90,
      vb: b?.openPassesPer90 ?? null,
      max: Math.max(40, a.openPassesPer90 ?? 0, b?.openPassesPer90 ?? 0),
      fmt: (v) => fmtNum(v, 1),
    },
    {
      label: 'Observed pass completion',
      note: 'Aug–Feb raw completion %',
      va: a.completionRate,
      vb: b?.completionRate ?? null,
      max: 1.0,
      fmt: (v) => fmtPct(v, 1),
    },
    {
      label: 'Obs. joint prog. % (desc.)',
      note: 'Completed progressive / pass',
      va: a.jointProgressionRate,
      vb: b?.jointProgressionRate ?? null,
      max: Math.max(0.25, a.jointProgressionRate ?? 0, b?.jointProgressionRate ?? 0),
      fmt: (v) => fmtPct(v, 2),
    },
    {
      label: 'Team progression share',
      note: 'Undefined if team total = 0',
      va: a.teamProgressionShare,
      vb: b?.teamProgressionShare ?? null,
      max: Math.max(0.4, a.teamProgressionShare ?? 0, b?.teamProgressionShare ?? 0),
      fmt: (v) => fmtPct(v, 1),
    },
    {
      label: 'Under-pressure completion',
      note: 'Aug–Feb pressure rate',
      va: a.underPressureCompletion,
      vb: b?.underPressureCompletion ?? null,
      max: 1.0,
      fmt: (v) => fmtPct(v, 1),
    },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <div className="v2-claim-row">
            <ClaimBadge category="DESCRIPTIVE_OBSERVATION" />
            {a.isExploratoryFamily && <VerdictBadge verdict="Exploratory CB M1 · CB M2 NO-GO" />}
            {a.isDescriptiveOnlyFamily && <VerdictBadge verdict="RWB/LWB Descriptive only" />}
          </div>
          <h1 className="page-title">Player Comparison: {a.roleFamily}</h1>
          <p className="page-subtitle">
            Side-by-side descriptive comparison of two same-family 2015/16 records—zero rankings, zero clustering, and
            zero unsupported role bands.
          </p>
        </div>
      </div>

      <div className="grid-2">
        <div className="field-control">
          <label htmlFor="v2-comp-a">Player A ({a.roleFamily})</label>
          <select
            id="v2-comp-a"
            className="select"
            value={a.id}
            onChange={(e) => onSelectReference(e.target.value)}
          >
            {ordered.map((p) => (
              <option key={p.id} value={p.id}>
                {p.displayLabel} · {p.teamLabel} ({p.league}, {fmtNum(p.minutes, 0)}m · #{p.playerId})
              </option>
            ))}
          </select>
        </div>
        <div className="field-control">
          <label htmlFor="v2-comp-b">Player B ({a.roleFamily})</label>
          <select
            id="v2-comp-b"
            className="select"
            value={b?.id ?? ''}
            onChange={(e) => setTargetId(e.target.value)}
          >
            {ordered
              .filter((p) => p.id !== a.id)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayLabel} · {p.teamLabel} ({p.league}, {fmtNum(p.minutes, 0)}m · #{p.playerId})
                </option>
              ))}
          </select>
        </div>
      </div>

      {!b ? (
        <div className="empty-state">A second same-family record is unavailable.</div>
      ) : (
        <>
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Aligned descriptive comparison (Aug 2015–Feb 2016)</h2>
                <p className="panel-desc">
                  Left (mint): <strong>{a.displayLabel}</strong> ({a.teamLabel}, #{a.playerId}) · Right (blue):{' '}
                  <strong>{b.displayLabel}</strong> ({b.teamLabel}, #{b.playerId}).
                </p>
              </div>
              <span className="tag tag-neutral">Descriptive · No winner verdict</span>
            </div>

            <div className="butterfly-list">
              {rows.map((r) => {
                const wa = r.va !== null ? Math.min(100, Math.max(0, (r.va / r.max) * 100)) : 0;
                const wb = r.vb !== null ? Math.min(100, Math.max(0, (r.vb / r.max) * 100)) : 0;
                return (
                  <div key={r.label} className="butterfly-row">
                    <div className="butterfly-val-left">{r.fmt(r.va)}</div>
                    <div className="butterfly-track-left">
                      <div className="hbar-fill" style={{ width: `${wa}%`, background: '#00FFB5' }} />
                    </div>
                    <div className="butterfly-center">
                      {r.label}
                      <small>{r.note}</small>
                    </div>
                    <div className="butterfly-track-right">
                      <div className="hbar-fill" style={{ width: `${wb}%`, background: '#73B4EF' }} />
                    </div>
                    <div className="butterfly-val-right">{r.fmt(r.vb)}</div>
                  </div>
                );
              })}
            </div>
            {a.isExploratoryFamily && (
              <p className="panel-desc" style={{ marginTop: 12 }}>
                Note: Observed joint progression bars for CB reflect raw historical counts only; CB contextual M2 model
                predictions are NO-GO and excluded.
              </p>
            )}
          </section>

          {!a.isDescriptiveOnlyFamily && (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Jan–Feb M1 observed vs frozen model expectation</h2>
                  <p className="panel-desc">
                    Jan–Feb validation summary with explicit pass count N and pre-January eligibility status (non-ranking).
                  </p>
                </div>
                {a.isExploratoryFamily ? (
                  <VerdictBadge verdict="Exploratory CB M1" />
                ) : (
                  <ClaimBadge category="MODEL_LEVEL_CONTEXTUAL" />
                )}
              </div>
              <div className="grid-2">
                {[a, b].map((pl) => (
                  <div key={pl.id} className="context-col">
                    <div className="context-col-title">
                      {pl.displayLabel} · {pl.teamLabel} (#{pl.playerId})
                    </div>
                    {pl.m1Contextual ? (
                      <dl className="metric-list">
                        <dt>Pre-Jan predictive eligibility</dt>
                        <dd>{pl.preJanEligibilityTier ? `${pl.preJanEligibilityTier}+ mins` : '<600 mins'}</dd>
                        <dt>Jan–Feb pass count (N)</dt>
                        <dd>{fmtNum(pl.m1Contextual.valPasses)}</dd>
                        <dt>Observed completion</dt>
                        <dd>{fmtPct(pl.m1Contextual.observedRate, 2)}</dd>
                        <dt>Frozen Context-Only expected</dt>
                        <dd>{fmtPct(pl.m1Contextual.expectedContextOnly, 2)}</dd>
                        <dt>Observed − Expected</dt>
                        <dd className={pl.m1Contextual.diffPp >= 0 ? 'pos-val' : 'neg-val'}>
                          {fmtPp(pl.m1Contextual.diffPp)}
                        </dd>
                      </dl>
                    ) : (
                      <p className="panel-desc">No Jan–Feb validation passes observed.</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid-2">
            {[a, b].map((pl) => (
              <section key={pl.id} className="panel">
                <div className="panel-header">
                  <div>
                    <h2 className="panel-title">{pl.displayLabel}</h2>
                    <p className="panel-desc">
                      {pl.teamLabel} · {pl.league} · #{pl.playerId} · {fmtNum(pl.openPasses)} Aug–Feb passes
                    </p>
                  </div>
                  <button type="button" className="btn btn-sm" onClick={() => onToggleShortlist(pl.id)}>
                    {shortlistIds.has(pl.id) ? 'Remove shortlist' : 'Shortlist'}
                  </button>
                </div>
                <ZoneWidthHeatmap cells={pl.zoneWidthGrid} compact />
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
