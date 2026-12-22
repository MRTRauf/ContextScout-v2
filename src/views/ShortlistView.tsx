import { useState } from 'react';
import { ClaimBadge } from '../components/ClaimBadge';
import { fmtNum, fmtPct, fmtPp } from '../format';
import type { ShortlistEntry, V2PlayerProfile } from '../types';

interface ShortlistViewProps {
  entries: ShortlistEntry[];
  profiles: V2PlayerProfile[];
  onChange: (entry: ShortlistEntry) => void;
  onRemove: (id: string) => void;
  onInspect: (id: string) => void;
}

export function ShortlistView({
  entries,
  profiles,
  onChange,
  onRemove,
  onInspect,
}: ShortlistViewProps) {
  const [selectedId, setSelectedId] = useState('');
  const active = entries.find((e) => e.id === selectedId) ?? entries[0];
  const player = profiles.find((p) => p.id === active?.id);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="v2-claim-row">
            <ClaimBadge category="DESCRIPTIVE_OBSERVATION" label="Manual shortlisting only" />
            <span className="tag tag-amber">Session memory only · Zero browser storage</span>
          </div>
          <h1 className="page-title">Manual Shortlist Workspace</h1>
          <p className="page-subtitle">
            Human-curated review queue held strictly in ephemeral React memory—zero automated rankings, zero recruitment
            scores, and zero localStorage/sessionStorage writes.
          </p>
        </div>
      </div>

      <div className="board-split">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Manual review board ({entries.length})</h2>
          </div>
          {entries.length === 0 ? (
            <div className="empty-state">
              No players manually queued yet. Add any player from Player Explorer, Player Dossier, or Player Comparison.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Player / Club (ID)</th>
                    <th scope="col">Family</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="num">Aug–Feb mins</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => {
                    const pl = profiles.find((x) => x.id === entry.id);
                    if (!pl) return null;
                    return (
                      <tr key={entry.id} className={entry.id === active?.id ? 'historical-selected' : ''}>
                        <td>
                          <button type="button" className="player-link" onClick={() => setSelectedId(entry.id)}>
                            {pl.displayLabel}
                          </button>
                          <div className="panel-desc" style={{ margin: 0, fontSize: 12 }}>
                            {pl.teamLabel} · {pl.league} · #{pl.playerId}
                          </div>
                        </td>
                        <td>{pl.roleFamily}</td>
                        <td>{entry.status}</td>
                        <td className="num">{fmtNum(pl.minutes, 1)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Manual review notes</h2>
          </div>
          {player && active ? (
            <div className="stack-col" style={{ gap: 12 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: 18 }}>
                  {player.displayLabel} ({player.roleFamily})
                </h3>
                <p className="panel-desc" style={{ margin: 0 }}>
                  {player.teamLabel} · {player.league} · ID #{player.playerId} · {fmtPct(player.completionRate)}{' '}
                  Aug–Feb completion
                  {player.m1Contextual
                    ? ` · Jan–Feb O−E ${fmtPp(player.m1Contextual.diffPp)} (N=${player.m1Contextual.valPasses})`
                    : ''}
                </p>
              </div>

              <div className="field-control">
                <label htmlFor="v2-shortlist-status">Review status</label>
                <select
                  id="v2-shortlist-status"
                  className="select"
                  value={active.status}
                  onChange={(e) => onChange({ ...active, status: e.target.value as ShortlistEntry['status'] })}
                >
                  {(['To Review', 'Video Queued', 'Hold', 'Pass'] as const).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="field-control">
                <label htmlFor="v2-shortlist-note">Session-only video review notes</label>
                <textarea
                  id="v2-shortlist-note"
                  className="textarea"
                  rows={4}
                  value={active.note}
                  onChange={(e) => onChange({ ...active, note: e.target.value })}
                  placeholder="Record tactical or video-review observations for this session..."
                />
              </div>

              <div className="note-strip note-strip-amber">
                <strong>Strict manual boundary:</strong> Shortlist notes exist only in browser RAM for this session and
                are never saved to localStorage, sessionStorage, or disk.
              </div>

              <div className="action-row" style={{ margin: 0 }}>
                <button type="button" className="btn btn-primary" onClick={() => onInspect(player.id)}>
                  Open dossier
                </button>
                <button type="button" className="btn" onClick={() => onRemove(player.id)}>
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <p className="empty-state">Select a manually shortlisted player to edit review status or notes.</p>
          )}
        </aside>
      </div>
    </>
  );
}
