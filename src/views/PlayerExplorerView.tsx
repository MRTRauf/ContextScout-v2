import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { ClaimBadge, VerdictBadge } from '../components/ClaimBadge';
import { ZoneWidthHeatmap } from '../components/ZoneWidthHeatmap';
import { fmtDeltaLl, fmtNum, fmtPct, fmtPp } from '../format';
import type { V2PlayerProfile, V2RoleFamily, V2Workspace } from '../types';

interface PlayerExplorerViewProps {
  workspace: V2Workspace;
  family: V2RoleFamily;
  selectedId: string;
  shortlistIds: Set<string>;
  onSelect: (id: string) => void;
  onInspect: (id: string) => void;
  onCompare: (id: string) => void;
  onToggleShortlist: (id: string) => void;
  onOpenResearchLab: () => void;
}

type ExplorerSubView = 'players' | 'm1_benchmark' | 'm2_benchmark';
type ExposureFilter = 'augfeb_900' | 'augfeb_600' | 'prejan_900' | 'all';
type NeutralSort = 'name' | 'playerId' | 'minutes' | 'openPasses' | 'completionRate' | 'jointProgressionRate';

export function PlayerExplorerView({
  workspace,
  family,
  selectedId,
  shortlistIds,
  onSelect,
  onInspect,
  onCompare,
  onToggleShortlist,
  onOpenResearchLab,
}: PlayerExplorerViewProps) {
  const [subView, setSubView] = useState<ExplorerSubView>('players');
  const [query, setQuery] = useState('');
  const [league, setLeague] = useState('all');
  const [exposure, setExposure] = useState<ExposureFilter>(family === 'RWB/LWB' ? 'all' : 'augfeb_900');
  const [sortBy, setSortBy] = useState<NeutralSort>('name');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const familyMeta = workspace.families[family];
  const famCounts = workspace.familyCounts[family];
  const familyProfiles = useMemo(
    () => workspace.profiles.filter((p) => p.roleFamily === family),
    [workspace.profiles, family]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return familyProfiles
      .filter((p) => {
        if (exposure === 'augfeb_900' && p.eligibilityTier < 900) return false;
        if (exposure === 'augfeb_600' && p.eligibilityTier < 600) return false;
        if (exposure === 'prejan_900' && p.preJanEligibilityTier < 900) return false;
        if (league !== 'all' && p.league !== league) return false;
        if (
          q &&
          !`${p.displayLabel} ${p.shortLabel} ${p.teamLabel} ${p.league} ${p.playerId} ${p.teamId}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          const aNamed = a.identitySource === 'v1_exact_verified' ? 0 : 1;
          const bNamed = b.identitySource === 'v1_exact_verified' ? 0 : 1;
          if (aNamed !== bNamed) return aNamed - bNamed;
          if (aNamed === 0) {
            return a.displayLabel.localeCompare(b.displayLabel) || a.playerId - b.playerId;
          }
          return a.playerId - b.playerId;
        }
        if (sortBy === 'playerId') return a.playerId - b.playerId;
        const va = (a[sortBy] ?? -Infinity) as number;
        const vb = (b[sortBy] ?? -Infinity) as number;
        return vb - va || a.playerId - b.playerId;
      });
  }, [familyProfiles, exposure, league, query, sortBy]);

  const activePlayer: V2PlayerProfile | undefined =
    filtered.find((p) => p.id === selectedId) ?? filtered[0];

  const m1Bench = family === 'RB/LB' || family === 'CB' ? workspace.m1ModelBenchmarks[family] : null;
  const m2Bench = workspace.m2ModelBenchmark;

  return (
    <>
      <div className="page-header">
        <div>
          <div className="v2-claim-row">
            <ClaimBadge category={familyMeta.claimCategory} />
            {family === 'CB' && <VerdictBadge verdict="Exploratory M1 · CB M2 NO-GO" />}
            {family === 'RWB/LWB' && <VerdictBadge verdict="Descriptive only (0 models)" />}
          </div>
          <h1 className="page-title">Player Explorer: {familyMeta.label}</h1>
          <p className="page-subtitle">
            {familyMeta.summary} Verified historical names mapped 1-to-1 from verified 2015/16 cohort ({famCounts.named900}/
            {famCounts.ge900} at 900+ min); unmatched records display verified StatsBomb IDs.
          </p>
        </div>

        <div className="subtabs" role="tablist" aria-label="Explorer analytical surface">
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'players'}
            className={`subtab ${subView === 'players' ? 'active' : ''}`}
            onClick={() => setSubView('players')}
          >
            Player observations
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'm1_benchmark'}
            className={`subtab ${subView === 'm1_benchmark' ? 'active' : ''}`}
            onClick={() => setSubView('m1_benchmark')}
          >
            M1 model context
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'm2_benchmark'}
            className={`subtab ${subView === 'm2_benchmark' ? 'active' : ''}`}
            onClick={() => setSubView('m2_benchmark')}
          >
            M2 model progression
          </button>
        </div>
      </div>

      {family === 'CB' && (
        <div className="note-strip note-strip-amber">
          <strong>Exploratory Secondary Scope (CB):</strong> CB M1 contextual expectations are explicitly exploratory.
          Observed CB progression rates below are <strong>descriptive raw statistics only</strong>—CB contextual M2
          predictions are <strong>NO-GO</strong> and excluded.
        </div>
      )}

      {family === 'RWB/LWB' && (
        <div className="note-strip note-strip-red">
          <strong>Descriptive-Only Scope (RWB/LWB):</strong> Only {famCounts.ge900} wingbacks reached 900+ Aug–Feb mins (
          {famCounts.ge600} at 600+ mins). Zero contextual models, zero EB diagnostics, and zero merging into RB/LB.
        </div>
      )}

      {subView === 'players' && (
        <>
          <section className="panel filter-bar-wrap">
            <div className="filter-top-row">
              <div className="field-control" style={{ flex: 1 }}>
                <label htmlFor="v2-search">Search player, club, or verified ID</label>
                <input
                  id="v2-search"
                  className="input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Bellerín, Arsenal, 3062"
                />
              </div>
              <button
                type="button"
                className="btn btn-sm mobile-filter-toggle"
                aria-expanded={mobileFiltersOpen}
                onClick={() => setMobileFiltersOpen((v) => !v)}
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                {mobileFiltersOpen ? 'Hide filters' : 'Filters'}
              </button>
            </div>

            <div className={`secondary-filters ${mobileFiltersOpen ? '' : 'collapsed-mobile'}`}>
              <div className="field-control">
                <label htmlFor="v2-league">League (2015/16 dev)</label>
                <select id="v2-league" className="select" value={league} onChange={(e) => setLeague(e.target.value)}>
                  <option value="all">All 3 dev leagues</option>
                  {workspace.dataSource.leagues.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="field-control">
                <label htmlFor="v2-exposure">Exposure / eligibility window</label>
                <select
                  id="v2-exposure"
                  className="select"
                  value={exposure}
                  onChange={(e) => setExposure(e.target.value as ExposureFilter)}
                >
                  <option value="augfeb_900">Aug–Feb 900+ mins (descriptive, {famCounts.ge900})</option>
                  <option value="augfeb_600">Aug–Feb 600+ mins (descriptive, {famCounts.ge600})</option>
                  {family !== 'RWB/LWB' && (
                    <option value="prejan_900">Pre-Jan 900+ mins (predictive cohort, {famCounts.preJan900})</option>
                  )}
                  <option value="all">All observed ({fmtNum(familyProfiles.length)})</option>
                </select>
              </div>
              <div className="field-control">
                <label htmlFor="v2-sort">Neutral table order</label>
                <select
                  id="v2-sort"
                  className="select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as NeutralSort)}
                >
                  <option value="name">Verified name / ID (default, non-ranking)</option>
                  <option value="playerId">StatsBomb Player ID (ascending)</option>
                  <option value="minutes">Aug–Feb role minutes</option>
                  <option value="openPasses">Open-play passes (Aug–Feb)</option>
                  <option value="completionRate">Observed pass completion %</option>
                  <option value="jointProgressionRate">Observed joint progression % (desc.)</option>
                </select>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setQuery('');
                  setLeague('all');
                  setExposure(family === 'RWB/LWB' ? 'all' : 'augfeb_900');
                  setSortBy('name');
                }}
              >
                Reset
              </button>
            </div>
          </section>

          <div className="panel-desc" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span>
              Showing <strong>{fmtNum(filtered.length)}</strong> {familyMeta.label.toLowerCase()} records · Non-ranking
              exploration (no leaderboard or talent percentiles).
            </span>
            <button type="button" className="link-btn" onClick={onOpenResearchLab}>
              Why individual ranking is NO-GO &rarr; Research Lab
            </button>
          </div>

          <div className="hub-split">
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Observed development records (Aug 2015–Feb 2016)</h2>
                  <p className="panel-desc">
                    {family === 'RWB/LWB'
                      ? 'Descriptive counts and rates across 603 dev fixtures. Zero contextual expectations.'
                      : 'Aug–Feb descriptive rates alongside Jan–Feb observed-vs-model-expected M1 summary (model-level expectation with explicit pass denominator N).'}
                  </p>
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="empty-state">No verified development player records match these filters.</div>
              ) : (
                <div className="table-wrap historical-longlist">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Player / Club (ID)</th>
                        <th scope="col" className="num">Aug–Feb mins</th>
                        <th scope="col" className="num">Passes</th>
                        <th scope="col" className="num">Obs. comp. %</th>
                        <th scope="col" className="num">Obs. prog. % (desc.)</th>
                        {family !== 'RWB/LWB' && (
                          <th scope="col" className="num">Jan–Feb M1 O–E (N)</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((p) => (
                        <tr key={p.id} className={activePlayer?.id === p.id ? 'historical-selected' : ''}>
                          <td>
                            <button type="button" className="player-link" onClick={() => onSelect(p.id)}>
                              {p.displayLabel}
                            </button>
                            <div className="panel-desc" style={{ margin: 0, fontSize: 12 }}>
                              {p.teamLabel} · {p.league} ·{' '}
                              {p.identitySource === 'v1_exact_verified' ? `ID #${p.playerId}` : 'ID fallback'}
                              {p.preJanEligibilityTier === 900 ? ' · Pre-Jan 900m' : ''}
                            </div>
                          </td>
                          <td className="num">{fmtNum(p.minutes, 1)}</td>
                          <td className="num">{fmtNum(p.openPasses)}</td>
                          <td className="num">{fmtPct(p.completionRate)}</td>
                          <td className="num">{fmtPct(p.jointProgressionRate)}</td>
                          {family !== 'RWB/LWB' && (
                            <td className="num">
                              {p.m1Contextual ? (
                                <span className={p.m1Contextual.diffPp >= 0 ? 'pos-val' : 'neg-val'}>
                                  {fmtPp(p.m1Contextual.diffPp)} ({p.m1Contextual.valPasses})
                                </span>
                              ) : (
                                <span style={{ color: 'var(--ink-muted)' }}>No Jan–Feb N</span>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <aside className="panel historical-preview">
              <div className="panel-header">
                <h2 className="panel-title">Observation preview</h2>
                <span className="tag tag-neutral">{activePlayer?.roleFamily ?? family}</span>
              </div>
              {activePlayer ? (
                <div className="stack-col">
                  <div className="historical-player-heading">
                    <h2>{activePlayer.displayLabel}</h2>
                    <p>
                      {activePlayer.teamLabel} · {activePlayer.league} · ID #{activePlayer.playerId}
                      <br />
                      {fmtNum(activePlayer.minutes, 1)} Aug–Feb mins ({fmtNum(activePlayer.trainMinutes, 0)}m Aug–Dec ·{' '}
                      {fmtNum(activePlayer.valMinutes, 0)}m Jan–Feb) across {activePlayer.matches} matches
                    </p>
                  </div>

                  {activePlayer.m1Contextual && family !== 'RWB/LWB' ? (
                    <div className="stack-col" style={{ gap: 8 }}>
                      <div className="kpi-strip quality-strip">
                        <div className="kpi-cell">
                          <div className="kpi-label">Jan–Feb Obs</div>
                          <div className="kpi-value">{fmtPct(activePlayer.m1Contextual.observedRate)}</div>
                        </div>
                        <div className="kpi-cell">
                          <div className="kpi-label">M1 Model Exp</div>
                          <div className="kpi-value">{fmtPct(activePlayer.m1Contextual.expectedContextOnly)}</div>
                        </div>
                        <div className="kpi-cell">
                          <div className="kpi-label">O − E (N={activePlayer.m1Contextual.valPasses})</div>
                          <div
                            className={`kpi-value ${
                              activePlayer.m1Contextual.diffPp >= 0 ? 'pos-val' : 'neg-val'
                            }`}
                          >
                            {fmtPp(activePlayer.m1Contextual.diffPp)}
                          </div>
                        </div>
                      </div>
                      <p className="panel-desc" style={{ margin: 0, fontSize: 12 }}>
                        {activePlayer.m1Contextual.caveat}
                      </p>
                    </div>
                  ) : (
                    <div className="note-strip note-strip-amber">
                      {family === 'RWB/LWB'
                        ? 'RWB/LWB is descriptive only—zero contextual model expectations are computed.'
                        : 'No Jan–Feb 2016 validation passes observed for this player in this role family.'}
                    </div>
                  )}

                  <div className="grid-2 compact-metrics">
                    <div>
                      <small>Aug–Feb pass completion</small>
                      <strong>{fmtPct(activePlayer.completionRate)}</strong>
                    </div>
                    <div>
                      <small>Obs. joint prog. % (desc.)</small>
                      <strong>{fmtPct(activePlayer.jointProgressionRate)}</strong>
                    </div>
                    <div>
                      <small>Team progression share</small>
                      <strong>{fmtPct(activePlayer.teamProgressionShare)}</strong>
                    </div>
                    <div>
                      <small>Under-pressure completion</small>
                      <strong>{fmtPct(activePlayer.underPressureCompletion)}</strong>
                    </div>
                  </div>

                  <ZoneWidthHeatmap cells={activePlayer.zoneWidthGrid} compact />

                  <div className="action-row" style={{ margin: 0 }}>
                    <button type="button" className="btn btn-primary" onClick={() => onInspect(activePlayer.id)}>
                      Open dossier
                    </button>
                    <button type="button" className="btn" onClick={() => onCompare(activePlayer.id)}>
                      Compare
                    </button>
                    <button type="button" className="btn" onClick={() => onToggleShortlist(activePlayer.id)}>
                      {shortlistIds.has(activePlayer.id) ? 'Remove shortlist' : 'Shortlist'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="empty-state">Select a player record to preview.</p>
              )}
            </aside>
          </div>
        </>
      )}

      {subView === 'm1_benchmark' && (
        <>
          {!m1Bench ? (
            <section className="panel">
              <div className="panel-header">
                <h2 className="panel-title">M1 contextual model unavailable for RWB/LWB</h2>
                <VerdictBadge verdict="NO-GO · Descriptive only" />
              </div>
              <div className="note-strip note-strip-red">
                <strong>RWB/LWB contextual modeling is NO-GO:</strong> Wingbacks remain strictly descriptive due to low
                high-exposure support. Switch to Player observations or select RB/LB.
              </div>
            </section>
          ) : (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <div className="v2-claim-row">
                    <ClaimBadge category="MODEL_LEVEL_CONTEXTUAL" />
                    <VerdictBadge verdict={m1Bench.verdict} />
                  </div>
                  <h2 className="panel-title">
                    {family} Model-Level M1 Contextual Pass Completion (Jan–Feb Validation)
                  </h2>
                  <p className="panel-desc">
                    Zero-refit evaluation of frozen Stage 07D-R models (Identity calibration) across 205 Jan–Feb
                    dev_validation fixtures. Coordinates use StatsBomb 120×80 pitch units (yards).
                  </p>
                </div>
                <button type="button" className="btn btn-sm" onClick={onOpenResearchLab}>
                  Ligue 1 &amp; ISL audit in Research Lab
                </button>
              </div>

              <div className="table-wrap" style={{ marginBottom: 18 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Validation cohort (predictive eligibility)</th>
                      <th scope="col" className="num">Passes (N)</th>
                      <th scope="col" className="num">Observed</th>
                      <th scope="col" className="num">Context-Only Exp</th>
                      <th scope="col" className="num">Simple LL</th>
                      <th scope="col" className="num">Context-Only LL</th>
                      <th scope="col" className="num">Delta LL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['eligible_900', 'eligible_600', 'whole_family'] as const).map((k) => {
                      const c = m1Bench.cohorts[k];
                      return (
                        <tr key={k}>
                          <td><strong>{c.cohortLabel}</strong></td>
                          <td className="num">{fmtNum(c.passes)}</td>
                          <td className="num">{fmtPct(c.observedRate, 2)}</td>
                          <td className="num">{fmtPct(c.expectedContextOnly, 2)}</td>
                          <td className="num">{c.simpleLogLoss.toFixed(6)}</td>
                          <td className="num">{c.contextOnlyLogLoss.toFixed(6)}</td>
                          <td className={`num ${c.deltaLogLoss < 0 ? 'pos-val' : 'neg-val'}`}>
                            {fmtDeltaLl(c.deltaLogLoss)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>
                Pass-difficulty breakdown (whole family Jan–Feb · StatsBomb 120×80 pitch units)
              </h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Dimension</th>
                      <th scope="col">Context stratum</th>
                      <th scope="col" className="num">Passes (N)</th>
                      <th scope="col" className="num">Observed</th>
                      <th scope="col" className="num">Simple Exp</th>
                      <th scope="col" className="num">Context-Only Exp</th>
                      <th scope="col" className="num">Delta LL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m1Bench.difficultyStrata.map((s) => (
                      <tr key={`${s.dimension}-${s.stratum}`}>
                        <td style={{ color: 'var(--ink-muted)' }}>{s.dimension}</td>
                        <td><strong>{s.stratum}</strong></td>
                        <td className="num">{fmtNum(s.passes)}</td>
                        <td className="num">{fmtPct(s.observedRate, 2)}</td>
                        <td className="num">{fmtPct(s.expectedSimple, 2)}</td>
                        <td className="num">{fmtPct(s.expectedContextOnly, 2)}</td>
                        <td className={`num ${s.deltaLogLoss < 0 ? 'pos-val' : 'neg-val'}`}>
                          {fmtDeltaLl(s.deltaLogLoss)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      {subView === 'm2_benchmark' && (
        <>
          {family !== 'RB/LB' ? (
            <section className="panel">
              <div className="panel-header">
                <h2 className="panel-title">Contextual M2 progression model withheld for {family}</h2>
                <VerdictBadge verdict="NO-GO" />
              </div>
              <div className="note-strip note-strip-red">
                {family === 'CB' ? (
                  <>
                    <strong>CB contextual M2 is NO-GO (Stage 07C-R &amp; Stage 07E-R):</strong> Context-Only did not beat
                    Simple-Context on CB 900m in dev validation (-0.000322) or Ligue 1 (-0.000487, CIs cross zero).
                    Raw descriptive CB progression rates remain viewable under Player observations, but CB contextual M2
                    model predictions are strictly excluded.
                  </>
                ) : (
                  <>
                    <strong>RWB/LWB is descriptive only (NO-GO):</strong> Zero contextual M2 models were fitted or
                    permitted for wingbacks.
                  </>
                )}
              </div>
            </section>
          ) : (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <div className="v2-claim-row">
                    <ClaimBadge category="MODEL_LEVEL_CONTEXTUAL" />
                    <span className="tag tag-nogo">Individual M2 ranking prohibited</span>
                  </div>
                  <h2 className="panel-title">RB/LB Model-Level M2 Joint Completed Progression Benchmark</h2>
                  <p className="panel-desc">{m2Bench.estimandDefinition}</p>
                </div>
                <button type="button" className="btn btn-sm" onClick={onOpenResearchLab}>
                  Holm m=2 audit in Research Lab
                </button>
              </div>

              <div className="note-strip note-strip-amber" style={{ marginBottom: 14 }}>
                <strong>Model-Level Boundary:</strong> {m2Bench.nonOverturnNotice}
              </div>

              <div className="table-wrap" style={{ marginBottom: 18 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Validation cohort (RB/LB)</th>
                      <th scope="col" className="num">Passes (N)</th>
                      <th scope="col" className="num">Completed prog.</th>
                      <th scope="col" className="num">Obs. joint rate</th>
                      <th scope="col" className="num">Context-Only Exp</th>
                      <th scope="col" className="num">Simple LL</th>
                      <th scope="col" className="num">Context-Only LL</th>
                      <th scope="col" className="num">Delta LL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['eligible_900', 'eligible_600', 'whole_family'] as const).map((k) => {
                      const c = m2Bench.rbLbDevValidation[k];
                      return (
                        <tr key={k}>
                          <td><strong>{c.cohortLabel}</strong></td>
                          <td className="num">{fmtNum(c.passes)}</td>
                          <td className="num">{fmtNum(c.completedProgressions)}</td>
                          <td className="num">{fmtPct(c.observedJointRate, 2)}</td>
                          <td className="num">{fmtPct(c.expectedContextOnly, 2)}</td>
                          <td className="num">{c.simpleLogLoss.toFixed(6)}</td>
                          <td className="num">{c.contextOnlyLogLoss.toFixed(6)}</td>
                          <td className={`num ${c.deltaLogLoss < 0 ? 'pos-val' : 'neg-val'}`}>
                            {fmtDeltaLl(c.deltaLogLoss)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>
                Model-level M2 difficulty breakdown (RB/LB Jan–Feb · StatsBomb 120×80 pitch units)
              </h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Dimension</th>
                      <th scope="col">Context stratum</th>
                      <th scope="col" className="num">Passes (N)</th>
                      <th scope="col" className="num">Obs. joint rate</th>
                      <th scope="col" className="num">Simple Exp</th>
                      <th scope="col" className="num">Context-Only Exp</th>
                      <th scope="col" className="num">Delta LL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m2Bench.rbLbDevValidation.difficultyStrata.map((s) => (
                      <tr key={`${s.dimension}-${s.stratum}`}>
                        <td style={{ color: 'var(--ink-muted)' }}>{s.dimension}</td>
                        <td><strong>{s.stratum}</strong></td>
                        <td className="num">{fmtNum(s.passes)}</td>
                        <td className="num">{fmtPct(s.observedRate, 2)}</td>
                        <td className="num">{fmtPct(s.expectedSimple, 2)}</td>
                        <td className="num">{fmtPct(s.expectedContextOnly, 2)}</td>
                        <td className={`num ${s.deltaLogLoss < 0 ? 'pos-val' : 'neg-val'}`}>
                          {fmtDeltaLl(s.deltaLogLoss)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
