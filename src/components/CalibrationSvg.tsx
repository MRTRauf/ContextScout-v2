import type { CalibrationBin } from '../types';

interface CalibrationSvgProps {
  bins: CalibrationBin[];
  title: string;
  accentColor?: string;
  domainMin?: number;
  domainMax?: number;
  xLabel?: string;
  yLabel?: string;
}

export function CalibrationSvg({
  bins,
  title,
  accentColor = '#00FFB5',
  domainMin = 0.45,
  domainMax = 1.0,
  xLabel = 'Mean Predicted Probability (%)',
  yLabel = 'Observed Rate (%)',
}: CalibrationSvgProps) {
  const W = 470;
  const H = 276;
  const padL = 54;
  const padR = 24;
  const padT = 30;
  const padB = 40;

  const sx = (v: number) =>
    padL + ((Math.max(domainMin, Math.min(domainMax, v)) - domainMin) / (domainMax - domainMin)) * (W - padL - padR);
  const sy = (v: number) =>
    padT + ((domainMax - Math.max(domainMin, Math.min(domainMax, v))) / (domainMax - domainMin)) * (H - padT - padB);

  const validBins = bins.filter((b) => b.n >= 2);
  const maxN = Math.max(1, ...validBins.map((b) => b.n));
  const ticks = Array.from({ length: 5 }, (_, idx) => domainMin + ((domainMax - domainMin) * idx) / 4);

  const pathD = validBins
    .map((b, i) => `${i === 0 ? 'M' : 'L'} ${sx(b.predicted).toFixed(1)} ${sy(b.observed).toFixed(1)}`)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={title}
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        background: '#1F2322',
        border: '1px solid var(--border-hairline)',
      }}
    >
      <title>{title}</title>

      {/* Inline legend */}
      <g fontSize="9.5" fill="#D0D5D4">
        <line x1={padL} y1={14} x2={padL + 16} y2={14} stroke="#FFFFFF" strokeOpacity="0.55" strokeDasharray="4 3" strokeWidth="1.2" />
        <text x={padL + 21} y={17.5}>Perfect calibration (y = x)</text>
        <line x1={padL + 152} y1={14} x2={padL + 168} y2={14} stroke={accentColor} strokeWidth="2.2" />
        <circle cx={padL + 160} cy={14} r={3.5} fill={accentColor} stroke="#FFFFFF" strokeWidth="1" />
        <text x={padL + 174} y={17.5}>Frozen Identity model (dot size ∝ n)</text>
      </g>

      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={sx(tick)} y1={padT} x2={sx(tick)} y2={H - padB} stroke="#363A39" />
          <line x1={padL} y1={sy(tick)} x2={W - padR} y2={sy(tick)} stroke="#363A39" />
          <text x={sx(tick)} y={H - padB + 15} textAnchor="middle" fontSize="9.8" fill="#B0B5B4">
            {(tick * 100).toFixed(0)}%
          </text>
          <text x={padL - 8} y={sy(tick) + 3.5} textAnchor="end" fontSize="9.8" fill="#B0B5B4">
            {(tick * 100).toFixed(0)}%
          </text>
        </g>
      ))}

      <line
        x1={sx(domainMin)}
        y1={sy(domainMin)}
        x2={sx(domainMax)}
        y2={sy(domainMax)}
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeDasharray="4 3"
        strokeWidth="1.2"
      />

      {validBins.length > 1 && <path d={pathD} fill="none" stroke={accentColor} strokeWidth="2.2" />}

      {validBins.map((b, idx) => {
        const cx = sx(b.predicted);
        const cy = sy(b.observed);
        const r = 3.5 + Math.sqrt(b.n / maxN) * 6.0;
        const placeBelow = b.observed < b.predicted || cy - r - 15 < padT || idx % 2 === 1;
        const labelX = Math.max(padL + 30, Math.min(W - padR - 30, cx));
        const labelY = placeBelow ? Math.min(H - padB - 6, cy + r + 13) : Math.max(padT + 10, cy - r - 7);
        return (
          <g key={idx}>
            <circle cx={cx} cy={cy} r={r} fill={accentColor} fillOpacity="0.9" stroke="#FFFFFF" strokeWidth="1.3" />
            <text x={labelX} y={labelY} textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#D0D5D4">
              n={b.n.toLocaleString()}
            </text>
          </g>
        );
      })}

      <text x={(padL + W - padR) / 2} y={H - 7} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
        {xLabel}
      </text>
      <text
        x={14}
        y={(padT + H - padB) / 2}
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill="#FFFFFF"
        transform={`rotate(-90 14 ${(padT + H - padB) / 2})`}
      >
        {yLabel}
      </text>
    </svg>
  );
}
