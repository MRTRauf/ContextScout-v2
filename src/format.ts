import type { ClaimCategory } from './types';

export function fmtNum(v: number | null | undefined, digits = 0): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return 'Undefined';
  return v.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function fmtPct(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return 'Undefined';
  return `${(v * 100).toFixed(digits)}%`;
}

export function fmtPp(v: number | null | undefined, digits = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return 'Undefined';
  return `${v >= 0 ? '+' : ''}${v.toFixed(digits)} pp`;
}

export function fmtDeltaLl(v: number | null | undefined, digits = 6): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return `${v >= 0 ? '+' : ''}${v.toFixed(digits)}`;
}

export function fmtCi(ci: [number, number], digits = 4): string {
  return `[${ci[0].toFixed(digits)}, ${ci[1].toFixed(digits)}]`;
}

export const CLAIM_CATEGORY_META: Record<
  ClaimCategory,
  { shortLabel: string; tagClass: string }
> = {
  MODEL_LEVEL_CONTEXTUAL: {
    shortLabel: 'Model-level contextual',
    tagClass: 'tag tag-go',
  },
  DESCRIPTIVE_OBSERVATION: {
    shortLabel: 'Descriptive observation',
    tagClass: 'tag tag-neutral',
  },
  EXPLORATORY_UNCERTAINTY_DIAGNOSTIC: {
    shortLabel: 'Exploratory uncertainty (non-ranking)',
    tagClass: 'tag tag-amber',
  },
  UNSUPPORTED_PREDICTIVE_RANKING: {
    shortLabel: 'Unsupported / prohibited',
    tagClass: 'tag tag-nogo',
  },
  WITHHELD_OR_DEFERRED_RESEARCH: {
    shortLabel: 'Withheld / deferred',
    tagClass: 'tag tag-amber',
  },
};
