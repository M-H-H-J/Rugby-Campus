import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { colleges } from '@/data/colleges';
import { HOME_HEADLINE, HUGH_TITLE, SITE_NAME, homeDescription } from '@/config';
import { PAGE_META, fullTitleFor, mapDescription } from '@/data/pageMeta';
import { collegeMetaDescription, collegeShareCard, collegeTitle } from '@/lib/collegeMeta';
import { SEASON_LINE } from '@/lib/seasonLine';
import { directoryLine } from '@/lib/directoryLine';
import { pinLabel, pinSpec } from '@/lib/mapMarkup';
import factsFile from '@/data/collegeSearchFacts.json';
import type { FactsFile } from '@/lib/search/facts';
import vercel from '../../../vercel.json';

const root = new URL('../../../', import.meta.url);
const src = (p: string) => readFileSync(new URL(p, root), 'utf8');
const distFile = (p: string) => { const u = new URL(`dist/${p}`, root); return existsSync(u) ? readFileSync(u, 'utf8') : null; };
const hasDist = existsSync(new URL('dist/index.html', root));
const F = (factsFile as unknown as FactsFile).colleges;
const unesc = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const titleOf = (html: string) => unesc(html.match(/<title>([^<]*)<\/title>/)![1]);
const descOf = (html: string) => unesc(html.match(/<meta name="description" content="([^"]*)"/)![1]);
const h1Of = (html: string) => unesc(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1].replace(/<[^>]+>/g, ''));

describe("Hugh's personal edits", () => {
  it('home: new headline, nothing under it, new "Built by" band', () => {
    expect(HOME_HEADLINE).toBe('Top college rugby programs in America. Mapped.');
    const home = src('src/pages/Home.tsx');
    expect(home).not.toContain('2023 NCR D1 national championship coach.');
    expect(home).not.toContain('Free for players and parents');
    expect(home).toContain('Built by a former student-athlete turned coach');
    expect(home).toContain("I loved my time in the USA playing and coaching collegiate rugby union. I'd love to help other rugby players pursue their dream too!");
  });
  it('about: new bio and screening copy; agency, paid-coaching and "Check it yourself" lines gone; photos moved', () => {
    const about = src('src/pages/About.tsx');
    expect(about).toContain('I captained the program in my junior and senior year');
    expect(about).toContain('going 9-1-1 for the season.');
    expect(about).toContain('go with your gut (and your head!).');
    for (const gone of ['If you go through an agency', 'I also do paid one-on-one coaching', 'Check it yourself', 'NDC_ABOUT_PHOTO', 'CoachingEnquiry']) expect(about).not.toContain(gone);
    expect(about.indexOf('photo="coachShirt"')).toBeLessThan(about.indexOf("I'm <strong"));
    expect(about.indexOf('photo="headshot"')).toBeGreaterThan(about.indexOf('Notre Dame College has since closed'));
  });
  it('training: no privacy line, no "paid coaching" label, plain heading, no high-school sentence', () => {
    const t = src('src/pages/Training.tsx');
    expect(t).not.toContain('PrivacyNote');
    expect(t).not.toMatch(/kicker[^>]*>Paid coaching</);
    expect(t).toMatch(/>\s*Paid one-on-one coaching\s*</);
    expect(t).not.toContain('This is paid coaching, built for high-school players');
  });
  it('training: days 2–4 come straight after day 1, then the safety line, then the coaching panel; no price', () => {
    const t = src('src/pages/Training.tsx');
    const at = (s: string) => t.indexOf(s);
    expect(at("day('Day 1: Upper'")).toBeLessThan(at("locked('Day 2: Lower'"));
    expect(at("locked('Day 4: Lower'")).toBeLessThan(at('New to lifting? Learn each movement with a qualified coach first'));
    expect(at('New to lifting?')).toBeLessThan(at('<CoachingEnquiry />'));
    expect(t).not.toMatch(/\$\s?\d|from US\$/);
  });
  it('past-tense title in the AI files', () => {
    expect(HUGH_TITLE).toBe("Former Men's Rugby Head Coach, Notre Dame College (won the 2023 NCR D1 National Championship)");
    expect(src('public/llms.txt')).toContain(HUGH_TITLE);
  });
  it('/for-coaches is the free verify / update offer only', () => {
    const fc = src('src/pages/ForCoaches.tsx');
    expect(fc).not.toMatch(/featured|Feature/);
    expect(fc).toContain('(free)');
    expect(PAGE_META['/for-coaches'].description).not.toMatch(/featured/i);
  });
  it('old St. Thomas (Minnesota) address goes to /colleges, not the Florida profile', () => {
    for (const source of ['/colleges/university-of-st-thomas-minnesota', '/colleges/university-of-st-thomas-minnesota/']) {
      expect(vercel.redirects.find((r) => r.source === source)?.destination).toBe('/colleges');
    }
  });
});

