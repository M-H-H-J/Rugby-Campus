-- ============================================================================
-- RUN ORDER: run this ONLY AFTER this PR is merged AND its production deploy on
-- https://www.rugbycampus.org shows Ready in Vercel. Run it after every 2026-11 file.
-- Why: the table wins over the bundle for description, badges and achievements.
-- ============================================================================
-- Rugby Campus December 2026 audit, Prompt 2: the 2026 NCR Men's D1 playoffs (final 12 Dec 2026, Houston).
-- Source: ncr.rugby/news/2026/walsh-university-claims-mens-di-throne/ and the NCR bracket.
--   QFs: St. Bonaventure 54–19 Kutztown, Brown 31–0 Queens, Walsh 50–37 Indiana, Marian 38–24 Southern Nazarene.
--   SFs: St. Bonaventure 21–18 Brown, Walsh 23–5 Marian.  Final: Walsh 17–13 St. Bonaventure.
-- Southern Nazarene also gets its 2025 play-in loss (44–17 to St. Bonaventure, 16 Nov 2025).
-- REVIEW, THEN RUN BY HAND in Supabase -> SQL Editor. Not run by the PR that added it.
-- Mirrors the same values in src/data/colleges.ts (a test checks they match).
-- Safe to run twice: every statement sets a fixed value by slug. No inserts or deletes.
-- Not touched: tier, coach_name, coach_email, affiliation, conference, MLR numbers.
-- No 2026 results for Wheeling, Belmont Abbey, Notre Dame or Dartmouth: they need a source first.
-- Wrapped in one transaction: if any line fails, nothing changes.

-- PREVIEW (optional, run first): the rows this file touches, as they are now.
SELECT slug, tier, badges, achievements, left(description, 90) AS description_start
  FROM public.colleges
 WHERE slug IN ('walsh-university','st-bonaventure-university','marian-university','brown-university','queens-university-of-charlotte','southern-nazarene-university','indiana-university','kutztown-university')
 ORDER BY slug;

BEGIN;

UPDATE public.colleges SET description = $d$Walsh won the 2026 NCR Division 1 national title, beating defending champions St. Bonaventure 17–13 in Houston. The program was born from the ruins of the Notre Dame College rugby program, with the majority of the players and coaching staff transitioning when NDC closed in 2024. On the way to the 2026 final Walsh beat Indiana 50–37 in the quarterfinals and Marian 23–5 in the semifinals. In fall 2025 it reached the NCR Division 1 semifinals and lost to St. Bonaventure. Walsh is a Catholic university in North Canton, Ohio, and plays in the ARC.$d$,
       badges = $j$["2026 NCR D1 National Champions","2023 NCR D1 Champions (as Notre Dame College)","6 drafted into MLR (3 as Notre Dame College) · 3 played"]$j$::jsonb,
       achievements = $j$["2026 NCR D1 National Champions (beat St. Bonaventure 17–13 in the final)","2023 NCR D1 National Champions (as Notre Dame College)","2025 NCR D1 semifinalists"]$j$::jsonb
 WHERE slug = 'walsh-university';

UPDATE public.colleges SET description = $d$St. Bonaventure won the 2025 NCR Division 1 national title, beating Queens 55–19 in the final in Houston. On the way the Bonnies beat Brown 51–7 and Walsh. In fall 2026 they were back in the final, beating Kutztown 54–19 and Brown 21–18 before losing 17–13 to Walsh in Houston. The program was founded in 1975 and plays in the Atlantic Rugby Conference (ARC) in western New York.$d$,
       badges = $j$["2025 NCR D1 National Champions","2026 NCR D1 Finalists","5 drafted into MLR · 2 played"]$j$::jsonb,
       achievements = $j$["2026 NCR D1 Finalists (lost 17–13 to Walsh)","2025 NCR D1 National Champions (beat Queens 55–19 in the final)","2021 NCR D1 National Champions","2023 NCR D1 National Finalists"]$j$::jsonb
 WHERE slug = 'st-bonaventure-university';

UPDATE public.colleges SET description = $d$Marian reached the 2026 NCR Division 1 semifinals, beating Southern Nazarene 38–24 in the quarterfinals before losing 23–5 to Walsh. In 2025 Marian won the Big Rivers Conference title, beating Thomas More in the final, and reached the NCR Division 1 quarterfinals for the first time, losing 30–28 to Walsh. In spring 2026 the Knights won the Big Rivers 7s, beating Rio Grande 33–12 in the final. Marian is a Catholic university in Indianapolis.$d$,
       badges = $j$["2026 NCR D1 semifinalists","1 drafted into MLR · 1 played"]$j$::jsonb,
       achievements = $j$["2026 NCR D1 semifinalists (lost 23–5 to Walsh)","2025 Big Rivers champions","2025 NCR D1 quarterfinalists","2026 Big Rivers 7s champions"]$j$::jsonb
 WHERE slug = 'marian-university';

