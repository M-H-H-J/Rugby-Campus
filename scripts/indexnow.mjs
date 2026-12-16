// Tells IndexNow (Bing, which feeds ChatGPT search, plus Yandex, Seznam, Naver) which pages changed. Google doesn't use it.
//   node scripts/indexnow.mjs              pages whose sitemap <lastmod> is in the last 7 days
//   node scripts/indexnow.mjs --days 30    a wider window
//   node scripts/indexnow.mjs --all        every page in the sitemap (once, after the key file first goes live)
//   add --dry-run to print the list without sending it; --sitemap <url or file> to read another sitemap (e.g. dist/sitemap.xml)
// .github/workflows/indexnow.yml runs it after every successful Vercel production deploy. Free: no account, no secret.
// The key is public by design: IndexNow checks it against public/<key>.txt on the live site.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const INDEXNOW_KEY = 'e90c6db592f21d0dd839096fc3bd2cef';
export const HOST = 'www.rugbycampus.org';
export const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;
export const ENDPOINT = 'https://api.indexnow.org/indexnow';
const SITEMAP = `https://${HOST}/sitemap.xml`;

/** [{ url, lastmod }] from sitemap XML. */
export function parseSitemap(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, u]) => ({
    url: /<loc>([^<]+)<\/loc>/.exec(u)?.[1]?.trim(),
    lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(u)?.[1]?.trim() ?? '',
  })).filter((e) => e.url);
}

/** Pages on this host changed on or after `since` (YYYY-MM-DD); every page on this host when `since` is null. */
export function changedSince(entries, since) {
  return entries
    .filter((e) => new URL(e.url).host === HOST)
    .filter((e) => since === null || e.lastmod.slice(0, 10) >= since)
    .map((e) => e.url);
}

export function body(urlList) {
  return { host: HOST, key: INDEXNOW_KEY, keyLocation: KEY_LOCATION, urlList };
}

/** YYYY-MM-DD, `days` before `now` (UTC). */
export function daysAgo(days, now = new Date()) {
  return new Date(now.getTime() - days * 86400000).toISOString().slice(0, 10);
}

async function main(argv) {
  const arg = (name) => { const i = argv.indexOf(name); return i === -1 ? undefined : argv[i + 1]; };
  const source = arg('--sitemap') ?? SITEMAP;
  const xml = /^https?:\/\//.test(source) ? await (await fetch(source)).text() : readFileSync(source, 'utf8');
  const entries = parseSitemap(xml);
  if (!entries.length) throw new Error(`No <url> entries in ${source}`);
  const since = argv.includes('--all') ? null : daysAgo(Number(arg('--days') ?? 7));
  const urls = changedSince(entries, since);
  console.log(`${urls.length} of ${entries.length} sitemap pages ${since ? `changed since ${since}` : '(all)'}`);
  for (const u of urls) console.log(`  ${u}`);
  if (!urls.length || argv.includes('--dry-run')) return;
  const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body(urls)) });
  // 200 and 202 mean accepted. 403: the key file isn't live yet. 422: a URL isn't on this host. 429: too many submissions.
  console.log(`IndexNow responded ${res.status} ${res.statusText}`);
  if (res.status !== 200 && res.status !== 202) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main(process.argv.slice(2));
