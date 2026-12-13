import type { ReactNode } from 'react';

/**
 * A rule-separated table (no filled cells or boxes). The first cell of each row is its header.
 * Below md each row becomes a stacked block (row header, then "column: value" lines), so a 540px table never sits
 * in a 350px column with the cost column off-screen. The prerendered HTML keeps a real <table>.
 */
export default function RuleTable({ header, rows, label }: { header: string[]; rows: ReactNode[][]; label: string }) {
  return (
    <div className="my-7">
      <div className="md:hidden border-t border-ink" role="list" aria-label={label}>
        {rows.map((r, j) => (
          <div key={j} role="listitem" className="py-3 border-b border-line font-body text-[14px] leading-snug tabular-nums">
            <p className="font-semibold text-ink mb-1.5">{r[0]}</p>
            <dl className="space-y-1">
              {r.slice(1).map((c, k) => (
                <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-caps text-muted pt-0.5">{header[k + 1]}</dt>
                  <dd className="text-ink/85 min-w-0 break-words">{c}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <div className="hidden md:block overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
        <table className="w-full min-w-[540px] border-collapse text-left font-body text-[14px] leading-snug tabular-nums">
          <thead>
            <tr className="border-b border-ink">
              {header.map((h, j) => <th key={j} scope="col" className="py-2.5 pr-4 align-bottom text-[11px] font-semibold uppercase tracking-caps text-muted">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, j) => (
              <tr key={j} className="border-b border-line">
                {r.map((c, k) => k === 0
                  ? <th key={k} scope="row" className="py-3 pr-4 align-top font-semibold text-ink">{c}</th>
                  : <td key={k} className="py-3 pr-4 align-top text-ink/85">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
