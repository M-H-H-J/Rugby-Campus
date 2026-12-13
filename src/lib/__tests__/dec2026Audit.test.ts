// December 2026 site audit: admissions table, the 2026 NCR D1 season, verified data fixes, need-based aid, small copy fixes.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { colleges, collegeUpdated, SEASON_LABEL, TIER_DISCLAIMER } from '@/data/colleges';
import { articles } from '@/data/articles';
import { KEY_FACTS } from '@/data/siteFacts';
import { coachEmailBody } from '@/data/coachEmailTemplate';
import { COLLEGE_ALIASES, hasExactAlias, matchesCollegeQuery } from '@/lib/collegeAliases';
import factsFile from '@/data/collegeSearchFacts.json';
import type { FactsFile } from '@/lib/search/facts';

const root = new URL('../../../', import.meta.url);
const src = (p: string) => readFileSync(new URL(p, root), 'utf8');
const F = (factsFile as unknown as FactsFile).colleges;
const bySlug = (s: string) => colleges.find((c) => c.slug === s)!;
const guide = (s: string) => articles.find((a) => a.slug === s)!;
const best = guide('best-rugby-colleges-usa').content;

const sqlBlock = (sql: string, slug: string) => {
  const body = sql.split('\nBEGIN;')[1].split('\nCOMMIT;')[0];
  return [...body.matchAll(/UPDATE public\.colleges SET ([\s\S]*?)\s*WHERE slug = '([^']+)';/g)].filter((m) => m[2] === slug).map((m) => m[1]).join('\n');
};
const safeSql = (sql: string, tierLines: string[] = []) => {
  let body = sql.split('\nBEGIN;')[1].split('\nCOMMIT;')[0];
  for (const l of tierLines) { expect(body).toContain(l); body = body.replace(l, ''); }
  expect(body).not.toMatch(/\b(INSERT|DELETE|DROP|TRUNCATE|ALTER)\b/i);
  expect(body).not.toMatch(/\b(tier|coach_name|affiliation|conference)\s*=/);
};

describe('admissions table (Prompt 1)', () => {
  it('Brown and Dartmouth require the SAT/ACT; Fairfield admits 21%', () => {
    expect(F['brown-university'].test_policy).toBe('required');
    expect(F['dartmouth-college'].test_policy).toBe('required');
    expect(F['fairfield-university'].acceptance_rate).toBe(21);
    expect(best).toContain('| [Dartmouth College](/colleges/dartmouth-college) | 5% | Required | 2 |');
    expect(best).toContain('| [Fairfield University](/colleges/fairfield-university) | 21% | Optional | 3 |');
  });
  it('the table note and an accurate intro', () => {
    expect(best).toContain('Notre Dame requires the SAT or ACT again from fall 2028 entry. Dartmouth accepts IB, A-level or national exam results from schools outside the US. Testing rules change: check each admissions page before you book or skip a test.');
    expect(best).not.toContain('on every profile');
    expect(best).toContain('Every profile shows the admit rate');
  });
});

const NCR = ['walsh-university', 'st-bonaventure-university', 'marian-university', 'brown-university', 'queens-university-of-charlotte', 'southern-nazarene-university', 'indiana-university', 'kutztown-university'];

