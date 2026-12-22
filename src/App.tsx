import { useState } from 'react';
import { Bookmark, BookOpen, Compass, FlaskConical, GitCompare, Menu, UserCheck, X } from 'lucide-react';
import { useV2Data, type V2DataState } from './hooks/useV2Data';
import type { ShortlistEntry, V2RoleFamily, V2Tab } from './types';
import { OverviewView } from './views/OverviewView';
import { PlayerComparisonView } from './views/PlayerComparisonView';
import { PlayerDossierView } from './views/PlayerDossierView';
import { PlayerExplorerView } from './views/PlayerExplorerView';
import { ResearchLabView } from './views/ResearchLabView';
import { ShortlistView } from './views/ShortlistView';

const NAV_ITEMS: Array<{ id: V2Tab; label: string; icon: typeof BookOpen }> = [
  { id: 'overview', label: 'Overview', icon: BookOpen },
  { id: 'explorer', label: 'Player Explorer', icon: Compass },
  { id: 'dossier', label: 'Player Dossier', icon: UserCheck },
  { id: 'comparison', label: 'Player Comparison', icon: GitCompare },
  { id: 'shortlist', label: 'Manual Shortlist', icon: Bookmark },
  { id: 'research', label: 'Research Lab', icon: FlaskConical },
];

const FAMILY_SWITCH_META: Record<V2RoleFamily, { full: string; compact: string; title: string }> = {
  'RB/LB': { full: 'RB/LB (Primary)', compact: 'RB/LB', title: 'Fullbacks (Primary model-level scope)' },
  CB: { full: 'CB (Exploratory)', compact: 'CB (Expl.)', title: 'Center Backs (Exploratory M1 only; CB M2 NO-GO)' },
  'RWB/LWB': { full: 'RWB/LWB (Desc.)', compact: 'RWB/LWB', title: 'Wingbacks (Descriptive only; 0 contextual models)' },
};

export default function App() {
  const state = useV2Data();
  return <V2WorkspaceShell {...state} />;
}

