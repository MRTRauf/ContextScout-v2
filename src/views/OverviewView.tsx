import { Bookmark, BookOpen, Compass, FlaskConical, GitCompare, ShieldAlert, UserCheck } from 'lucide-react';
import { ClaimBadge, VerdictBadge } from '../components/ClaimBadge';
import { fmtNum } from '../format';
import type { ClaimCategory, V2Evidence, V2RoleFamily, V2Tab, V2Workspace } from '../types';

interface OverviewViewProps {
  workspace: V2Workspace;
  evidence: V2Evidence;
  shortlistCount: number;
  onNavigate: (tab: V2Tab) => void;
  onExploreFamily: (family: V2RoleFamily) => void;
}

const WORKFLOW_TILES: Array<{
  id: Exclude<V2Tab, 'overview'>;
  title: string;
  desc: string;
  icon: typeof Compass;
}> = [
  {
    id: 'explorer',
    title: 'Player Explorer',
    desc: 'Browse 2015/16 historical records alongside RB/LB M1 & M2 model benchmarks, exploratory CB M1 context, and descriptive RWB/LWB data.',
    icon: Compass,
  },
  {
    id: 'dossier',
    title: 'Player Dossier',
    desc: 'Inspect player exposure windows, 120×80 pass-origin heatmaps, descriptive rates, and Jan–Feb model-level contextual expectations.',
    icon: UserCheck,
  },
  {
    id: 'comparison',
    title: 'Player Comparison',
    desc: 'Compare two same-family historical players side by side with aligned bars and pass zones—no rankings or composite scores.',
    icon: GitCompare,
  },
  {
    id: 'shortlist',
    title: 'Manual Shortlist',
    desc: 'Session-only in-memory review queue for manual analyst tags and video notes; zero automated scoring or browser storage.',
    icon: Bookmark,
  },
  {
    id: 'research',
    title: 'Research Lab',
    desc: 'Audit Stage 07A-R–07E-R verdicts, Ligue 1 replication, ISL QA halt, calibration curves, and non-ranking EB uncertainty intervals.',
    icon: FlaskConical,
  },
];

