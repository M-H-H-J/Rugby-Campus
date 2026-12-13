import type { College } from '@/data/colleges';
import type { CollegeFacts } from '@/lib/search/facts';
import { costFor } from '@/lib/search/cost';

/** "about US$56k a year", the same yearly figure the profile's cost row uses (out-of-state at public universities). */
export function shortCost(f: CollegeFacts | undefined): string | null {
  if (!f) return null;
  if (f.cost_basis === 'service_academy') return 'no tuition (service commitment)';
  const v = costFor(f, null, null);
  if (v.amount == null) return null;
  return `about US$${Math.round(v.amount / 1000)}k a year${v.kind === 'tuition' ? ' (tuition only)' : ''}`;
}

/** The muted second line on a directory row: "NCR D1 · Varsity · about US$56k a year". Unknown parts are left out. */
export function directoryLine(c: Pick<College, 'affiliation' | 'programType'>, f: CollegeFacts | undefined): string {
  const kind = c.programType === 'Varsity' || c.programType === 'Club' ? c.programType : null;
  return [c.affiliation, kind, shortCost(f)].filter(Boolean).join(' · ');
}
