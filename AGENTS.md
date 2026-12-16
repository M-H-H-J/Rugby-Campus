# Rugby Campus — agent context

Read this before making any change. It exists so agents don't re-solve settled decisions or undo deliberate work.

## What this is

Rugby Campus is a free discovery site for aspiring rugby players who want to play at a US college. It profiles 50 men's college rugby programs in America across CRAA D1A and NCR D1, on an interactive map, with coach contacts, conference, squad size, MLR draft and playing numbers (drafted and played are counted separately), campus facts and monthly weather.

Built and owned by **Hugh Johnston** — Australian, recruited to Notre Dame College at 17, captained the side in Rugby East, played PR7s and club rugby in Austin TX, returned as head coach and won the **2023 NCR D1 National Championship** (33–10 over St. Bonaventure in Houston). Notre Dame College has since closed; the program transferred to Walsh University.

That credential is the site's entire competitive moat. Never write copy that dilutes it, and never invent accomplishments beyond it.

**Business model:** free for players; revenue from one-to-one placement/coaching via `/about` (`/work-with-me` 308s there). Hugh cut paid Featured listings in Dec 2026: `/for-coaches` is free profile verification only, and `MONEY_LINE` (footer, `llms.txt`, `llms-full.txt`, `/ai-info`) mentions coaching only. The buyer is usually a **parent**, not the student.

**Live domain:** https://www.rugbycampus.org (apex 308s to www; `SITE_URL` is www) · **Contact:** hello@rugbycampus.org

## Stack

