import { fmtNum, fmtPct } from '../format';
import type { ZoneWidthCell } from '../types';

export function ZoneWidthHeatmap({ cells, compact = false }: { cells: ZoneWidthCell[]; compact?: boolean }) {
  const maxShare = Math.max(0.01, ...cells.map((c) => c.shareOfPasses));
  const widthLabels = ['Wide (|y-40| >= 22)', 'Half-space (10-22)', 'Central (< 10)'];
  const xLabels = ['Defensive (x < 40)', 'Middle (40-80)', 'Attacking (x >= 80)'];

  return (
    <div className={`zone-heatmap ${compact ? 'compact' : ''}`}>
      <div className="zone-grid-head">
        <span className="zone-corner">Width / Third</span>
        {xLabels.map((xl) => (
          <span key={xl} className="zone-col-label">{xl}</span>
        ))}
      </div>
      {widthLabels.map((wl, wi) => (
        <div key={wl} className="zone-grid-row">
          <span className="zone-row-label">{wl}</span>
          {[0, 1, 2].map((xi) => {
            const cell = cells.find((c) => c.widthIndex === wi && c.xIndex === xi);
            const share = cell?.shareOfPasses ?? 0;
            const alpha = share > 0 ? 0.14 + 0.56 * (share / maxShare) : 0.04;
            return (
              <div
                key={`${wi}-${xi}`}
                className="zone-cell"
                style={{
                  backgroundColor: `rgba(0, 255, 181, ${alpha.toFixed(2)})`,
                  borderColor: share > 0 ? 'rgba(0, 255, 181, 0.35)' : 'var(--border-subtle)',
                }}
              >
                <strong className="mono">{fmtNum(cell?.passes ?? 0)}</strong>
                <small className="mono">
                  {cell && cell.passes > 0
                    ? `${(share * 100).toFixed(0)}% · ${fmtPct(cell.completionRate, 0)}`
                    : '0 passes'}
                </small>
              </div>
            );
          })}
        </div>
      ))}
      <p className="panel-desc" style={{ marginTop: 8, fontSize: 12 }}>
        Aug–Feb open-play pass origins in StatsBomb standardized <code>120×80</code> pitch units (yards):{' '}
        <code>start_x</code> ∈ [0, 120] and unsigned centerline distance <code>|y - 40|</code> ∈ [0, 40].
      </p>
    </div>
  );
}