export function V2WorkspaceShell({ workspace, evidence, status, errorDetail, reload }: V2DataState) {
  const [tab, setTab] = useState<V2Tab>('overview');
  const [family, setFamily] = useState<V2RoleFamily>('RB/LB');
  const [selectedId, setSelectedId] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [shortlist, setShortlist] = useState<ShortlistEntry[]>([]);

  const profiles = workspace?.profiles ?? [];
  const familyPlayers = profiles.filter((p) => p.roleFamily === family);
  const neutralSortedFamily = [...familyPlayers].sort((a, b) => {
    const an = a.identitySource === 'v1_exact_verified' ? 0 : 1;
    const bn = b.identitySource === 'v1_exact_verified' ? 0 : 1;
    if (an !== bn) return an - bn;
    if (an === 0) return a.displayLabel.localeCompare(b.displayLabel) || a.playerId - b.playerId;
    return a.playerId - b.playerId;
  });
  const activePlayer =
    familyPlayers.find((p) => p.id === selectedId) ??
    neutralSortedFamily.find((p) => p.eligibilityTier === 900) ??
    neutralSortedFamily[0];

  const shortlistIds = new Set(shortlist.map((s) => s.id));

  const navigate = (next: V2Tab) => {
    setTab(next);
    setMobileMenu(false);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  };

  const openPlayer = (id: string, nextTab: V2Tab) => {
    const found = profiles.find((p) => p.id === id);
    if (found) {
      setFamily(found.roleFamily);
      setSelectedId(found.id);
      navigate(nextTab);
    }
  };

  const toggleShortlist = (id: string) => {
    setShortlist((prev) =>
      prev.some((x) => x.id === id)
        ? prev.filter((x) => x.id !== id)
        : [...prev, { id, status: 'To Review', note: '' }]
    );
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to workspace
      </a>
      <div className={`mobile-backdrop ${mobileMenu ? 'open' : ''}`} onClick={() => setMobileMenu(false)} />
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`} aria-label="ContextScout v2.0 navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <img className="brand-logo" src="/blangkon-logo.png" alt="Blangkon Football" width={40} height={40} />
            <div>
              <div className="brand-title">ContextScout v2.0</div>
              <div className="brand-sub">Uncertainty-aware prototype</div>
            </div>
          </div>
          {mobileMenu && (
            <button type="button" className="btn btn-sm" aria-label="Close navigation menu" onClick={() => setMobileMenu(false)}>
              <X size={15} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Primary sections">
          <div className="nav-section-label">Start</div>
          <button
            type="button"
            className={`nav-item ${tab === 'overview' ? 'active' : ''}`}
            aria-current={tab === 'overview' ? 'page' : undefined}
            onClick={() => navigate('overview')}
          >
            <BookOpen size={16} aria-hidden="true" />
            <span>Overview</span>
          </button>

          <div className="nav-section-label">v2.0 Workspace</div>
          {NAV_ITEMS.filter((item) => item.id !== 'overview').map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${tab === item.id ? 'active' : ''}`}
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={16} aria-hidden="true" />
              <span>{item.label}</span>
              {item.id === 'shortlist' && <span className="nav-item-meta">{shortlist.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="statsbomb-credit">
            <img src="/statsbomb-logo.png" alt="StatsBomb" />
            <span>Displayed data: StatsBomb Open Data</span>
          </div>
          <p>
            v2.0 · Static Verified Snapshot
            <br />
            Data Source: American Soccer Analysis (ASA) — deferred research source (0 records in v2.0 display)
            <br />
            Independent research by Muhammad Rauf
          </p>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={17} />
            </button>
            <div className="mobile-brand">
              <img className="brand-logo" src="/blangkon-logo.png" alt="Blangkon Football" width={32} height={32} />
              <span className="mobile-brand-title">ContextScout v2.0</span>
            </div>
            <div className="scope-switcher topbar-scope" role="group" aria-label="Men's position family">
              {(['RB/LB', 'CB', 'RWB/LWB'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  title={FAMILY_SWITCH_META[f].title}
                  aria-pressed={family === f}
                  className={`scope-btn ${family === f ? 'active' : ''}`}
                  onClick={() => {
                    setFamily(f);
                    setSelectedId('');
                  }}
                >
                  <span className="scope-label-full">{FAMILY_SWITCH_META[f].full}</span>
                  <span className="scope-label-compact">{FAMILY_SWITCH_META[f].compact}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="topbar-right">
            <span className="local-indicator">
              <span className={status === 'ready' ? 'live-dot' : 'wait-dot'} />
              {status === 'ready'
                ? 'Verified static snapshot (603 fixtures)'
                : status === 'loading'
                  ? 'Verifying static snapshot'
                  : status === 'invalid'
                    ? 'Claim contract invalid'
                    : 'Static snapshot unavailable'}
            </span>
          </div>
        </header>

        <main id="main-content" className="workspace-content" tabIndex={-1}>
          {!workspace || !evidence ? (
            <section className="panel">
              <h1 className="page-title">
                {status === 'loading'
                  ? 'Verifying ContextScout v2.0 static snapshot...'
                  : status === 'invalid'
                    ? 'Scientific claim contract check failed'
                    : 'Verified static snapshot unavailable'}
              </h1>
              <p className="panel-desc" style={{ margin: '10px 0 14px' }}>
                {errorDetail ||
                  'Ensure the static snapshot files under /snapshots/v2/ are accessible and pass SHA-256 verification.'}
              </p>
              {status !== 'loading' && (
                <button type="button" className="btn btn-primary" onClick={reload}>
                  Retry connection
                </button>
              )}
            </section>
          ) : tab === 'overview' ? (
            <OverviewView
              workspace={workspace}
              evidence={evidence}
              shortlistCount={shortlist.length}
              onNavigate={navigate}
              onExploreFamily={(f) => {
                setFamily(f);
                setSelectedId('');
                navigate('explorer');
              }}
            />
          ) : tab === 'explorer' ? (
            <PlayerExplorerView
              key={family}
              workspace={workspace}
              family={family}
              selectedId={activePlayer?.id ?? ''}
              shortlistIds={shortlistIds}
              onSelect={setSelectedId}
              onInspect={(id) => openPlayer(id, 'dossier')}
              onCompare={(id) => openPlayer(id, 'comparison')}
              onToggleShortlist={toggleShortlist}
              onOpenResearchLab={() => navigate('research')}
            />
          ) : tab === 'dossier' ? (
            activePlayer ? (
              <PlayerDossierView
                key={activePlayer.id}
                player={activePlayer}
                familyPlayers={familyPlayers}
                shortlisted={shortlistIds.has(activePlayer.id)}
                onSelect={setSelectedId}
                onCompare={(id) => openPlayer(id, 'comparison')}
                onToggleShortlist={toggleShortlist}
                onOpenResearchLab={() => navigate('research')}
              />
            ) : (
              <div className="empty-state">No player record available for {family}.</div>
            )
          ) : tab === 'comparison' ? (
            activePlayer ? (
              <PlayerComparisonView
                key={family}
                familyPlayers={familyPlayers}
                reference={activePlayer}
                shortlistIds={shortlistIds}
                onSelectReference={setSelectedId}
                onToggleShortlist={toggleShortlist}
              />
            ) : (
              <div className="empty-state">No player record available for comparison.</div>
            )
          ) : tab === 'shortlist' ? (
            <ShortlistView
              entries={shortlist}
              profiles={profiles}
              onChange={(entry) => setShortlist((prev) => prev.map((x) => (x.id === entry.id ? entry : x)))}
              onRemove={(id) => setShortlist((prev) => prev.filter((x) => x.id !== id))}
              onInspect={(id) => openPlayer(id, 'dossier')}
            />
          ) : (
            <ResearchLabView evidence={evidence} workspace={workspace} />
          )}
        </main>
      </div>
    </div>
  );
}
