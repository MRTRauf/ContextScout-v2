import { useEffect, useState } from 'react';
import type { ExploratoryEbPlayer } from '../types';

interface UncertaintyIntervalSvgProps {
  players: ExploratoryEbPlayer[];
  familyLabel: string;
}

const PAGE_SIZE = 24;

/**
 * Non-ranking uncertainty-first diagnostic plot ordered strictly by ascending Player ID.
 * Shows conditional 95% EB interval (mint), nested player-match dependence 95% interval (amber),
 * EB posterior mode (mint circle), and unshrunk log-odds residual (blue diamond, with edge clip markers).
 */
export function UncertaintyIntervalSvg({ players, familyLabel }: UncertaintyIntervalSvgProps) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(players.length / PAGE_SIZE));

  useEffect(() => {
    setPage(0);
  }, [familyLabel, players.length]);

  const safePage = Math.min(page, totalPages - 1);
  const startIdx = safePage * PAGE_SIZE;
  const shown = players.slice(startIdx, startIdx + PAGE_SIZE);

  const rowH = 24;
  const padL = 178;
  const padR = 114;
  const padT = 36;
  const padB = 40;
  const W = 780;
  const H = padT + shown.length * rowH + padB;

  const minX = -0.85;
  const maxX = 0.85;
  const sx = (v: number) =>
    padL + ((Math.max(minX, Math.min(maxX, v)) - minX) / (maxX - minX)) * (W - padL - padR);

  const ticks = [-0.8, -0.4, 0, 0.4, 0.8];

  return (
    <div className="eb-plot-wrap">
      <div className="eb-plot-toolbar">
        <span className="panel-desc" style={{ margin: 0 }}>
          Showing players <strong>{startIdx + 1}–{startIdx + shown.length}</strong> of{' '}
          <strong>{players.length}</strong> (ordered strictly by ascending StatsBomb Player ID, non-ranking)
        </span>
        {totalPages > 1 && (
          <div className="scope-switcher" role="group" aria-label="EB plot page selector">
            {Array.from({ length: totalPages }, (_, idx) => {
              const from = idx * PAGE_SIZE + 1;
              const to = Math.min(players.length, (idx + 1) * PAGE_SIZE);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`scope-btn ${safePage === idx ? 'active' : ''}`}
                  onClick={() => setPage(idx)}
                >
                  {from}–{to}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Non-ranking exploratory M1 EB shrinkage and uncertainty intervals for ${familyLabel}, rows ${startIdx + 1} to ${startIdx + shown.length}, ordered by Player ID`}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          background: '#1C201F',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <title>
          Exploratory M1 EB Shrinkage &amp; Uncertainty Intervals — {familyLabel} (Non-Ranking, Ordered by Player ID)
        </title>

        {/* Legend */}
        <g fontSize="10" fill="#D0D5D4">
          <line x1={padL} y1={16} x2={padL + 16} y2={16} stroke="#00FFB5" strokeWidth="3" />
          <circle cx={padL + 8} cy={16} r={3} fill="#00FFB5" stroke="#111916" strokeWidth="1" />
          <text x={padL + 22} y={19.5}>Conditional 95% EB CI</text>

          <line x1={padL + 158} y1={16} x2={padL + 174} y2={16} stroke="#EAB85C" strokeWidth="2" strokeDasharray="3 2" />
          <text x={padL + 180} y={19.5}>Nested player-match 95% CI</text>

          <rect x={padL + 344} y={12} width="6.5" height="6.5" fill="#73B4EF" transform={`rotate(45 ${padL + 347.25} 15.25)`} />
          <text x={padL + 356} y={19.5}>Unshrunk log-odds (←/→ if clipped)</text>
        </g>

        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={sx(t)}
              y1={padT}
              x2={sx(t)}
              y2={H - padB}
              stroke={t === 0 ? '#FFFFFF' : '#323635'}
              strokeOpacity={t === 0 ? 0.7 : 1}
              strokeDasharray={t === 0 ? '4 3' : undefined}
              strokeWidth={t === 0 ? 1.25 : 1}
            />
            <text x={sx(t)} y={H - padB + 15} textAnchor="middle" fontSize="10" fill="#B0B5B4">
              {t === 0 ? '0.0 (Model)' : t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1)}
            </text>
          </g>
        ))}

        {shown.map((p, idx) => {
          const y = padT + idx * rowH + rowH / 2;
          const xCond0 = sx(p.condCi95[0]);
          const xCond1 = sx(p.condCi95[1]);
          const xNest0 = sx(p.nestedCi95[0]);
          const xNest1 = sx(p.nestedCi95[1]);
          const xEb = sx(p.ebLogOdds);
          const xUnsh = sx(p.unshrunkLogOdds);
          const clippedLow = p.unshrunkLogOdds < minX;
          const clippedHigh = p.unshrunkLogOdds > maxX;
          const label = p.shortLabel || p.displayLabel;

          return (
            <g key={p.playerId}>
              {idx % 2 === 1 && (
                <rect x={0} y={y - rowH / 2} width={W} height={rowH} fill="rgba(255,255,255,0.024)" />
              )}
              <text
                x={padL - 10}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10.2"
                fontWeight="600"
                fill={p.identitySource === 'v1_exact_verified' ? '#FFFFFF' : '#D0D5D4'}
              >
                {label}
              </text>

              {/* Nested dependence-adjusted 95% CI */}
              <line x1={xNest0} y1={y + 4} x2={xNest1} y2={y + 4} stroke="#EAB85C" strokeWidth="1.6" strokeDasharray="3 2" />
              <line x1={xNest0} y1={y + 1.5} x2={xNest0} y2={y + 6.5} stroke="#EAB85C" strokeWidth="1.4" />
              <line x1={xNest1} y1={y + 1.5} x2={xNest1} y2={y + 6.5} stroke="#EAB85C" strokeWidth="1.4" />

              {/* Primary conditional 95% EB CI */}
              <line x1={xCond0} y1={y - 2} x2={xCond1} y2={y - 2} stroke="#00FFB5" strokeWidth="2.8" />

              {/* Unshrunk residual diamond + clip indicator */}
              <rect
                x={xUnsh - 3}
                y={y - 5}
                width="6"
                height="6"
                fill="#73B4EF"
                fillOpacity="0.92"
                transform={`rotate(45 ${xUnsh} ${y - 2})`}
              />
              {clippedLow && (
                <text x={padL + 4} y={y + 1} fontSize="9.5" fontWeight="700" fill="#73B4EF">
                  ←
                </text>
              )}
              {clippedHigh && (
                <text x={W - padR - 11} y={y + 1} fontSize="9.5" fontWeight="700" fill="#73B4EF">
                  →
                </text>
              )}

              {/* EB posterior mode */}
              <circle cx={xEb} cy={y - 2} r={3.6} fill="#00FFB5" stroke="#111916" strokeWidth="1.15" />

              <text x={W - padR + 8} y={y + 3.5} textAnchor="start" fontSize="9.5" fill="#B0B5B4">
                N={p.passesN} · B={p.shrinkageWeightBp.toFixed(2)}
              </text>
            </g>
          );
        })}

        <text x={(padL + W - padR) / 2} y={H - 7} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#FFFFFF">
          Log-Odds Deviation vs Frozen Context-Only Model (Pre-Jan 900+ min Cohort · Non-Ranking)
        </text>
      </svg>
    </div>
  );
}
