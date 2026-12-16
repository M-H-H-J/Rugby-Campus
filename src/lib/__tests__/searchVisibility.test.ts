import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { HOME_HEADLINE, HOME_TITLE, MONEY_LINE, homeDescription } from '@/config';
import { colleges, collegeUpdated, TIER_ORDER } from '@/data/colleges';
import { articles } from '@/data/articles';
import { similarPrograms } from '@/lib/similarPrograms';
import { CITE_TABLE } from '@/pages/AiInfo';
import { GUIDE_BLOCKS } from '../../../scripts/guide-tables';
// @ts-expect-error plain ESM script without types
import { INDEXNOW_KEY, HOST, KEY_LOCATION, parseSitemap, changedSince, body, daysAgo } from '../../../scripts/indexnow.mjs';

const root = new URL('../../../', import.meta.url);
const file = (p: string) => new URL(p, root);
const src = (p: string) => readFileSync(file(p), 'utf8');
const hasDist = existsSync(file('dist/index.html'));
const dist = (p: string) => readFileSync(file(`dist/${p}`), 'utf8');
const guide = (slug: string) => articles.find((a) => a.slug === slug)!;

describe('home title and description lead with the search words', () => {
  it('title and description start with "Best rugby colleges in America"; the visible headline is unchanged', () => {
    expect(HOME_TITLE).toBe('Best Rugby Colleges in America (2026–27): 50 Programs, Tiered and Mapped');
    expect(HOME_TITLE).toContain(String(colleges.length));
    expect(homeDescription(colleges.length)).toMatch(/^Best rugby colleges in America for 2026–27/);
    expect(homeDescription(colleges.length).length).toBeLessThan(155);
    expect(HOME_HEADLINE).toBe('Top college rugby programs in America. Mapped.');
    expect(src('index.html')).toContain(`<title>${HOME_TITLE}</title>`);
  });
  it.runIf(hasDist)('the built home page has the new title and nothing under the H1', () => {
    const html = dist('index.html');
    expect(html).toContain(`<title>${HOME_TITLE}</title>`);
    expect(html).toContain(`<h1>${HOME_HEADLINE}</h1>\n  <p>Rugby Campus is a free guide`);
  });
});

describe('profiles link to the guide and to similar programs', () => {
  it('three similar programs, never itself, within one tier, same tier first', () => {
    for (const c of colleges) {
      const s = similarPrograms(c, colleges);
      expect(s, c.slug).toHaveLength(3);
      expect(s.map((x) => x.slug)).not.toContain(c.slug);
      for (const x of s) expect(Math.abs(TIER_ORDER.indexOf(x.tier) - TIER_ORDER.indexOf(c.tier)), c.slug).toBeLessThanOrEqual(1);
      expect(s[0].tier, c.slug).toBe(c.tier);
    }
  });
  it('prefers the same governing body, then the nearest', () => {
    const walsh = colleges.find((c) => c.slug === 'walsh-university')!;
    const s = similarPrograms(walsh, colleges);
    for (const x of s) expect(x.affiliation).toMatch(/NCR/);
  });
  it.runIf(hasDist)('built profiles carry the guide link, three similar profiles and a real "Last checked" date', () => {
    for (const c of colleges) {
      const html = dist(`colleges/${c.slug}/index.html`);
      expect(html, c.slug).toContain('<a href="/learn/best-rugby-colleges-usa">best rugby colleges in America guide</a>');
      for (const x of similarPrograms(c, colleges)) expect(html, c.slug).toContain(`<a href="/colleges/${x.slug}">`);
      expect(html, c.slug).toContain(`Last checked <time datetime="${collegeUpdated(c.slug)}">`);
    }
  });
  it('the live profile uses the same helpers', () => {
    const page = src('src/pages/CollegeDetail.tsx');
    expect(page).toContain('similarPrograms(college, colleges)');
    expect(page).toContain('collegeUpdated(college.slug)');
    expect(page).toContain('best rugby colleges in America guide');
  });
});

describe('guides link the programs they name', () => {
  const linked = (slug: string, target: string) => guide(slug).content.includes(`](/colleges/${target})`);
  it.each([
    ['why-college-rugby-rankings-lie', ['university-of-california-berkeley', 'united-states-naval-academy', 'life-university', 'st-bonaventure-university', 'brown-university', 'kutztown-university']],
    ['when-college-rugby-programs-die', ['walsh-university']],
    ['how-to-play-rugby-college-usa', ['university-of-california-los-angeles-ucla', 'united-states-military-academy-army']],
    ['rugby-scholarships-explained', ['brown-university', 'dartmouth-college', 'university-of-notre-dame']],
    ['college-rugby-rankings', ['walsh-university', 'st-bonaventure-university', 'marian-university', 'united-states-naval-academy', 'university-of-arizona']],
  ])('%s', (slug, targets) => {
    for (const t of targets) expect(linked(slug, t), t).toBe(true);
  });
  it('every /colleges/ link in every guide points at a real profile', () => {
    const slugs = new Set(colleges.map((c) => c.slug));
    for (const a of articles) for (const m of a.content.matchAll(/\]\(\/colleges\/([a-z0-9-]+)\)/g)) expect(slugs.has(m[1]), `${a.slug}: ${m[1]}`).toBe(true);
  });
});

