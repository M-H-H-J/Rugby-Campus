import { SITE_NAME } from '@/config';
import { SEASON_LABEL } from '@/data/colleges';

/**
 * Title and meta description for each static route, shared by the page (usePageMeta) and scripts/prerender.mjs,
 * so crawlers and visitors get the same words. `fullTitle` replaces the "<title> | Rugby Campus" pattern when the
 * whole title would otherwise be cut off in search results. Keep descriptions under 155 characters.
 */
export interface PageMeta { title: string; description: string; fullTitle?: string }

const SEASON_YEARS = SEASON_LABEL.split(' ·')[0].replace(' season', '');

export const PAGE_META = {
  '/colleges': {
    title: 'Best College Rugby Programs in America',
    description: `Best college rugby programs in America for ${SEASON_YEARS}, grouped into Tier 1 to Tier 4 across CRAA D1A and NCR D1, with coach contacts and campus facts.`,
  },
  '/map': {
    title: 'Interactive US College Rugby Map',
    description: 'US college rugby programs on an interactive map. Zoom to the town, click a pin for the full profile, coach contact and campus details.',
  },
  '/learn': {
    title: 'College Rugby Guides',
    description: 'Guides on US college rugby: the best programs, this season\'s rankings, how recruitment works, scholarships, and what happens when programs die.',
  },
  '/training': {
    title: 'Rugby Training',
    description: 'A free rugby strength sample program, plus paid one-on-one strength, conditioning and speed coaching for players heading to US college rugby.',
  },
  '/about': {
    title: 'About Hugh & Rugby Campus',
    description: 'Built by Hugh Johnston, Notre Dame College captain and 2023 NCR D1 National Championship coach. Why Rugby Campus exists.',
  },
  '/for-coaches': {
    title: 'For College Coaches: Verify Your Program Profile',
    fullTitle: 'For College Coaches: Verify Your Program Profile',
    description: 'Check and update your program profile for free. Rugby Campus is a free guide to US college rugby for international players and their parents.',
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: 'What Rugby Campus collects (form entries, search wording without your name, anonymous page counts), why, who handles it, and how to delete it.',
  },
  '/ai-info': {
    title: 'Rugby Campus for AI Assistants',
    description: "What Rugby Campus is, who built it, how its Tier 1–4 system works, what's free and what's paid, and which page to cite for each college rugby question.",
  },
} as const satisfies Record<string, PageMeta>;

export type StaticPath = keyof typeof PAGE_META;

/** The map's description names the program count, as the prerender does. */
export const mapDescription = (n: number) => `${n} ${PAGE_META['/map'].description}`;

/** The whole <title> for a route, the same rule usePageMeta applies. */
export function fullTitleFor(meta: PageMeta): string {
  return meta.fullTitle ?? `${meta.title} | ${SITE_NAME}`;
}
