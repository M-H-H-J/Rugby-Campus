import { useState } from 'react';
import { useRoute, useLocation, Link } from 'wouter';
import { ExternalLink, ArrowLeft, Search } from 'lucide-react';
import { useColleges } from '@/lib/useColleges';
import { usePageMeta, useNoindex } from '@/lib/usePageMeta';
import { CONTACT_EMAIL, SITE_URL } from '@/config';
import { DATA_REVIEWED, TIER_LABELS, TIER_SUBLINE, collegeUpdated, tierNumber } from '@/data/colleges';
import TierDot from '@/components/TierDot';
import { climateFromTemps, visibleBadges, weatherSentence } from '@/lib/search/display';
import CoachEmailUnlock from '@/components/CoachEmailUnlock';
import ProfileFacts, { MlrNotes, rugbyNumberRows } from '@/components/ProfileFacts';
import ShortlistToggle from '@/components/ShortlistToggle';
import CollegeFactsSection from '@/components/search/CollegeFactsSection';
import { WALSH_GALLERY } from '@/data/walshPhotos';
import CampusPhoto from '@/components/CampusPhoto';
import { collegeMetaDescription, collegeShareCard, collegeTitle, monthYear } from '@/lib/collegeMeta';
import { similarPrograms } from '@/lib/similarPrograms';
import { formatLongDate } from '@/lib/formatDate';

function CorrectionLink({ name, slug }: { name: string; slug: string }) {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Correction: ${name}`)}&body=${encodeURIComponent(`I spotted something on ${SITE_URL}/colleges/${slug}:\n\n`)}`}
      className="text-navy font-medium"
    >
      Tell us
    </a>
  );
}