describe('College rugby rankings 2026–27 round-up', () => {
  const g = guide('college-rugby-rankings');
  it('is dated, links the three published rankings, and does not paste their tables', () => {
    expect(g.publishedDate).toBe('2026-12-16');
    expect(g.content).toContain('checked 16 December 2026');
    for (const u of ['https://www.goffrugbyreport.com/news/ncr-d1-rankings-fall-2026-final-week', 'https://www.goffrugbyreport.com/news/d1a-rankings-2026-27-week-15',
      'https://craa.rugby/2026/11/13/navy-holds-no-1-as-craa-releases-november-d1a-power-rankings/', 'https://ncr.rugby/coaches-poll/']) expect(g.content).toContain(`(${u})`);
    expect(g.content).not.toMatch(/^\| ?(Rank|#|No\.) ?\|/m);
  });
  it('its tier table matches the data (run node scripts/gen-guide-tables.mjs if not)', () => {
    for (const block of GUIDE_BLOCKS['college-rugby-rankings']) expect(g.content).toContain(block);
  });
  it('is linked from the other rankings guides, /ai-info and llms.txt', () => {
    for (const slug of ['why-college-rugby-rankings-lie', 'best-rugby-colleges-usa', 'how-to-play-rugby-college-usa']) expect(guide(slug).content).toContain('](/learn/college-rugby-rankings)');
    expect(CITE_TABLE.map(([, p]) => p)).toContain('/learn/college-rugby-rankings');
    expect(src('public/llms.txt')).toContain('https://www.rugbycampus.org/learn/college-rugby-rankings');
  });
  it.runIf(hasDist)('is prerendered and in the sitemap', () => {
    expect(dist('sitemap.xml')).toContain('<loc>https://www.rugbycampus.org/learn/college-rugby-rankings</loc><lastmod>2026-12-16</lastmod>');
    const html = dist('learn/college-rugby-rankings/index.html');
    expect(html).toContain('<h1>College Rugby Rankings 2026–27: What Goff, NCR and CRAA Say</h1>');
    expect(html).toContain('"@type":"Article"');
    expect(existsSync(file('public/og/learn-college-rugby-rankings.jpg'))).toBe(true);
  });
});

describe('AI-facing files: no Featured listings, coaching line kept', () => {
  it('money line keeps the coaching sentence word for word and drops Featured', () => {
    expect(MONEY_LINE).toContain('Revenue comes from paid one-on-one coaching');
    for (const p of ['public/llms.txt', 'src/pages/AiInfo.tsx', 'src/config.ts']) expect(src(p), p).not.toMatch(/featured/i);
    expect(src('public/llms.txt')).toContain(MONEY_LINE);
    expect(src('src/pages/AiInfo.tsx')).toContain("['Paid', 'One-on-one coaching with Hugh, for players getting ready for college rugby.']");
  });
  it.runIf(hasDist)('built llms-full.txt and /ai-info never mention Featured', () => {
    expect(dist('llms-full.txt')).not.toMatch(/featured/i);
    expect(dist('ai-info/index.html')).not.toMatch(/featured listing|labelled Featured/i);
  });
});

describe('IndexNow', () => {
  it('the key file is in public/ and holds exactly the key', () => {
    expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/);
    expect(src(`public/${INDEXNOW_KEY}.txt`)).toBe(INDEXNOW_KEY);
    expect(KEY_LOCATION).toBe(`https://www.rugbycampus.org/${INDEXNOW_KEY}.txt`);
  });
  it('vercel.json never rewrites or redirects the key file', () => {
    const v = JSON.parse(src('vercel.json'));
    for (const r of [...v.rewrites, ...v.redirects] as { source: string; has?: unknown }[]) {
      expect(r.source).not.toContain('.txt');
      if (r.source === '/:path*') expect(r.has, 'a catch-all must be limited to another host').toBeTruthy();
    }
  });
  it('picks only this host\'s pages changed since a date, and builds the request body', () => {
    const xml = `<urlset><url><loc>https://${HOST}/a</loc><lastmod>2026-12-16</lastmod></url><url><loc>https://${HOST}/b</loc><lastmod>2026-11-01</lastmod></url><url><loc>https://example.com/c</loc><lastmod>2026-12-16</lastmod></url></urlset>`;
    const entries = parseSitemap(xml);
    expect(entries).toHaveLength(3);
    expect(changedSince(entries, '2026-12-10')).toEqual([`https://${HOST}/a`]);
    expect(changedSince(entries, null)).toEqual([`https://${HOST}/a`, `https://${HOST}/b`]);
    expect(body(['x'])).toEqual({ host: HOST, key: INDEXNOW_KEY, keyLocation: KEY_LOCATION, urlList: ['x'] });
    expect(daysAgo(7, new Date('2026-12-16T12:00:00Z'))).toBe('2026-12-09');
  });
  it('a workflow runs it after successful Vercel production deploys only', () => {
    const wf = src('.github/workflows/indexnow.yml');
    expect(wf).toContain('deployment_status');
    expect(wf).toContain("github.event.deployment.environment == 'Production'");
    expect(wf).toContain('node scripts/indexnow.mjs');
  });
});