describe('search engines and AI assistants (Prompt 8)', () => {
  it('titles and descriptions are short enough not to be cut off', () => {
    expect(homeDescription(colleges.length).length).toBeLessThan(155);
    for (const [path, m] of Object.entries(PAGE_META)) expect(m.description.length, path).toBeLessThan(155);
    expect(fullTitleFor(PAGE_META['/for-coaches'])).not.toContain(`| ${SITE_NAME}`);
    expect(collegeTitle({ slug: 'university-of-california-los-angeles-ucla', name: 'x' })).toBe('UCLA Rugby');
  });
  it('every static page takes its meta from the shared constants', () => {
    const uses: [string, string][] = [
      ['src/pages/About.tsx', "PAGE_META['/about']"], ['src/pages/Training.tsx', "PAGE_META['/training']"], ['src/pages/Learn.tsx', "PAGE_META['/learn']"],
      ['src/pages/Colleges.tsx', "PAGE_META['/colleges']"], ['src/pages/MapPage.tsx', "PAGE_META['/map']"], ['src/pages/ForCoaches.tsx', "PAGE_META['/for-coaches']"],
      ['src/pages/Privacy.tsx', "PAGE_META['/privacy']"], ['src/pages/AiInfo.tsx', "PAGE_META['/ai-info']"],
    ];
    for (const [file, key] of uses) expect(src(file), file).toContain(key);
    expect(src('src/pages/CollegeDetail.tsx')).toContain('collegeTitle(college)');
  });
  it.runIf(hasDist)('prerendered title and description match what the live page sets, on every route', () => {
    const routes: [string, string, string][] = [
      ['index.html', `${SITE_NAME} | Best Rugby Colleges in America, Mapped`, homeDescription(colleges.length)],
      ['map/index.html', fullTitleFor(PAGE_META['/map']), mapDescription(colleges.length)],
      ...(['/colleges', '/learn', '/training', '/about', '/for-coaches', '/privacy', '/ai-info'] as const)
        .map((p) => [`${p.slice(1)}/index.html`, fullTitleFor(PAGE_META[p]), PAGE_META[p].description] as [string, string, string]),
      ...colleges.map((c) => [`colleges/${c.slug}/index.html`, `${collegeTitle(c)} | ${SITE_NAME}`, collegeMetaDescription(c)] as [string, string, string]),
    ];
    for (const [file, title, description] of routes) {
      const html = distFile(file)!;
      expect(titleOf(html), file).toBe(title);
      expect(descOf(html), file).toBe(description);
      expect(html, file).toContain('<meta property="og:site_name" content="Rugby Campus" />');
    }
  });
  it.runIf(hasDist)('prerendered H1s match the live page H1s', () => {
    expect(h1Of(distFile('index.html')!)).toBe(HOME_HEADLINE);
    expect(h1Of(distFile('colleges/index.html')!)).toBe('College rugby programs in America');
    expect(src('src/pages/Colleges.tsx')).toContain('>College rugby programs in America</h1>');
    expect(h1Of(distFile('map/index.html')!)).toBe('Interactive college rugby map');
    expect(src('src/pages/MapPage.tsx')).toContain('>Interactive college rugby map</h1>');
    expect(src('src/pages/CollegeDetail.tsx')).toContain('{college.name} Rugby</h1>');
    for (const c of colleges) expect(h1Of(distFile(`colleges/${c.slug}/index.html`)!), c.slug).toBe(`${c.name} Rugby`);
  });
  it('/map keeps a plain link to every program', () => {
    const map = src('src/pages/MapPage.tsx');
    expect(map).toContain('alphabetical.map((c) =>');
    expect(map).toContain('href={`/colleges/${c.slug}`}');
  });
  it.runIf(hasDist)('static profiles carry the public links, and never a gated coach email', () => {
    for (const c of colleges) {
      const html = distFile(`colleges/${c.slug}/index.html`)!;
      if (c.coachEmail) expect(html, c.slug).not.toContain(c.coachEmail);
      expect(html, c.slug).toContain('>University website</a>');
      if (c.rugbyProgramUrl) expect(html, c.slug).toContain('>Rugby program</a>');
      if (c.recruitmentFormUrl) expect(html, c.slug).toContain('>Recruitment form</a>');
      if (c.clubContactEmail) expect(html, c.slug).toContain(`mailto:${c.clubContactEmail}`);
    }
  });
  it.runIf(hasDist)('homepage prerender states the season once and each tier\'s meaning', () => {
    const home = distFile('index.html')!;
    expect(home.split(SEASON_LINE.replace(/'/g, '&#x27;')).length + home.split(SEASON_LINE).length - 2).toBe(1);
    expect(home).not.toContain('early-season rankings');
    expect(home).toContain('Regularly in the hunt for national titles.');
  });
  it.runIf(hasDist)('structured data: unordered list, two memberships for dual programs, Home crumb first', () => {
    expect(distFile('colleges/index.html')).toContain('"itemListOrder":"https://schema.org/ItemListUnordered"');
    const dual = colleges.find((c) => /dual/i.test(c.affiliation))!;
    const html = distFile(`colleges/${dual.slug}/index.html`)!;
    expect(html).toContain('"memberOf":[{"@type":"SportsOrganization","name":"NCR D1"},{"@type":"SportsOrganization","name":"CRAA D1A"}]');
    expect(html).toContain('{"@type":"ListItem","position":1,"name":"Home","item":"https://www.rugbycampus.org/"}');
  });
});

describe('UI copy (Prompt 14) and the directory (Prompt 10)', () => {
  it('one tier-basis line, no "early-season rankings", no "Division I programs"', () => {
    expect(SEASON_LINE).toMatch(/^2026–27 season · tiers based on recent seasons' results$/);
    for (const f of ['src/components/TierNote.tsx', 'src/pages/Colleges.tsx', 'scripts/prerender.mjs']) {
      expect(src(f), f).not.toContain('early-season');
      expect(src(f), f).not.toContain('Division I programs');
    }
    expect(src('src/pages/Colleges.tsx')).toContain('programs across CRAA D1A and NCR D1');
  });
  it('directory rows get a muted second line with the yearly cost', () => {
    const brown = colleges.find((c) => c.slug === 'brown-university')!;
    expect(directoryLine(brown, F[brown.slug])).toMatch(/^NCR D1 · (Varsity · |Club · )?about US\$\d+k a year/);
    expect(directoryLine(brown, undefined)).toBe(brown.affiliation + (brown.programType === 'Varsity' || brown.programType === 'Club' ? ` · ${brown.programType}` : ''));
    expect(src('src/pages/Colleges.tsx')).toContain('COST_DISCLAIMER');
  });
  it('homepage: gold "Find colleges", text-link map, white-outline newsletter button, footer newsletter hidden on /', () => {
    const home = src('src/pages/Home.tsx');
    expect(home).toMatch(/btn bg-gold text-dark[^"]*">Find colleges/);
    expect(home).not.toMatch(/btn[^"]*bg-navy[^"]*">\s*Explore the map/);
    expect(home).toContain('border border-white/70 text-white');
    expect(home).not.toContain('recruitment windows');
    expect(src('src/components/Footer.tsx')).toContain("location !== '/'");
    expect(src('src/components/Footer.tsx')).toContain("'Subscribe'");
  });
});

describe('the map (Prompt 6)', () => {
  it('pins name their tier and carry a thin dark outline; popups say "NCR D1 · Tier 2"', () => {
    const c = colleges.find((x) => x.tier === 'playoff')!;
    expect(pinLabel(c)).toBe(`${c.name}, Tier 2`);
    expect(pinSpec(c).html).toContain('rgba(7,27,51,0.4)');
    expect(src('src/lib/mapMarkup.ts')).toContain("${escHtml(c.affiliation)} · ${escHtml(TIER_LABELS[c.tier])}");
    expect(src('src/lib/mapMarkup.ts')).not.toMatch(/font-size:1[01]px/);
  });
  it('both engines cluster overlapping pins; phones start on the eastern US; height uses dvh; legend is inline', () => {
    expect(src('src/lib/vectorMap.ts')).toContain('cluster: true');
    expect(src('src/lib/vectorMap.ts')).toContain('getClusterExpansionZoom');
    expect(src('src/lib/rasterMap.ts')).toContain("import 'leaflet.markercluster'");
    expect(src('src/lib/rasterMap.ts')).toContain('markerClusterGroup');
    expect(src('src/components/CollegeMap.tsx')).toContain('PHONE_START');
    expect(src('src/pages/MapPage.tsx')).toContain('100dvh');
    expect(src('src/pages/MapPage.tsx')).not.toContain('absolute bottom-4 left-4');
  });
});

describe('page weight and security headers (Prompt 12)', () => {
  it('logos are re-exported small; the Organization logo stays large', () => {
    for (const f of ['public/logo.png', 'public/logo-white.png']) expect(statSync(new URL(f, root)).size, f).toBeLessThan(12 * 1024);
    expect(src('scripts/prerender.mjs')).toContain('/logo-org.png');
    expect(src('src/components/Navigation.tsx')).toContain('width={97} height={36}');
  });
  it('every program has a 1200×630 share card under 150 KB', () => {
    for (const c of colleges) {
      const card = collegeShareCard(c.slug)!;
      const u = new URL(`public${card}`, root);
      expect(existsSync(u), card).toBe(true);
      expect(statSync(u).size, card).toBeLessThan(150 * 1024);
    }
  });
  it('the main bundle no longer imports the guides, and the password middleware is gone', () => {
    expect(src('src/pages/Home.tsx')).not.toMatch(/import \{[^}]*articles[^}]*\} from '@\/data\/articles'/);
    expect(src('src/pages/Privacy.tsx')).not.toContain("from '@/data/articles'");
    expect(src('src/components/ProfileFacts.tsx')).not.toContain('collegeSearchFacts.json');
    expect(existsSync(new URL('middleware.ts', root))).toBe(false);
  });
  it('a report-only Content-Security-Policy covers fonts, Supabase, both map tile hosts and the map worker', () => {
    const all = vercel.headers.flatMap((h) => h.headers);
    const csp = all.find((h) => h.key === 'Content-Security-Policy-Report-Only')?.value ?? '';
    for (const s of ["default-src 'self'", 'https://fonts.googleapis.com', 'https://fonts.gstatic.com', 'https://*.supabase.co', 'https://tiles.openfreemap.org', 'https://basemap.nationalmap.gov', "worker-src 'self' blob:"]) expect(csp).toContain(s);
    expect(all.some((h) => h.key === 'Content-Security-Policy')).toBe(false);
  });
});

describe('privacy and emails (Prompts 9 and 13)', () => {
  it('privacy notice: retention, US storage, rights, under-18s, Upstash, cookieless analytics; no "Notify me" row', () => {
    const p = src('src/components/PrivacyNotice.tsx');
    for (const s of ['two years after your last email from me', 'store data in the United States', "I'll show you or delete your details", 'Upstash', "parent or guardian's email",
      'Your email is never sold, rented or passed to colleges, coaches, agencies or advertisers.', "Page counts come from Vercel Web Analytics. It uses no cookies and doesn't collect personal data."]) expect(p, s).toContain(s);
    expect(p).not.toContain('"Notify me" on a guide');
    expect(p).not.toContain('Nothing is collected unless you fill in a form');
  });
  it('coach emails unlock only when the address saved', () => {
    const u = src('src/components/CoachEmailUnlock.tsx');
    expect(u).toMatch(/const saved = await captureEmail\(email, 'coach_unlock'\);[\s\S]*if \(!saved\) \{ setSaveFailed\(true\); return; \}[\s\S]*rememberEmailUnlock\(\);/);
    expect(u).toContain("That didn't save. Please try again.");
  });
  it('coaching form: Player, Parent or guardian, Other; WhatsApp optional; minimum age 13', () => {
    const f = src('src/components/CoachingEnquiry.tsx');
    expect(f).toContain("['player', 'Player'], ['parent', 'Parent or guardian'], ['other', 'Other']");
    expect(f).toContain('export const MIN_AGE = 13;');
    expect(f).toContain("I'll copy your parent into every message.");
    expect(f).not.toMatch(/name="whatsapp" type="tel" required/);
    expect(f).toContain("I'll be in touch by email to set up an intro chat (copying your parent if you're under 18).");
  });
  it('"How did you find us?" offers Friend or family and Facebook / parent group', () => {
    expect(src('src/lib/foundUs.ts')).toContain("{ id: 'friend_family', label: 'Friend or family' }");
    expect(src('src/lib/foundUs.ts')).toContain("{ id: 'facebook_parent_group', label: 'Facebook / parent group' }");
  });
});
