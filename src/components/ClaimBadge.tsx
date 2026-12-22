import { CLAIM_CATEGORY_META } from '../format';
import type { ClaimCategory } from '../types';

export function ClaimBadge({ category, label }: { category: ClaimCategory; label?: string }) {
  const meta = CLAIM_CATEGORY_META[category];
  return <span className={meta.tagClass}>{label ?? meta.shortLabel}</span>;
}

export function VerdictBadge({ verdict }: { verdict: string }) {
  const upper = verdict.toUpperCase();
  const cls = upper.includes('NO-GO')
    ? 'tag tag-nogo'
    : upper.includes('WITHHELD') || upper.includes('DEFERRED') || upper.includes('UNCONFIRMED') || upper.includes('EXPLORATORY')
      ? 'tag tag-amber'
      : upper.includes('GO')
        ? 'tag tag-go'
        : 'tag tag-neutral';
  return <span className={cls}>{verdict}</span>;
}
