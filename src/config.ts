// ── Rugby Campus configuration ─────────────────────────────
// After creating your free Supabase project (see SETUP-GUIDE.md),
// paste your two values here. Until then, the site runs fully
// on bundled data and email capture is logged to the console.

export const SUPABASE_URL = 'https://exkimqifoxjqdbuehffz.supabase.co';       // e.g. 'https://abcdefgh.supabase.co'
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV4a2ltcWlmb3hqcWRidWVoZmZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3OTkxMDYsImV4cCI6MjEwMzM3NTEwNn0.eJPf9dA2NB-pfhIAn0Q1MgIrrE5yhjHTmEoMaL8BiME';  // the long 'anon public' key

export const CONTACT_EMAIL = 'hello@rugbycampus.org';
export const SITE_URL = 'https://www.rugbycampus.org';
export const SITE_NAME = 'Rugby Campus';
/** Shown in the footer on every page, in llms.txt, llms-full.txt and /ai-info. Keep it true. */
export const MONEY_LINE = 'How the site makes money: free for players. Revenue comes from paid one-on-one coaching.';
/** Hugh's coaching credential, worded exactly, and the public pages that verify it (About page + Person JSON-LD sameAs). */
export const HUGH_TITLE = "Former Men's Rugby Head Coach, Notre Dame College (won the 2023 NCR D1 National Championship)";
export const HUGH_SOURCES: readonly { label: string; url: string }[] = [
  { label: 'Notre Dame College: 2023 national championship recap', url: 'https://notredamefalcons.com/news/2023/12/10/mens-rugby-mens-rugby-wins-2023-national-championship.aspx' },
  { label: 'Notre Dame College: 2023–24 men\'s rugby coaching staff', url: 'https://notredamefalcons.com/sports/mens-rugby/coaches' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/hugh-johnston-au' },
];
/** The homepage H1. scripts/prerender.mjs prints the same string, so crawlers and visitors see one headline. */
export const HOME_HEADLINE = 'Top college rugby programs in America. Mapped.';
/** Homepage <title> (React, prerender and index.html). Leads with the search words; the visible headline stays HOME_HEADLINE. */
export const HOME_TITLE = 'Best Rugby Colleges in America (2026–27): 50 Programs, Tiered and Mapped';
/** Homepage meta description (React, prerender and index.html). Coach emails need a free email signup, so say so. Under 155 characters. */
export const homeDescription = (n: number) => `Best rugby colleges in America for 2026–27: ${n} men's college rugby programs in CRAA D1A and NCR D1, tiered and mapped, with coach emails (free signup).`;
export const SITE_TAGLINE = 'Find Your Rugby College in the USA';
