import { useState, useMemo, useEffect, useRef } from 'react';
import { readParam, writeParams } from '@/lib/search/urlState';
import { useLocation, Link } from 'wouter';
import { List } from 'lucide-react';
import { useColleges } from '@/lib/useColleges';
import { usePageMeta } from '@/lib/usePageMeta';
import { PAGE_META, mapDescription } from '@/data/pageMeta';
import CollegeMap from '@/components/CollegeMap';
import { TIER_LABELS, TIER_ORDER } from '@/data/colleges';
import TierDot from '@/components/TierDot';
import TierNote from '@/components/TierNote';

const TABS = ['All', 'CRAA D1A', 'NCR D1'] as const;
/** The fixed site navigation above this page (h-14). */
const NAV_HEIGHT = 56;

export default function MapPage() {
  const [, navigate] = useLocation();
  const { colleges } = useColleges();
  usePageMeta(PAGE_META['/map'].title, mapDescription(colleges.length));
  const [tab, setTab] = useState<(typeof TABS)[number]>(() => ((TABS as readonly string[]).includes(readParam('tab')) ? readParam('tab') as (typeof TABS)[number] : 'All'));
  useEffect(() => { writeParams({ tab: tab === 'All' ? null : tab }); }, [tab]);

  // The header bar wraps to two or three rows on a phone, so the map is sized from its real height.
  const bar = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(64);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const measure = () => setBarHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const filtered = useMemo(
    () => (tab === 'All' ? colleges : colleges.filter((c) =>
      (tab === 'CRAA D1A' && c.affiliation.includes('CRAA')) ||
      (tab === 'NCR D1' && c.affiliation.includes('NCR'))
    )),
    [colleges, tab]
  );
  const alphabetical = useMemo(() => [...colleges].sort((a, b) => a.name.localeCompare(b.name)), [colleges]);

  return (
    <div>
      {/* Tight header bar */}
      <div ref={bar} className="border-b border-line bg-white">
        <div className="max-w-7xl mx-auto px-4 py-2 md:py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 min-w-0">
            <div className="min-w-0">
              <h1 className="font-heading text-[20px] md:text-[24px] text-ink">Interactive college rugby map</h1>
              <p className="hidden sm:block text-[12px] text-muted">These are programs worth a look, not every college with a team.</p>
            </div>
            <div className="flex gap-1 order-last sm:order-none w-full sm:w-auto" role="group" aria-label="Competition">
              {TABS.map((t) => (
                <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}
                  className={`press px-2 min-h-[44px] text-[13px] font-medium border-b-2 whitespace-nowrap ${
                    tab === t ? 'border-navy text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[13px] text-muted whitespace-nowrap tabular-nums"><span className="font-semibold text-ink">{filtered.length}</span> programs</span>
            <Link href="/colleges" className="btn inline-flex items-center gap-1.5 bg-white border border-line text-ink px-3 py-1.5 min-h-[44px] rounded-md text-[12px] font-medium hover:border-navy/30">
              <List size={14} /> List
            </Link>
          </div>
          <ul className="w-full flex flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-[12.5px] text-muted" aria-label="Pin colours">
            {TIER_ORDER.map((tier) => (
              <li key={tier} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <TierDot tier={tier} /> {TIER_LABELS[tier]}{tier === 'championship' && <span className="hidden sm:inline"> (strongest)</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Map with explicit height. isolate keeps the map's z-indexes below the fixed nav and mobile menu. */}
      <div className="relative isolate z-0">
        <CollegeMap colleges={filtered} onSelect={(slug) => navigate(`/colleges/${slug}`)} height={`calc(100dvh - ${NAV_HEIGHT + barHeight}px)`} />
      </div>

      <div className="bg-white px-4 py-2 border-t border-line">
        <TierNote className="max-w-7xl mx-auto" />
      </div>

      {/* Every profile as a plain link, so the page links all programs without the map. */}
      <section aria-labelledby="all-programs" className="max-w-7xl mx-auto px-4 py-10">
        <h2 id="all-programs" className="font-heading text-[22px] text-ink mb-3">All {colleges.length} programs</h2>
        <ul className="border-t border-line sm:columns-2 lg:columns-3 gap-x-10">
          {alphabetical.map((c) => (
            <li key={c.slug} className="break-inside-avoid border-b border-line">
              <Link href={`/colleges/${c.slug}`} className="flex items-baseline justify-between gap-3 py-2.5 min-h-[44px] text-[14px] text-ink hover:text-navy">
                <span className="min-w-0">{c.name}</span>
                <span className="shrink-0 text-[12px] text-muted">{TIER_LABELS[c.tier]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