export function OverviewView({
  workspace,
  evidence,
  shortlistCount,
  onNavigate,
  onExploreFamily,
}: OverviewViewProps) {
  const counts = workspace.familyCounts;
  const totalProfiles =
    counts['RB/LB'].allObserved + counts['CB'].allObserved + counts['RWB/LWB'].allObserved;
  const idAudit = workspace.dataSource.identityMappingAudit;
  const ext = evidence.externalEvaluation;

  const categories: ClaimCategory[] = [
    'MODEL_LEVEL_CONTEXTUAL',
    'DESCRIPTIVE_OBSERVATION',
    'EXPLORATORY_UNCERTAINTY_DIAGNOSTIC',
    'UNSUPPORTED_PREDICTIVE_RANKING',
    'WITHHELD_OR_DEFERRED_RESEARCH',
  ];

  return (
    <>
      <section className="overview-hero">
        <div>
          <div className="v2-claim-row">
            <span className="v2-version-pill">ContextScout v2.0</span>
            <span className="tag tag-amber">Static Verified Snapshot · Research Prototype</span>
          </div>
          <h1 className="overview-title">Uncertainty-aware contextual passing intelligence.</h1>
          <p className="overview-lead">
            Men&apos;s football research prototype backed strictly by 603 verified 2015/16 StatsBomb Open Data
            development fixtures and frozen Stage 07D-R models. Separates validated model-level contextual gains from
            unsupported individual player ranking.
          </p>
          <div className="overview-hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('explorer')}>
              Open Player Explorer
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('research')}>
              Inspect Research Lab
            </button>
          </div>
          <p className="overview-scope-line">
            Independent research by Muhammad Rauf · Not affiliated with Estoril Praia SAD or KAA Gent · Displayed data:
            StatsBomb Open Data (commit <span className="hash-mono">{workspace.dataSource.pinnedCommit.slice(0, 12)}</span>)
          </p>
        </div>

        <div className="example-card">
          <div className="example-head">
            <div>
              <div className="page-kicker">Stage 07E-R External Audit Summary</div>
              <strong className="example-name">No pristine confirmation achieved</strong>
            </div>
            <ShieldAlert size={18} color="#EAB85C" aria-hidden="true" />
          </div>
          <div className="stack-col" style={{ gap: 10 }}>
            <div className="note-strip">
              <strong>Ligue 1 2015/16 (External Replication — Not Pristine):</strong> {ext.ligue1.acceptedFixtures}/
              {ext.ligue1.cataloguedFixtures} fixtures ({ext.ligue1.originalQuarantineRatePct}% original Stage 01G
              quarantine). Replicated model-level <strong>RB/LB M1</strong> (-0.005360 nats), <strong>RB/LB M2</strong>{' '}
              (-0.001668 nats, Holm 97.5% CIs &lt; 0), and exploratory <strong>CB M1</strong> (-0.007501 nats). Primary
              900m player ranking (<strong>T1-H1b</strong>) failed (<strong>NO-GO</strong>).
            </div>
            <div className="note-strip note-strip-amber">
              <strong>ISL 2021/22 (QA-Accessed &amp; Halted — WITHHELD):</strong> Formerly designated as the prospective
              holdout, now no longer untouched. Halted before scoring because {ext.isl.regularSeasonQuarantined}/
              {ext.isl.regularSeasonTotal} ({ext.isl.quarantineRatePct.toFixed(2)}%) Regular Season fixtures were
              quarantined (&gt;30.0% limit). <strong>0 ISL outcomes scored.</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="kpi-strip">
        <div className="kpi-cell kpi-cell-lead">
          <div className="kpi-label">Verified dev fixtures</div>
          <div className="kpi-value">{workspace.dataSource.devFixturesTotal}</div>
          <div className="kpi-sub">
            {workspace.dataSource.devTrainFixtures} Aug–Dec train · {workspace.dataSource.devValidationFixtures} Jan–Feb
            val ({workspace.dataSource.spentMarMayExcluded} spent Mar–May excluded)
          </div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Observed player-family records</div>
          <div className="kpi-value">{fmtNum(totalProfiles)}</div>
          <div className="kpi-sub">
            {counts['RB/LB'].named900}/{counts['RB/LB'].ge900} RB/LB 900m &amp; {idAudit.matchedTeams}/
            {idAudit.totalV2Teams} clubs named from verified 2015/16 cohort; unmatched use ID fallback
          </div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Ligue 1 RB/LB M1 / M2 (Model)</div>
          <div className="kpi-value kpi-value-compact">-0.00536 / -0.00167</div>
          <div className="kpi-sub">CONDITIONAL GO on non-pristine replication (model-level only)</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Player-level ranking (T1-H1b)</div>
          <div className="kpi-value kpi-value-compact" style={{ color: '#FF5C5C' }}>
            NO-GO
          </div>
          <div className="kpi-sub">Nested 95% rank widths: 40/48 RB/LB &amp; 57/72 CB · split-half r = 0.145</div>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Separated Men&apos;s Position Families &amp; Exposure Windows</h2>
            <p className="panel-desc">
              Aug–Feb descriptive exposure (603 fixtures) is tracked separately from pre-January predictive eligibility
              (398 Aug–Dec train fixtures in one team-role). Distinct tactical roles are never merged.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('research')}>
            Full methodology in Research Lab
          </button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Position family</th>
                <th scope="col">Claim scope</th>
                <th scope="col" className="num">Aug–Feb 900m (desc.)</th>
                <th scope="col" className="num">Pre-Jan 900m (pred.)</th>
                <th scope="col" className="num">Named (900m)</th>
                <th scope="col">Model gate</th>
                <th scope="col" className="num">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Fullbacks (RB/LB)</strong>
                  <div className="panel-desc" style={{ margin: 0 }}>
                    {fmtNum(counts['RB/LB'].allObserved)} total observed
                  </div>
                </td>
                <td><ClaimBadge category="MODEL_LEVEL_CONTEXTUAL" label="Primary model-level" /></td>
                <td className="num">{fmtNum(counts['RB/LB'].ge900)}</td>
                <td className="num">{fmtNum(counts['RB/LB'].preJan900)}</td>
                <td className="num">
                  {counts['RB/LB'].named900}/{counts['RB/LB'].ge900}
                </td>
                <td><VerdictBadge verdict="CONDITIONAL GO (Model only)" /></td>
                <td className="num">
                  <button type="button" className="btn btn-sm" onClick={() => onExploreFamily('RB/LB')}>
                    Explore RB/LB
                  </button>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Center Backs (CB)</strong>
                  <div className="panel-desc" style={{ margin: 0 }}>
                    {fmtNum(counts['CB'].allObserved)} total observed
                  </div>
                </td>
                <td><ClaimBadge category="EXPLORATORY_UNCERTAINTY_DIAGNOSTIC" label="Exploratory secondary" /></td>
                <td className="num">{fmtNum(counts['CB'].ge900)}</td>
                <td className="num">{fmtNum(counts['CB'].preJan900)}</td>
                <td className="num">
                  {counts['CB'].named900}/{counts['CB'].ge900}
                </td>
                <td><VerdictBadge verdict="M1 Exploratory · M2 NO-GO" /></td>
                <td className="num">
                  <button type="button" className="btn btn-sm" onClick={() => onExploreFamily('CB')}>
                    Explore CB
                  </button>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Wingbacks (RWB/LWB)</strong>
                  <div className="panel-desc" style={{ margin: 0 }}>
                    {fmtNum(counts['RWB/LWB'].allObserved)} total observed
                  </div>
                </td>
                <td><ClaimBadge category="DESCRIPTIVE_OBSERVATION" label="Descriptive only" /></td>
                <td className="num">{fmtNum(counts['RWB/LWB'].ge900)}</td>
                <td className="num">—</td>
                <td className="num">
                  {counts['RWB/LWB'].named900}/{counts['RWB/LWB'].ge900}
                </td>
                <td><VerdictBadge verdict="NO-GO (0 models)" /></td>
                <td className="num">
                  <button type="button" className="btn btn-sm" onClick={() => onExploreFamily('RWB/LWB')}>
                    Explore RWB/LWB
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Scientific Claim Contract</h2>
            <p className="panel-desc">
              Active contract <span className="hash-mono">{workspace.contractSha256.slice(0, 12)}</span> separating
              permitted model benchmarks, descriptive observations, exploratory diagnostics, and excluded claims.
            </p>
          </div>
          <span className="tag tag-go">Audited</span>
        </div>
        <div className="v2-contract-grid">
          {categories.map((cat) => {
            const info = evidence.claimContract.claim_categories[cat];
            return (
              <div key={cat} className="v2-contract-card">
                <div>
                  <ClaimBadge category={cat} />
                </div>
                <p>{info.summary}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Workspace Modules</h2>
            <p className="panel-desc">Navigate directly to exploration, comparison, manual review, or frozen research evidence.</p>
          </div>
          <BookOpen size={17} color="#00FFB5" aria-hidden="true" />
        </div>
        <div className="workflow-grid">
          {WORKFLOW_TILES.map((w) => {
            const Icon = w.icon;
            return (
              <button key={w.id} type="button" className="workflow-tile" onClick={() => onNavigate(w.id)}>
                <div className="workflow-tile-top">
                  <span className="workflow-tile-title">
                    <Icon size={16} aria-hidden="true" />
                    {w.title}
                  </span>
                  {w.id === 'shortlist' && shortlistCount > 0 && (
                    <span className="tag tag-amber">{shortlistCount} queued</span>
                  )}
                </div>
                <p className="workflow-tile-desc">{w.desc}</p>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
