import { TIER_ORDER, type College } from '@/data/colleges';

type Body = 'craa' | 'ncr' | 'dual';
const bodyOf = (c: Pick<College, 'affiliation'>): Body =>
  c.affiliation.includes('/') ? 'dual' : c.affiliation.startsWith('CRAA') ? 'craa' : 'ncr';
const sameBody = (a: Body, b: Body) => a === b || a === 'dual' || b === 'dual';

const toRad = (d: number) => (d * Math.PI) / 180;
/** Great-circle distance in km. */
function distanceKm(a: Pick<College, 'lat' | 'lng'>, b: Pick<College, 'lat' | 'lng'>): number {
  const h = Math.sin(toRad(b.lat - a.lat) / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(toRad(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/**
 * Up to `n` programs most like `college`: same tier first (then the next tier along), then the same governing body,
 * then the nearest. Shared by the profile page and scripts/prerender.mjs, so both link to the same three.
 */
export function similarPrograms<T extends Pick<College, 'slug' | 'tier' | 'affiliation' | 'lat' | 'lng'>>(college: T, all: readonly T[], n = 3): T[] {
  const tier = TIER_ORDER.indexOf(college.tier);
  const body = bodyOf(college);
  return all
    .filter((c) => c.slug !== college.slug && Math.abs(TIER_ORDER.indexOf(c.tier) - tier) <= 1)
    .map((c) => ({ c, gap: Math.abs(TIER_ORDER.indexOf(c.tier) - tier), other: sameBody(body, bodyOf(c)) ? 0 : 1, km: distanceKm(college, c) }))
    .sort((a, b) => a.gap - b.gap || a.other - b.other || a.km - b.km || a.c.slug.localeCompare(b.c.slug))
    .slice(0, n)
    .map((x) => x.c);
}