- React 18 + TypeScript + Vite 6, `wouter` for routing, Tailwind (config-driven tokens), `lucide-react` icons
- Native MapLibre GL (`maplibregl.Map`, `Marker`, `Popup`) for the interactive map, with the OpenFreeMap Bright vector style (no API key; Positron read as dark grey, Liberty is busier), loaded only on `/map` (`src/components/CollegeMap.tsx` + `src/lib/vectorMap.ts`). Don't wrap it in Leaflet again (`@maplibre/maplibre-gl-leaflet` made two engines fight on every wheel tick). Never `tile.openstreetmap.org` (not for app traffic) and not CARTO basemaps (they now need an API key). Keep the OpenFreeMap / OpenMapTiles / OpenStreetMap credit. MapLibre 5+ needs WebGL2; without it (or if the style, worker or chunk fails) `src/lib/basemap.ts` destroys the MapLibre map and falls back, with a console warning, to Leaflet with USGS National Map `USGSTopo` raster tiles (public domain, no key, fine commercially; `src/lib/rasterMap.ts`), lifted by a single `brightness` filter on `.basemap-raster`. Topo is the only cached USGS layer with state names, towns and roads at every zoom (hydro alone showed only water); never greyscale it and never chain filters (chains made Safari zoom stutter). Not Esri's keyless `server.arcgisonline.com` tiles (not licensed for commercial use without an ArcGIS subscription). Leaflet is a lazy chunk loaded only by that fallback. Keep its integer zoom (`zoomSnap: 1`) and `updateWhenZooming: false`. The vector map is ready once its style has loaded and drawn a frame (not MapLibre's `load`, which waits for every tile), its 15s timeout counts visible time only (`visibleTimeout` in `basemap.ts`: hidden tabs and covered macOS windows can't draw, and a plain timer sent Hugh's Chrome to the fallback), and a context loss gets 5s to restore before or after the first draw (MapLibre fires a synthetic lost/restored pair when it restarts its workers). The map container carries `data-basemap="loading|vector|raster"` and, on fallback, `data-basemap-reason`. Pin and popup markup is shared in `src/lib/mapMarkup.ts`. Never swallow basemap errors silently. A hand-built SVG US map is the homepage preview
- Supabase (Postgres) for college data + email capture; bundled TS data is the fallback
- Deployed on Vercel from GitHub — push to `main` redeploys automatically
- Supabase owns coach names and emails. Change them with a dated file in `supabase/manual/` and mirror it in `colleges.ts` and (for search fields) `collegeSearchFacts.json` in the same PR. The bulk sync generator never overwrites coach fields.

## Commands

```
npm install
npm run dev      # local dev, localhost:5173
npm run build    # tsc + vite build + prerender  ← must print BOTH success lines
```

`npm run build` must end with `prerendered 67 pages + sitemap.xml + llms-full.txt` (66 sitemap routes, including `/privacy`, `/ai-info` and the seven guides, plus `404.html`). If it doesn't, the SEO layer is broken — treat that as a failing build.

## File map

```
src/
  config.ts                 Supabase keys, SITE_URL, CONTACT_EMAIL  ← never blank these
  data/colleges.ts          the 50 programs (bundled fallback + source of truth for prerender)
  data/articles.ts          long-form guides (markdown-ish strings)
  data/us-map.ts            baked albersUsa SVG path data — do not regenerate
  lib/supabase.ts           client, captureEmail(), submitContact()
  lib/useColleges.ts        Supabase-first with bundled fallback
  lib/usePageMeta.ts        client-side title/meta
  components/               Navigation, Footer, CollegeCard, ArticleCard,
                            CollegeMap, USMap, CoachEmailUnlock, ContactForm,
                            PrivacyNote (the /privacy line beside every form that takes an email),
                            CampusPhoto (WebP <picture> with the .jpg fallback), RuleTable,
                            FoundUsPrompt (optional "How did you find us?", confirmation states only)
  pages/                    Home, Map, Colleges, CollegeDetail, Learn,
                            ArticlePage, Training, About, ForCoaches, Privacy, AiInfo (/ai-info)
  lib/campusImage.ts        derives the WebP srcset from the stored /college-images/<slug>.jpg path (Supabase keeps .jpg)
  data/collegeImageVariants.json  generated by scripts/optimize-college-images.mjs; re-run it after adding a photo
  data/shareImages.ts       the 1200×630 link-preview cards in public/og/ (scripts/make-og-images.mjs makes them)
  lib/markdownTable.ts      | tables | in guides, shared by ArticlePage and the prerender
  lib/similarPrograms.ts    the three "Similar programs" on each profile (same tier, then body, then nearest), shared with the prerender
api/                        Vercel functions: search-parse (sentence -> JSON filters, rate limits, $ cap), shortlist-email, found-us (anonymous, service-role only). See .env.example
src/lib/search/             filter schema, matcher, cost text, facts loader (+ __tests__). The model NEVER writes answers; it only fills the filter schema
src/data/collegeSearchFacts.json  generated from rugby-campus-search/college-search-data.json; do not hand-edit
scripts/prerender.mjs       post-build: static HTML per route + JSON-LD + sitemap + llms-full.txt
scripts/data-entry.ts       bundles TS data for the prerender script
scripts/page-entry.tsx      server-renders About, Training, ForCoaches, Learn, Privacy and AiInfo for the prerender (same words as the live page)
scripts/guide-tables.ts     the Best Rugby Colleges guide tables, built from the data; `node scripts/gen-guide-tables.mjs` rewrites them (a test fails on drift)
scripts/indexnow.mjs        pings IndexNow (Bing etc.) with sitemap pages changed in the last 7 days; key file public/<key>.txt. Run by .github/workflows/indexnow.yml after each Vercel production deploy (free, no secret). `--all` once after the key first goes live
public/                     logo.png, logo-white.png, icon.png, favicons,
                            robots.txt (public: allows crawlers, lists the sitemap), llms.txt
vercel.json                 SPA rewrites + asset caching
supabase-setup.sql          full schema + all 40 rows + idempotent updates
```

## Sentence search rules

1. **Nothing removes a college.** Every filter is soft. A match is a green pill, a miss is amber, an unknown is grey and is never a miss. A college is only in 'Fits everything you picked' with no misses and no unverified answers; everything else is listed under 'Other programs, best fit first' (fewest misses, then fewest unknowns).
2. Cost is always shown with: "Before scholarships. Ask the coach what's available."
3. No Niche data, no Greek life filter, no women's rugby filter. Majors are broad fields only.
4. Never put keys in the repo or use a `VITE_` prefix for them. `npm test` and `npm run typecheck:api` must pass.
5. Default model is `gemini-3.1-flash-lite`, set in `api/_lib/llm.ts`. No env var needed. Cost is about US$0.0005 per search.
6. `applySentenceRules` in `src/lib/search/filters.ts` corrects the model from the user's own words: "D1" means D1 rugby (never NCAA Division I unless the user says NCAA); "affordable/cheap" is the affordable band (US$65k/yr or less, cheapest first); "good academics" is an admit rate of 60% or lower; "East Coast" covers New England, the Mid-Atlantic and the Southeast; a Tier filter is dropped unless the sentence asks about the standard of rugby. Tests: `tests/api/search-accuracy.test.ts`.

## Do not break these

1. **`vercel.json`** — there is no SPA catch-all (it made every unknown URL a soft 200). Each real route has an explicit rewrite to its prerendered `index.html`; an unknown path or slug gets `404.html` with a real 404 status. If you add a route, add its rewrite and prerender it. `/api/` is never rewritten. `rugby-campus.vercel.app` 308s to www; other non-www hosts get `X-Robots-Tag: noindex`. A missing `/assets/*` file is rewritten to `/api/missing-asset` (plain-text 404), so a stale tab never receives HTML as JavaScript; lazy pages use `lazyWithReload` and an `ErrorBoundary` reloads once on a chunk error. Only hashed `/assets/*` are `immutable`; images and the logo keep their names, so they get one day plus `stale-while-revalidate`. Every `/api` POST goes through `rejectRequest` (JSON only, Rugby Campus Origin/Referer).
2. **`scripts/prerender.mjs`** — it is the entire SEO and AI-visibility layer. If you change routes or data shape, update this script in the same change.
3. **`public/robots.txt`** is public since the Oct 2026 launch fixes (allows all crawlers, AI crawlers named, sitemap listed). Don't change it back to `Disallow: /` unless Hugh asks.
4. **`src/config.ts`** — contains live Supabase values. Never commit blank strings over them. The anon key is public-by-design and protected by RLS; that is not a leak.
5. **`src/data/us-map.ts`** — pre-projected path data. Don't regenerate or "optimise".
6. **npm audit warnings** — build-tooling only, not shipped to users. Do not run `npm audit fix`; it breaks the build.
7. **Adding a college** means updating `src/data/colleges.ts` *and* `supabase-setup.sql`, with `mapX`/`mapY` projected via d3-geo `geoAlbersUsa().scale(1280).translate([480,300])`.

## Design rules — non-negotiable

The site was deliberately redesigned away from generic "AI-built site" aesthetics. These are the rules that produced that. Violating them is a regression, not a style preference.

**Typography**
- Headings: `Newsreader` (serif), via `font-heading`. Body/UI: `Libre Franklin`, via `font-body`.
- Never introduce Inter, Montserrat, Poppins, or a fourth family.
- Article body copy is serif at ~17.5px with ~1.7 leading. It should read like journalism, not a dashboard.

**Colour** — tokens only, from `tailwind.config.js`: `navy #00458c`, `navy-deep`, `gold #f2b600`, `dark #071B33`, `ink`, `line`, `muted`, `faint`.
- Never use raw Tailwind greys (`gray-400` etc.) or hex literals in components.
- Gold is semantic: at most one gold element per screen, reserved for the primary action.
- No gradients except image scrims. No dark-mode-by-default. No purple/violet.

**Layout**
- Editorial, not boxy. Content cards are **borderless** — photo, then text. No bordered/filled card containers around college or article cards.
- Stat groups are **rule-separated rows** (`border-b border-line`), never grids of filled grey boxes.
- Section labels are plain letterspaced small-caps via the `.kicker` class — **never** a coloured pill/chip/badge above a heading.
- Left-aligned headlines. No centred hero with a pill badge above it.
- Radii are small: 6–12px. Never `rounded-2xl`, never `rounded-full` on buttons.
- Active nav state is a 2px underline, not a filled pill.

**Motion** — one set only: buttons lift 1px on hover (`.btn`), card images scale 1.03 (`.card-img`). Nothing fades or slides in on scroll.

**Voice** — first person, Hugh's. Plain, direct, occasionally blunt. No hype, no "unlock your potential", no exclamation marks. Honesty is the product: the site tells players they can skip agencies entirely, and says so on the paid page.

## Data rules

- Programs are grouped into four **tiers**, shown as plain numbers: `championship` (Tier 1, strongest, gold `#ffb700`), `playoff` (Tier 2, navy `#00458c`), `competitive` (Tier 3, terracotta `#b5573a`), `emerging` (Tier 4, teal `#0f766e`). The internal keys never change (Supabase stores them). Never rank 1–50 inside a tier. Rankings shift weekly and Goff Rugby Report and NCR publish conflicting lists; tiers are defensible, numbers are false precision. This is a deliberate product decision and a published editorial position (`/learn/why-college-rugby-rankings-lie`). In search, the word "competitive" means Tier 1–2, never the Tier 3 key.
- `SEASON_LABEL` in `colleges.ts` is the single place the season is stated.
- **Never invent** coach names, emails, records, scholarship claims or draft numbers. Some programs have an empty `coachName` — that is correct and the UI handles it ("To be confirmed"). Leave blank rather than guessing. Coach name and email are owned by the Supabase `colleges` table: when a row exists, its value wins even when blank or null (`remoteCoachField`), so clearing a departed coach there takes effect. MLR: *Drafted* and *Played* are two separate numbers. Never fold unconfirmed picks into played. Never show a played number that isn't in `colleges.ts`. `mlrPlayed: null` means no draftees.
- Verified facts to preserve: Cal won 2025 and 2026 D1A titles (36–22 over Navy in 2026, 17-0 season); coach is **Jack Clark**; St. Bonaventure won 2025 NCR D1; Central Washington ended varsity men's and women's rugby in April 2025, effective at the end of 2024–25 (deliberately excluded; a student-run men's club restarted in fall 2025); UCLA is dual NCR D1 / CRAA D1A for 2026–27; Iona University (NCR D1AA) was dropped from the curated list in Oct 2026; St. Thomas University (Miami Gardens, Florida; CRAA D1A Independent, 2025 D1AA champions) replaced the University of St. Thomas (Minnesota) in Oct 2026, whose team plays lower-level NCR (Northern Lights); MLR contracted to 6 teams for 2026 but the College Draft continues. Title history (Nov 2026 audit): Navy won the 2023 D1A title (28–22 over Cal) and were 2024 and 2026 finalists; Army won 2022 D1A (20–8 over Saint Mary's); Brown won NCR D1 in 2022 and 2024 (23–20 over Queens in 2024); Queens were 2024 and 2025 NCR D1 finalists; Life has four D1A titles (2013, 2016, 2018, 2019) and were 2025 D1A finalists. 2026 NCR D1 (Dec 2026 audit; final played 12 Dec 2026 in Houston): **Walsh won**, 17–13 over St. Bonaventure (defending champions, 2026 finalists). Quarterfinals: St. Bonaventure 54–19 Kutztown, Brown 31–0 Queens, Walsh 50–37 Indiana, Marian 38–24 Southern Nazarene. Semifinals: St. Bonaventure 21–18 Brown, Walsh 23–5 Marian. Tiers after the 2026 season (Hugh, PR #25): Air Force moved from Tier 2 to Tier 4 (missed the D1A playoffs in 2025 and 2026); Walsh, Marian and Thomas More deliberately keep their tiers. Counts: Tier 1 8, Tier 2 13, Tier 3 13, Tier 4 16. 2026 results for Wheeling, Belmont Abbey, Notre Dame and Dartmouth are not on the site until Hugh has a source. Other Dec 2026 audit facts: Brown (from 2024–25) and Dartmouth (from the Class of 2029) require the SAT/ACT; Notre Dame requires it from fall 2028 entry; Fairfield admits 21% (fairfield.edu, March 2026); Siena College became Siena University in fall 2025 (slug stays `siena-college`); Wheeling won the CRC national 7s in 2024, 2025 and 2026; Mary Washington won the 2018 D1AA title (38–30 over Dartmouth); Western Washington won the 2026 CRAA D1AA 15s title (19–13 over Iowa State); UC Santa Cruz has 1 drafted, 1 played (Jackson Zabierek, 2023).

## SEO / AI visibility

The home `<title>` is `HOME_TITLE` in `config.ts` (search words first); the visible H1 stays `HOME_HEADLINE` with nothing under it. Each profile links to the best-colleges guide and three similar programs, and shows "Last checked" from `collegeUpdated` (never an invented date). Guides link the programs they name to their profiles. `/learn/college-rugby-rankings` is a dated round-up of the Goff, NCR and CRAA rankings: summarise and link, never republish their tables, and re-date it when you update it. Keep the word "Goff" out of `/ai-info`, `llms.txt` and the share-card files (standing lock in the tests).

Target queries: "best rugby colleges in America", "best universities to play rugby at in USA", "college rugby scholarships USA".

Every route is prerendered to real HTML with unique title, meta description, canonical, OG tags and JSON-LD (`CollegeOrUniversity` + `SportsTeam` per college, `Article` per guide, `FAQPage` on the pillar guide, `Organization`/`WebSite` sitewide). `llms.txt` and `llms-full.txt` exist for AI assistants. Preserve all of this in any change that touches routing or data.

## Current state

Deployed to Vercel; robots.txt is public (launch, Oct 2026); custom domain not yet attached.

Open work, roughly in priority order:
1. Fill the empty coach records (Hugh is verifying; do not invent). SETUP-GUIDE.md lists them.
2. Replace 40 Unsplash stock images with correctly-attributed Wikimedia Commons campus photos, or Hugh's own photography.
3. Write the three stub guides in `articles.ts` (they currently start with "Coming soon" — that prefix is how the UI detects stubs).
4. Women's rugby: `gender` field exists on every record and in the schema; the Colleges page has a disabled "Women's — soon" toggle. Enabling means adding rows with `gender: 'womens'` and activating the toggle.
5. Season preview article for 2026–27.
