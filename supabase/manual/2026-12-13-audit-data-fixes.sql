-- ============================================================================
-- RUN ORDER: run this ONLY AFTER this PR is merged AND its production deploy on
-- https://www.rugbycampus.org shows Ready in Vercel. Run it after every 2026-11 file.
-- Order against 2026-12-13-ncr-2026-season.sql doesn't matter: they set different columns
-- (that file sets Kutztown's description, badges and achievements; this one its coach email and squad).
-- ============================================================================
-- Rugby Campus December 2026 audit, Prompt 3: verified contact, link, fact and squad-size fixes.
-- REVIEW, THEN RUN BY HAND in Supabase -> SQL Editor. Not run by the PR that added it.
-- Mirrors the same values in src/data/colleges.ts (a test checks they match).
-- Safe to run twice: every statement sets a fixed value by slug. No inserts or deletes.
-- Not touched: coach_name, affiliation, conference. coach_email changes for McKendree and Kutztown only.
-- Tier: one change, approved by Hugh on PR #25: Air Force moves from Tier 2 (playoff) to Tier 4 (emerging).
--   Walsh, Marian and Thomas More keep their tiers.
-- Bundle-only fields (no column, nothing to run): Saint Mary's club inbox, the Wingate and Aquinas
-- season notes, and the roster notes beside each squad size.
-- Wrapped in one transaction: if any line fails, nothing changes.
--
-- Sources (from the audit):
--   McKendree coach email: mckbearcats.com coaches page, 2026–27.  Kutztown: kubears.com coaches page, 2026–27.
--   Saint Mary's: recruiting questionnaire linked from stmarys-ca.edu/athletics/club-sports/mens-rugby.
--   Colorado: prospective-player Google Form linked from colorado.edu/sportclubs/mens-sports/mens-rugby.
--   UC Santa Cruz MLR: Jackson Zabierek, 2023 draft (Rugby ATL), 28 MLR games per NARDB.
--   Siena College became Siena University in fall 2025; the slug stays siena-college.

-- PREVIEW (optional, run first): the rows this file touches, as they are now.
SELECT slug, name, tier, coach_email, recruitment_form_url, rugby_program_url, draft_picks, mlr_played, player_count, achievements
  FROM public.colleges
 WHERE slug IN ('united-states-air-force-academy','mckendree-university','kutztown-university','saint-mary-s-college-of-california','university-of-arizona','university-of-notre-dame','university-of-michigan','university-of-colorado-boulder','university-of-california-santa-cruz','the-ohio-state-university','arkansas-state-university','wheeling-university','siena-college','grand-canyon-university','university-of-mary-washington','western-washington-university','belmont-abbey-college','thomas-more-university')
 ORDER BY slug;

BEGIN;

-- Contacts and links. Coach emails are owned by this table (remoteCoachField), so these two lines are what make them live.

UPDATE public.colleges SET coach_email = 'clwyper@mckendree.edu'
 WHERE slug = 'mckendree-university';

UPDATE public.colleges SET coach_email = 'jduke@kutztown.edu'
 WHERE slug = 'kutztown-university';

UPDATE public.colleges SET recruitment_form_url = 'https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjI2MjY=-1CjxtKeH3Ig=&ptype=recruit'
 WHERE slug = 'saint-mary-s-college-of-california';

UPDATE public.colleges SET recruitment_form_url = 'https://www.arizonarugby.org/recruits'
 WHERE slug = 'university-of-arizona';

UPDATE public.colleges SET recruitment_form_url = 'https://rugby.nd.edu/recruits/'
 WHERE slug = 'university-of-notre-dame';

UPDATE public.colleges SET recruitment_form_url = 'https://www.mrugby.com/recruiting/'
 WHERE slug = 'university-of-michigan';

UPDATE public.colleges SET recruitment_form_url = 'https://docs.google.com/forms/d/e/1FAIpQLScfISRuar-A7I7ypuxITLFjseHKBUk-OK89frOuA0fvw2SjWg/viewform'
 WHERE slug = 'university-of-colorado-boulder';

-- Program links. The bundle wins for this field; set here so the table agrees.

UPDATE public.colleges SET rugby_program_url = 'https://goslugs.com/sports/2025/7/14/mensrugby.aspx'
 WHERE slug = 'university-of-california-santa-cruz';

UPDATE public.colleges SET rugby_program_url = 'https://www.osurugby.com/'
 WHERE slug = 'the-ohio-state-university';

UPDATE public.colleges SET rugby_program_url = 'https://www.astate.edu/a/rugby'
 WHERE slug = 'arkansas-state-university';

-- Facts.

UPDATE public.colleges SET draft_picks = 1,
       mlr_played = 1,
       mlr_unconfirmed = 0,
       mlr_no_appearance = 0,
       mlr_not_yet = 0,
       badges = $j$["1 drafted into MLR · 1 played"]$j$::jsonb
 WHERE slug = 'university-of-california-santa-cruz';

UPDATE public.colleges SET description = $d$Wheeling has won three straight national 7s titles (CRC, 2024–2026). In fall 2025, its first season in the ARC, the Cardinals beat Dartmouth 38–33 in an NCR Division 1 play-in game, then lost 45–28 to Queens in the quarterfinals. Wheeling is a small Catholic university in Wheeling, West Virginia.$d$,
       achievements = $j$["2024 CRC National 7s champions","2025 CRC National 7s champions","2026 CRC National 7s champions"]$j$::jsonb
 WHERE slug = 'wheeling-university';

UPDATE public.colleges SET name = 'Siena University',
       description = $d$Siena went 3–5 in the Liberty Conference in fall 2025, including a 45–17 win over Fordham and one-point losses to Fairfield (28–27) and Iona (30–29). Siena, which became Siena University in fall 2025, is a private Franciscan school in Loudonville, just outside Albany, New York.$d$
 WHERE slug = 'siena-college';

UPDATE public.colleges SET description = $d$Grand Canyon went 7–5 in 2025–26 as a D1A independent and reached the 2026 playoffs, losing 41–35 at Arizona in the first round. Rugby runs through GCU Club Sports in Phoenix, Arizona.$d$
 WHERE slug = 'grand-canyon-university';

UPDATE public.colleges SET achievements = $j$["2017 Men's D1AA Fall Champions","2018 Men's D1AA National Champions (beat Dartmouth 38–30)","2025 D1A Challenger Cup champions"]$j$::jsonb
 WHERE slug = 'university-of-mary-washington';

UPDATE public.colleges SET achievements = $j$["2026 CRAA D1AA 15s National Champions (beat Iowa State 19–13)"]$j$::jsonb
 WHERE slug = 'western-washington-university';

-- Tier (Hugh, PR #25): Air Force missed the D1A playoffs in 2025 and 2026.

UPDATE public.colleges SET tier = 'emerging' WHERE slug = 'united-states-air-force-academy';

-- Squad sizes (2026–27 rosters). The bundle wins for player_count; set here so the table agrees.

UPDATE public.colleges SET player_count = 40 WHERE slug = 'kutztown-university';

UPDATE public.colleges SET player_count = 45 WHERE slug = 'belmont-abbey-college';

UPDATE public.colleges SET player_count = 51 WHERE slug = 'siena-college';

UPDATE public.colleges SET player_count = 24 WHERE slug = 'thomas-more-university';

UPDATE public.colleges SET player_count = 26 WHERE slug = 'mckendree-university';

COMMIT;

-- VERIFY
SELECT slug, coach_email FROM public.colleges WHERE slug IN ('mckendree-university','kutztown-university') ORDER BY slug;
  -- kutztown-university jduke@kutztown.edu, mckendree-university clwyper@mckendree.edu
SELECT name FROM public.colleges WHERE slug = 'siena-college';                                     -- Siena University
SELECT draft_picks, mlr_played FROM public.colleges WHERE slug = 'university-of-california-santa-cruz';  -- 1, 1
SELECT count(*) FROM public.colleges WHERE recruitment_form_url <> '' AND slug IN ('saint-mary-s-college-of-california','university-of-arizona','university-of-notre-dame','university-of-michigan','university-of-colorado-boulder');  -- 5
SELECT tier FROM public.colleges WHERE slug = 'united-states-air-force-academy';   -- emerging
SELECT tier, count(*) FROM public.colleges GROUP BY tier ORDER BY tier;            -- championship 8, competitive 13, emerging 16, playoff 13
