import type { College } from '@/data/colleges';
import type { CollegeFacts } from '@/lib/search/facts';
import { useFacts } from '@/lib/search/useFacts';
import { costText } from '@/lib/search/cost';
import { INTL_SHORT } from '@/lib/search/match';
import { mlrSummary } from '@/lib/search/display';

type Facts = Record<string, CollegeFacts> | null | undefined;

function costLine(f: CollegeFacts | undefined): string | null {
  return f ? costText(f).headline : null;
}

function admitLine(f: CollegeFacts | undefined): string | null {
  const rate = f?.acceptance_rate;
  return rate == null ? null : `${Math.round(rate)}% admitted`;
}

function internationalLine(f: CollegeFacts | undefined): string | null {
  const route = f?.intl_admission_route;
  return route === 'nomination_only' || route === 'service_academy' ? INTL_SHORT.replace('Internationals: only', 'Only') : null;
}

export function squadText(c: Pick<College, 'playerCountNote' | 'playerCount'>): string {
  return c.playerCountNote || (c.playerCount > 0 ? `~${c.playerCount} players` : '');
}

/** Key facts at the top of a profile. A fact we haven't confirmed is left out, not shown as a placeholder.
 *  The coach is shown once, in the coach block straight after these rows. Cost, admit rate and the academy note come
 *  from the search facts, which load after the page. */
export function profileFactRows(college: College, facts?: Facts): [string, string][] {
  const f = facts?.[college.slug];
  const kind = college.programType === 'Varsity' || college.programType === 'Club' ? college.programType : null;
  const rows: [string, string | null][] = [
    ['Season', college.season?.trim() || null],
    ['Varsity or club', kind],
    ['International players', internationalLine(f)],
    ['Cost', costLine(f)],
    ['How hard to get in', admitLine(f)],
  ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}

/** Squad and MLR rows: in the key facts on phones, in the sidebar list on desktop. "Played" only shows when someone was drafted. */
export function rugbyNumberRows(college: College): [string, string][] {
  const mlr = mlrSummary(college);
  const rows: [string, string][] = [];
  const squad = squadText(college);
  if (squad) rows.push(['Squad size', squad]);
  rows.push(['Drafted (2020–26)', mlr.draftedText]);
  if (mlr.drafted > 0) rows.push(['Played at least one MLR match', mlr.playedText]);
  return rows;
}

/** The MLR footnotes, folded away until asked for. */
export function MlrNotes({ college, className = '' }: { college: College; className?: string }) {
  const mlr = mlrSummary(college);
  if (mlr.drafted === 0) return null;
  return (
    <details className={`text-[12px] text-muted leading-relaxed ${className}`}>
      <summary className="cursor-pointer min-h-[32px] flex items-center font-medium text-navy">How we count MLR numbers</summary>
      <div className="mt-1 space-y-2">
        {mlr.breakdown && <p>{mlr.breakdown}</p>}
        {college.mlrNote && <p>{college.mlrNote}</p>}
        <p>{mlr.explainer}</p>
        <p className="text-faint">{mlr.sources}</p>
      </div>
    </details>
  );
}

const ROW = 'flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-6 py-2.5 border-b border-line text-[14px] min-w-0';

export default function ProfileFacts({ college }: { college: College }) {
  const facts = useFacts();
  const rows = profileFactRows(college, facts);
  const cost = facts?.[college.slug] ? costText(facts[college.slug]) : null;
  return (
    <section aria-label="Key facts">
      <dl className="border-t border-ink tabular-nums">
        {rows.map(([label, value]) => (
          <div key={label} className={ROW}>
            <dt className="text-muted shrink-0">{label}</dt>
            <dd className="font-medium text-ink sm:text-right break-words">
              {value}
              {label === 'Cost' && cost && <span className="block text-[12px] font-normal text-muted">{cost.askCoach ? 'Ask the coach what it costs.' : cost.sub}</span>}
            </dd>
          </div>
        ))}
        {rugbyNumberRows(college).map(([label, value]) => (
          <div key={label} className={`${ROW} lg:hidden`}>
            <dt className="text-muted shrink-0">{label}</dt>
            <dd className="font-medium text-ink sm:text-right break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <MlrNotes college={college} className="mt-2 lg:hidden" />
      <p className="mt-3 text-[13px] text-muted leading-relaxed">Email coaches in the off-season. University application deadlines are separate.</p>
    </section>
  );
}