describe('2026 NCR D1 season (Prompt 2)', () => {
  it('Walsh: 2026 champions over St. Bonaventure, 2023 badge kept', () => {
    const c = bySlug('walsh-university');
    expect(c.description).toMatch(/^Walsh won the 2026 NCR Division 1 national title, beating defending champions St\. Bonaventure 17–13 in Houston\. The program was born from the ruins of the Notre Dame College rugby program, with the majority of the players and coaching staff transitioning when NDC closed in 2024\./);
    expect(c.badges).toEqual(expect.arrayContaining(['2026 NCR D1 National Champions', '2023 NCR D1 Champions (as Notre Dame College)']));
  });
  it('every playoff team carries its 2026 result, with the score', () => {
    expect(bySlug('st-bonaventure-university').achievements).toContain('2026 NCR D1 Finalists (lost 17–13 to Walsh)');
    expect(bySlug('st-bonaventure-university').badges).toContain('2025 NCR D1 National Champions');
    expect(bySlug('marian-university').badges).toContain('2026 NCR D1 semifinalists');
    expect(bySlug('marian-university').description).toMatch(/^Marian reached the 2026 NCR Division 1 semifinals/);
    expect(bySlug('brown-university').badges).toContain('2026 NCR D1 semifinalists');
    expect(bySlug('queens-university-of-charlotte').description).toContain('Fall 2026 ended with a 31–0 quarterfinal loss to Brown.');
    expect(bySlug('southern-nazarene-university').badges).toContain('2026 NCR D1 quarterfinalists');
    expect(bySlug('southern-nazarene-university').description).toContain('44–17 play-in game to St. Bonaventure on 16 November 2025');
    expect(bySlug('indiana-university').achievements).toContain('2026 NCR D1 quarterfinalists (lost 50–37 to Walsh)');
    expect(bySlug('kutztown-university').achievements).toContain('2026 NCR D1 quarterfinalists (lost 54–19 to St. Bonaventure)');
  });
  it('no 2026 results written for the programs still waiting on a source', () => {
    for (const s of ['wheeling-university', 'belmont-abbey-college', 'university-of-notre-dame', 'dartmouth-college']) {
      const c = bySlug(s);
      expect([c.description, ...c.badges, ...c.achievements].join(' '), s).not.toMatch(/fall 2026|2026 NCR/);
    }
  });
  it('only Air Force moved tier (to Tier 4, approved by Hugh); Walsh, Marian and Thomas More kept theirs', () => {
    const count = (t: string) => colleges.filter((c) => c.tier === t).length;
    expect([count('championship'), count('playoff'), count('competitive'), count('emerging')]).toEqual([8, 13, 13, 16]);
    expect(bySlug('united-states-air-force-academy').tier).toBe('emerging');
    expect(F['united-states-air-force-academy'].rugby_tier).toBe('emerging');
    expect(bySlug('thomas-more-university').tier).toBe('emerging');
    expect(bySlug('walsh-university').tier).toBe('playoff');
    expect(bySlug('marian-university').tier).toBe('competitive');
  });
  it('guides name Walsh as the latest NCR D1 champion', () => {
    expect(best).toContain('| NCR D1 | Fall | Walsh (2026, beat St. Bonaventure 17–13) |');
    expect(best).toContain('### Walsh, St. Bonaventure and Brown (NCR D1)');
    expect(best).toContain('In NCR D1, Walsh (2026 champions), St. Bonaventure (2025 champions) and Brown are the names at the top.');
    const die = guide('when-college-rugby-programs-die');
    expect(die.content).toContain('In December 2026, Walsh won the NCR D1 national title.');
    expect(die.content).not.toContain('legitimate NCR D1 side now');
    expect(guide('best-rugby-colleges-usa').updatedDate).toBe('2026-12-13');
    expect(die.updatedDate).toBe('2026-12-13');
  });
  it('site facts keep 2025 and add 2026', () => {
    expect(KEY_FACTS).toContain('St. Bonaventure won the 2025 NCR D1 National Championship over Queens.');
    expect(KEY_FACTS).toContain('Walsh University won the 2026 NCR D1 National Championship, beating St. Bonaventure 17–13 in Houston.');
  });
  const sql = src('supabase/manual/2026-12-13-ncr-2026-season.sql');
  it.each(NCR)('%s: SQL matches colleges.ts exactly', (slug) => {
    const b = sqlBlock(sql, slug); const c = bySlug(slug);
    expect(b).toContain(`description = $d$${c.description}$d$`);
    expect(b).toContain(`badges = $j$${JSON.stringify(c.badges)}$j$::jsonb`);
    expect(b).toContain(`achievements = $j$${JSON.stringify(c.achievements)}$j$::jsonb`);
  });
  it('season SQL is idempotent and touches no tier, coach or MLR column', () => {
    safeSql(sql);
    expect(sql.split('\nBEGIN;')[1].split('\nCOMMIT;')[0]).not.toMatch(/\b(coach_email|draft_picks|mlr_\w+)\s*=/);
  });
});

