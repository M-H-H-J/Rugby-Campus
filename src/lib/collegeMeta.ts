import { colleges as bundled, TIER_LABELS, type College } from '@/data/colleges';

/** Names too long for a search-result title. Everything else uses the full name. */
const TITLE_NAME: Readonly<Record<string, string>> = {
  'university-of-california-los-angeles-ucla': 'UCLA',
};

/** "<name> Rugby", the profile <title> (before " | Rugby Campus"), shared with scripts/prerender.mjs. */
export function collegeTitle(c: Pick<College, 'slug' | 'name'>): string {
  return `${TITLE_NAME[c.slug] ?? c.name} Rugby`;
}

export function collegeMetaDescription(c: Pick<College, 'name' | 'affiliation' | 'conference' | 'tier'>): string {
  return `${c.name} rugby: ${c.affiliation}, ${c.conference}, ${TIER_LABELS[c.tier]}. Coach contact, squad size, MLR numbers, weather and campus facts.`;
}

const BUNDLED = new Set(bundled.map((c) => c.slug));

/** The 1200×630 share card scripts/make-og-images.mjs makes for each bundled program; none for a program it doesn't know. */
export function collegeShareCard(slug: string): string | undefined {
  return BUNDLED.has(slug) ? `/og/colleges/${slug}.jpg` : undefined;
}

/** "November 2026" from an ISO date. */
export function monthYear(iso: string): string {
  const [y, m] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[m - 1]} ${y}`;
}