UPDATE public.colleges SET description = $d$Brown won NCR Division 1 national titles in 2022 and 2024, beating Queens 23–20 in the 2024 final. In fall 2025 the team reached the NCR Division 1 quarterfinals, where it lost 51–7 to eventual champions St. Bonaventure. In fall 2026 Brown beat Queens 31–0 in the quarterfinals, then lost 21–18 to St. Bonaventure in the semifinals. Brown is an Ivy League university in Providence, Rhode Island.$d$,
       badges = $j$["2024 NCR D1 National Champions","2022 NCR D1 National Champions","2026 NCR D1 semifinalists","2 drafted into MLR · 1 played"]$j$::jsonb,
       achievements = $j$["2024 NCR D1 National Champions (beat Queens 23–20 in the final)","2022 NCR D1 National Champions","2026 NCR D1 semifinalists (lost 21–18 to St. Bonaventure)"]$j$::jsonb
 WHERE slug = 'brown-university';

UPDATE public.colleges SET description = $d$Queens reached the 2025 NCR Division 1 final, beating Wheeling 45–28 and Belmont Abbey 19–15 before losing 55–19 to St. Bonaventure. That was a second straight final: Queens lost the 2024 final 23–20 to Brown. Fall 2026 ended with a 31–0 quarterfinal loss to Brown. Tyree Reed was named head coach in April 2025. Queens is in Charlotte, North Carolina, and plays in the ARC.$d$,
       badges = $j$["2025 NCR D1 Finalists","2024 NCR D1 Finalists","4 drafted into MLR · none confirmed played"]$j$::jsonb,
       achievements = $j$["2025 NCR D1 Finalists (lost 55–19 to St. Bonaventure)","2024 NCR D1 Finalists (lost 23–20 to Brown)","2026 NCR D1 quarterfinalists (lost 31–0 to Brown)"]$j$::jsonb
 WHERE slug = 'queens-university-of-charlotte';

UPDATE public.colleges SET description = $d$Southern Nazarene played as an NCR Division 1 independent in fall 2025 and started 3–0, with wins including 24–3 at Wayne State and 56–21 over Drury, then lost a 44–17 play-in game to St. Bonaventure on 16 November 2025. In fall 2026 Southern Nazarene reached the NCR Division 1 quarterfinals and lost 38–24 to Marian. The university fields men's and women's rugby at the SNU Rugby Pitch in Bethany, Oklahoma, in the Oklahoma City area.$d$,
       badges = $j$["2026 NCR D1 quarterfinalists"]$j$::jsonb,
       achievements = $j$["2026 NCR D1 quarterfinalists (lost 38–24 to Marian)","2025 NCR D1 play-in (lost 44–17 to St. Bonaventure)"]$j$::jsonb
 WHERE slug = 'southern-nazarene-university';

UPDATE public.colleges SET description = $d$Indiana went 3–0 to win the Big Ten West in fall 2025 and reached the Big Ten Cup final, losing 12–0 to Notre Dame. The Hoosiers then lost an NCR Division 1 opening-round game 36–29 to Walsh in Bloomington. In fall 2026 Indiana reached the NCR Division 1 quarterfinals and lost 50–37 to Walsh. Indiana also appears on CRAA's D1A team list for 2026–27.$d$,
       badges = $j$["2026 NCR D1 quarterfinalists","3 drafted into MLR · 2 played"]$j$::jsonb,
       achievements = $j$["2026 NCR D1 quarterfinalists (lost 50–37 to Walsh)","7× Big Ten 15s champions"]$j$::jsonb
 WHERE slug = 'indiana-university';

UPDATE public.colleges SET description = $d$Kutztown won the 2022 college 7s national title, beating Dartmouth 17–12 in the final. In fall 2026 Kutztown reached the NCR Division 1 quarterfinals and lost 54–19 to St. Bonaventure. The team plays NCR Division 1 in the ARC, and the university lists it among its sport clubs. Kutztown is a public university in eastern Pennsylvania, between Allentown and Reading.$d$,
       badges = $j$["2026 NCR D1 quarterfinalists","7 drafted into MLR · 5 played"]$j$::jsonb,
       achievements = $j$["2026 NCR D1 quarterfinalists (lost 54–19 to St. Bonaventure)"]$j$::jsonb
 WHERE slug = 'kutztown-university';

COMMIT;

-- VERIFY
SELECT count(*) FROM public.colleges
 WHERE (slug = 'walsh-university' AND badges ? '2026 NCR D1 National Champions' AND badges ? '2023 NCR D1 Champions (as Notre Dame College)')
    OR (slug = 'st-bonaventure-university' AND badges ? '2025 NCR D1 National Champions' AND achievements ? '2026 NCR D1 Finalists (lost 17–13 to Walsh)')
    OR (slug = 'marian-university' AND badges ? '2026 NCR D1 semifinalists')
    OR (slug = 'brown-university' AND badges ? '2026 NCR D1 semifinalists')
    OR (slug = 'queens-university-of-charlotte' AND description LIKE '%31–0 quarterfinal loss to Brown%')
    OR (slug = 'southern-nazarene-university' AND badges ? '2026 NCR D1 quarterfinalists' AND description LIKE '%44–17 play-in%')
    OR (slug = 'indiana-university' AND badges ? '2026 NCR D1 quarterfinalists')
    OR (slug = 'kutztown-university' AND badges ? '2026 NCR D1 quarterfinalists');   -- 8
SELECT tier, count(*) FROM public.colleges GROUP BY tier ORDER BY tier;            -- this file moves no tier. After both 2026-12-13 files (Air Force to emerging): championship 8, competitive 13, emerging 16, playoff 13