describe('verified data fixes (Prompt 3)', () => {
  it('contacts and links', () => {
    expect(bySlug('saint-mary-s-college-of-california')).toMatchObject({ clubContactName: "Saint Mary's Men's Rugby", clubContactEmail: 'mensrugby@stmarys-ca.edu' });
    expect(bySlug('saint-mary-s-college-of-california').recruitmentFormUrl).toMatch(/^https:\/\//);
    expect(bySlug('university-of-california-santa-cruz').rugbyProgramUrl).toBe('https://goslugs.com/sports/2025/7/14/mensrugby.aspx');
    expect(bySlug('the-ohio-state-university').rugbyProgramUrl).toBe('https://www.osurugby.com/');
    expect(bySlug('arkansas-state-university')).toMatchObject({ rugbyProgramUrl: 'https://www.astate.edu/a/rugby', coachName: '', coachEmail: '' });
    expect(bySlug('university-of-arizona').recruitmentFormUrl).toBe('https://www.arizonarugby.org/recruits');
    expect(bySlug('university-of-notre-dame').recruitmentFormUrl).toBe('https://rugby.nd.edu/recruits/');
    expect(bySlug('university-of-michigan').recruitmentFormUrl).toBe('https://www.mrugby.com/recruiting/');
    expect(bySlug('university-of-colorado-boulder').recruitmentFormUrl).toMatch(/^https:\/\/docs\.google\.com\/forms\//);
  });
  it('facts', () => {
    expect(bySlug('university-of-california-santa-cruz')).toMatchObject({ draftPicks: 1, mlrPlayed: 1, mlrUnconfirmed: 0, mlrNoAppearance: 0, mlrNotYet: 0 });
    const w = bySlug('wheeling-university');
    expect(w.description).toMatch(/^Wheeling has won three straight national 7s titles \(CRC, 2024–2026\)\./);
    expect(w.achievements).toEqual(['2024 CRC National 7s champions', '2025 CRC National 7s champions', '2026 CRC National 7s champions']);
    expect(bySlug('siena-college').name).toBe('Siena University');
    expect(best).not.toContain('Siena College');
    expect(bySlug('grand-canyon-university').description).toContain('went 7–5');
    expect(bySlug('university-of-mary-washington').achievements).toContain("2018 Men's D1AA National Champions (beat Dartmouth 38–30)");
    expect(bySlug('western-washington-university').achievements).toContain('2026 CRAA D1AA 15s National Champions (beat Iowa State 19–13)');
    for (const s of ['wingate-university', 'aquinas-college']) expect(bySlug(s).season, s).toBe('Fall 15s; spring 7s (played the 2026 CRC national 7s)');
  });
  it('squad sizes come from 2026–27 rosters; Utah and Santa Clara untouched', () => {
    const SQUADS: Record<string, number> = { 'kutztown-university': 40, 'belmont-abbey-college': 45, 'siena-college': 51, 'thomas-more-university': 24, 'mckendree-university': 26 };
    for (const [s, n] of Object.entries(SQUADS)) {
      expect(bySlug(s).playerCount, s).toBe(n);
      expect(bySlug(s).playerCountNote, s).toBe(`${n} players (2026–27 roster)`);
    }
    expect(bySlug('university-of-utah').playerCount).toBe(42);
    expect(bySlug('santa-clara-university').playerCount).toBe(40);
  });
  const sql = src('supabase/manual/2026-12-13-audit-data-fixes.sql');
  it('every Supabase-owned change is in the audit SQL, matching colleges.ts', () => {
    safeSql(sql, ["UPDATE public.colleges SET tier = 'emerging' WHERE slug = 'united-states-air-force-academy';"]);
    expect(sqlBlock(sql, 'mckendree-university')).toContain("coach_email = 'clwyper@mckendree.edu'");
    expect(sqlBlock(sql, 'kutztown-university')).toContain("coach_email = 'jduke@kutztown.edu'");
    for (const s of ['saint-mary-s-college-of-california', 'university-of-arizona', 'university-of-notre-dame', 'university-of-michigan', 'university-of-colorado-boulder']) {
      expect(sqlBlock(sql, s), s).toContain(`recruitment_form_url = '${bySlug(s).recruitmentFormUrl}'`);
    }
    const ucsc = sqlBlock(sql, 'university-of-california-santa-cruz');
    for (const x of ['draft_picks = 1', 'mlr_played = 1', 'mlr_unconfirmed = 0', 'mlr_no_appearance = 0', 'mlr_not_yet = 0', `badges = $j$${JSON.stringify(bySlug('university-of-california-santa-cruz').badges)}$j$::jsonb`]) expect(ucsc).toContain(x);
    expect(sqlBlock(sql, 'siena-college')).toContain("name = 'Siena University'");
    for (const s of ['wheeling-university', 'siena-college', 'grand-canyon-university']) expect(sqlBlock(sql, s), s).toContain(`description = $d$${bySlug(s).description}$d$`);
    for (const s of ['wheeling-university', 'university-of-mary-washington', 'western-washington-university']) expect(sqlBlock(sql, s), s).toContain(`achievements = $j$${JSON.stringify(bySlug(s).achievements)}$j$::jsonb`);
    for (const s of ['kutztown-university', 'belmont-abbey-college', 'siena-college', 'thomas-more-university', 'mckendree-university']) expect(sqlBlock(sql, s), s).toContain(`player_count = ${bySlug(s).playerCount}`);
  });
  it('every changed profile has a December lastmod', () => {
    for (const s of [...NCR, 'mckendree-university', 'saint-mary-s-college-of-california', 'university-of-california-santa-cruz', 'the-ohio-state-university', 'arkansas-state-university', 'university-of-arizona', 'university-of-notre-dame', 'university-of-michigan', 'university-of-colorado-boulder', 'wheeling-university', 'siena-college', 'grand-canyon-university', 'university-of-mary-washington', 'western-washington-university', 'wingate-university', 'aquinas-college', 'belmont-abbey-college', 'thomas-more-university', 'fairfield-university', 'united-states-air-force-academy']) {
      expect(collegeUpdated(s), s).toBe('2026-12-13');
    }
  });
});

describe('need-based aid and recruitment guide (Prompt 4)', () => {
  const aid = guide('rugby-scholarships-explained');
  const rec = guide('how-college-rugby-recruitment-works');
  it('need-based aid is the third type, with the Brown, Dartmouth and Notre Dame facts', () => {
    expect(aid.content).toContain('| Need-based aid | The university\'s financial aid office | Mostly wealthy private universities | What would my family pay after need-based aid? Do I apply for aid when I apply for admission? |');
    expect(aid.content).not.toContain('What academic aid could my grades and scores earn?');
    for (const s of ['give no athletic or merit scholarships', 'need-blind for international applicants from the Class of 2029', 'meets 100% of demonstrated need', 'CSS Profile']) expect(aid.content, s).toContain(s);
    expect(best).toContain('- **Need-based aid:** Brown, Dartmouth and Notre Dame');
    expect(aid.updatedDate).toBe('2026-12-13');
  });
  it('apply on time, and the I-20 steps', () => {
    expect(rec.content).not.toContain("won't move the needle");
    expect(rec.content).toContain("Apply to the university on its normal timeline as well. A coach's support helps, and many coaches will guide you through it, but it doesn't replace the application, and at selective schools admission is decided on your grades.");
    expect(rec.content).toContain("International players: once you're admitted, have accepted your place and shown you can pay for the first year, the school sends your I-20. Then pay the SEVIS fee and book your visa interview. You can arrive up to 30 days before classes start. This isn't visa advice; check with the school's international office.");
    expect(rec.updatedDate).toBe('2026-12-13');
  });
});

describe('small copy fixes (Prompt 14)', () => {
  it('one tier-basis sentence, no "early-season rankings"', () => {
    expect(SEASON_LABEL).toBe("2026–27 season · tiers based on recent seasons' results");
    expect(TIER_DISCLAIMER).not.toMatch(/early-season/);
  });
  it('"Notre Dame College" and "NDC" find Walsh, not Notre Dame (Indiana)', () => {
    expect(COLLEGE_ALIASES['walsh-university']).toEqual(['notre dame college', 'ndc']);
    const walsh = bySlug('walsh-university'); const nd = bySlug('university-of-notre-dame');
    expect(matchesCollegeQuery(walsh, 'Notre Dame College', hasExactAlias(colleges, 'Notre Dame College'))).toBe(true);
    expect(matchesCollegeQuery(nd, 'Notre Dame College', hasExactAlias(colleges, 'Notre Dame College'))).toBe(false);
    expect(matchesCollegeQuery(walsh, 'NDC', hasExactAlias(colleges, 'NDC'))).toBe(true);
    expect(matchesCollegeQuery(nd, 'NDC', hasExactAlias(colleges, 'NDC'))).toBe(false);
  });
  it('when-programs-die: Central Washington, Quinnipiac and the NDC closure date', () => {
    const die = guide('when-college-rugby-programs-die').content;
    expect(die).toContain("cut its men's and women's varsity rugby programs, announced on 15 April 2025");
    expect(die).toContain('A federal judge declined to block the move to club while the Title IX lawsuit over it goes ahead.');
    expect(die).toContain('On 29 February 2024, less than three months later');
  });
  it('the recruitment guide shows the profile template, with grades and start year', () => {
    const rec = guide('how-college-rugby-recruitment-works').content;
    const body = coachEmailBody('[college]');
    expect(body).toContain('[your grades');
    expect(body).toContain("[the year you'd start]");
    for (const line of body.split('\n').filter(Boolean)) expect(rec, line).toContain(`*${line}*`);
    expect(src('src/components/CoachEmailUnlock.tsx')).toContain('coachEmailBody(collegeName)');
  });
});
