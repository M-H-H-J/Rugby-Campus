import type { Check } from '@/lib/search/match';

const STYLE = {
  match: 'bg-fit-bg text-fit border-fit-line',
  miss: 'bg-miss-bg text-miss border-miss-line',
  unknown: 'bg-line/60 text-muted border-line',
} as const;
const MARK = { match: '✓', miss: '✗', unknown: '?' } as const;

export default function Pill({ check }: { check: Check }) {
  return (
    <span title={check.detail ?? ''} className={`inline-flex items-center gap-1 border rounded-md px-2 py-0.5 text-[11px] leading-tight ${STYLE[check.status]}`}>
      <span aria-hidden>{MARK[check.status]}</span>
      <span className="sr-only">{check.status === 'match' ? 'Fits: ' : check.status === 'miss' ? 'Does not fit: ' : 'Unverified: '}</span>
      {check.label}
    </span>
  );
}