/** Unknown or retired slug: offer the name search, prefilled from the address, instead of a dead end. */
function CollegeNotFound({ slug }: { slug: string }) {
  const [, navigate] = useLocation();
  const [q, setQ] = useState(() => slug.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60));
  return (
    <div className="max-w-6xl mx-auto px-5 py-24 min-h-[60vh]">
      <h1 className="font-heading text-[32px] text-ink mb-3">College not found</h1>
      <p className="text-muted text-[15px] mb-6">That program isn't on Rugby Campus, or its address has changed. Try searching by name.</p>
      <form role="search" onSubmit={(e) => { e.preventDefault(); navigate(`/colleges${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); }}
        className="flex flex-col sm:flex-row gap-3 max-w-md mb-8">
        <div className="flex flex-1 items-center bg-white border border-line-strong rounded-md px-3 focus-within:border-navy transition-colors">
          <Search size={14} className="text-faint shrink-0" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search college name" placeholder="Search college name"
            className="flex-1 min-w-0 bg-transparent px-2 py-3 text-[16px] sm:text-[14px] outline-none placeholder:text-faint" />
        </div>
        <button type="submit" className="btn bg-navy text-white px-5 py-3 min-h-[44px] rounded-md text-[13px] font-semibold">Search</button>
      </form>
      <p className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-semibold">
        <Link href="/colleges" className="text-navy">All colleges</Link>
        <Link href="/map" className="text-navy">Map</Link>
        <Link href="/learn" className="text-navy">Guides</Link>
      </p>
    </div>
  );
}

export default function CollegeDetail() {
  const [, params] = useRoute('/colleges/:slug');
  const { colleges } = useColleges();
  const college = colleges.find((c) => c.slug === params?.slug);

  usePageMeta(
    college ? collegeTitle(college) : 'College Not Found',
    college ? collegeMetaDescription(college) : undefined,
    undefined,
    college ? collegeShareCard(college.slug) ?? college.imageUrl : undefined,
  );
  // Unknown or retired slug: keep this "not found" page out of search engines.
  useNoindex(!college);

  if (!college) return <CollegeNotFound slug={params?.slug ?? ''} />;

  const others = similarPrograms(college, colleges);
  const checked = collegeUpdated(college.slug);

  const glance: [string, string][] = ([
    ['Affiliation', college.affiliation],
    ['Conference', college.conference],
    ['Tier', tierNumber(college.tier)],
    ...rugbyNumberRows(college),
  ] as [string, string][]).filter(([, v]) => v && v.trim());

  const coachArea = (
    <div>
      <CoachEmailUnlock coachName={college.coachName} coachEmail={college.coachEmail} recruitmentFormUrl={college.recruitmentFormUrl} collegeName={college.name} clubContactName={college.clubContactName} clubContactEmail={college.clubContactEmail} contactNote={college.contactNote} rugbyProgramUrl={college.rugbyProgramUrl} />
      <ShortlistToggle slug={college.slug} className="mt-3" />
      <p className="mt-2 text-[12px] text-muted leading-relaxed">
        Coach details checked {monthYear(DATA_REVIEWED)}. Something wrong? <CorrectionLink name={college.name} slug={college.slug} />.
      </p>
      <p className="mt-4 text-[13px] flex flex-wrap gap-x-5 gap-y-2">
        <a href={college.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-navy font-medium">
          University website <ExternalLink size={13} />
        </a>
        {college.rugbyProgramUrl && (
          <a href={college.rugbyProgramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-navy font-medium">
            Rugby program <ExternalLink size={13} />
          </a>
        )}
      </p>
    </div>
  );
  const badges = visibleBadges(college.badges);

  return (
    <div className="max-w-6xl mx-auto px-5 py-8 md:py-12">
      <Link href="/colleges" className="inline-flex items-center gap-1.5 min-h-[44px] text-[13px] text-muted hover:text-navy transition-colors mb-4">
        <ArrowLeft size={14} /> All colleges
      </Link>

      {/* Header: editorial, text-led */}
      <header className="mb-8 max-w-3xl">
        <p className="kicker mb-3">
          {college.affiliation} · {college.conference} · {TIER_LABELS[college.tier]}
        </p>
        <h1 className="font-heading text-[36px] md:text-[46px] leading-[1.05] text-ink mb-3">{college.name} Rugby</h1>
        <p className="text-muted text-[15px]">{college.location}</p>
        <p className="mt-1 text-[12px] text-muted">Last checked <time dateTime={checked}>{formatLongDate(checked)}</time></p>
      </header>

      <figure className="mb-10 -mx-5 md:mx-0">
        <div className="overflow-hidden relative bg-line md:rounded-lg">
          {college.imageUrl ? (
            <CampusPhoto key={college.slug} src={college.imageUrl} alt={`${college.name} campus`} size="hero" width={1200} height={420} eager className="w-full h-[240px] md:h-[420px] object-cover" />
          ) : (
            <div className="w-full h-[220px]" aria-hidden />
          )}
          {badges.length > 0 && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-dark/80 to-transparent pt-12 pb-4 px-5">
              <p className="text-white text-[13px] font-medium">{badges.join('  ·  ')}</p>
            </div>
          )}
        </div>
        {college.imageCredit && (
          <figcaption className="text-[11px] text-faint mt-2">
            {college.imageSourcePage ? (
              <a href={college.imageSourcePage} target="_blank" rel="noopener noreferrer" className="hover:text-muted transition-colors">
                {college.imageCredit}
              </a>
            ) : (
              college.imageCredit
            )}
          </figcaption>
        )}
      </figure>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">
        {/* min-w-0: lets the 12-month weather table scroll inside its own box instead of widening the page on phones */}
        <div className="lg:col-span-3 min-w-0 space-y-12">
          <ProfileFacts college={college} />

          {/* On phones the coach block comes straight after the key facts; on desktop it tops the sidebar. */}
          <div className="lg:hidden">{coachArea}</div>

          <section>
            <p className="text-[17px] text-ink leading-[1.7]">{college.description}</p>
          </section>

          {college.slug === 'walsh-university' && (
            <section aria-label="Walsh rugby photos">
              <h2 className="font-heading text-[28px] text-ink mb-4">On the field</h2>
              <div className="space-y-6">
                {WALSH_GALLERY.map((p) => (
                  <figure key={p.src}>
                    <img src={p.src} alt={p.alt} width={p.width} height={p.height} loading="lazy" className="w-full h-auto rounded-lg bg-line" />
                    {p.caption && <figcaption className="mt-2 text-[12.5px] text-faint">{p.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {college.achievements.length > 0 && (
            <section>
              <h2 className="font-heading text-[28px] text-ink mb-2">Honors</h2>
              <ul className="border-t border-ink">
                {college.achievements.map((a, i) => (
                  <li key={i} className="py-3 border-b border-line text-[15px] text-ink">{a}</li>
                ))}
              </ul>
            </section>
          )}

          <CollegeFactsSection slug={college.slug} />

          {college.monthlyTemps.length === 12 && (
            <section>
              <h2 className="font-heading text-[28px] text-ink mb-1.5">Weather</h2>
              <p className="text-[14px] text-muted mb-5">{weatherSentence(climateFromTemps(college.monthlyTemps) ?? { winter_avg_computed_f: null, summer_high_f: null })}</p>
              <div className="hidden sm:block"><WeatherTable temps={college.monthlyTemps} /></div>
              <div className="sm:hidden space-y-4">
                <WeatherTable temps={college.monthlyTemps.slice(0, 6)} />
                <WeatherTable temps={college.monthlyTemps.slice(6)} />
              </div>
              <p className="text-[11px] text-faint mt-2.5">Average high / low. °C shown large, °F below. NOAA 1991–2020 normals, nearest full weather station.</p>
            </section>
          )}
        </div>

        {/* Sidebar: the coach first, so it's on screen on a laptop without scrolling */}
        <aside className="lg:col-span-2 min-w-0">
          <div className="lg:sticky lg:top-24">
            <div className="hidden lg:block mb-8">{coachArea}</div>
            <div className="hidden lg:block">
              <h2 className="font-heading text-[22px] text-ink mb-3">At a glance</h2>
              <dl className="border-t border-ink tabular-nums">
                {glance.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2.5 border-b border-line text-[13px]">
                    <dt className="text-muted shrink-0">{label}</dt>
                    <dd className="font-medium text-ink text-right min-w-0 break-words">
                      {label === 'Tier' ? (
                        <>
                          <span className="inline-flex items-center gap-1.5"><TierDot tier={college.tier} size="sm" />{value}</span>
                          <span className="block text-[12px] font-normal text-muted">{TIER_SUBLINE[college.tier]}</span>
                        </>
                      ) : value}
                    </dd>
                  </div>
                ))}
              </dl>
              <MlrNotes college={college} className="mt-2" />
            </div>
            <p className="text-[13px] text-muted leading-relaxed pt-4">
              Thinking about this program? Compare it with the rest in the{' '}
              <Link href="/learn/best-rugby-colleges-usa" className="text-navy font-medium hover:text-navy-deep">
                best rugby colleges in America guide
              </Link>{' '}
              or <Link href="/map" className="text-navy font-medium hover:text-navy-deep">explore the map</Link>.
            </p>
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <section className="mt-20 pt-12 border-t border-line">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
            <h2 className="font-heading text-[24px] text-ink">Similar programs</h2>
            <Link href={`/colleges?tier=${college.tier}`} className="text-[13px] font-semibold text-navy hover:text-navy-deep mb-1 whitespace-nowrap">All {TIER_LABELS[college.tier]} programs</Link>
          </div>
          <ul className="border-t border-ink">
            {others.map((c) => (
              <li key={c.slug} className="border-b border-line">
                <Link href={`/colleges/${c.slug}`} className="flex justify-between gap-4 py-3 text-[15px] hover:text-navy">
                  <span className="text-ink">{c.name} rugby</span>
                  <span className="text-muted text-[13px] text-right">{TIER_LABELS[c.tier]} · {c.affiliation} · {c.location}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function WeatherTable({ temps }: { temps: { month: string; hF: number; lF: number; hC: number; lC: number }[] }) {
  return (
    <table className="w-full text-[12px] border-t border-line tabular-nums">
      <thead>
        <tr className="text-muted">
          <th className="text-left font-medium py-2.5 pr-3">Month</th>
          {temps.map((t) => <th key={t.month} className="font-medium py-2.5 px-1.5 text-center">{t.month}</th>)}
        </tr>
      </thead>
      <tbody>
        <tr className="border-t border-line">
          <td className="text-muted py-2.5 pr-3">High</td>
          {temps.map((t) => (
            <td key={t.month} className="py-2.5 px-1.5 text-center">
              <span className="text-ink font-semibold">{t.hC}°</span>
              <span className="block text-muted text-[10px]">{t.hF}°F</span>
            </td>
          ))}
        </tr>
        <tr className="border-t border-line">
          <td className="text-muted py-2.5 pr-3">Low</td>
          {temps.map((t) => (
            <td key={t.month} className="py-2.5 px-1.5 text-center">
              <span className="text-ink font-semibold">{t.lC}°</span>
              <span className="block text-muted text-[10px]">{t.lF}°F</span>
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
