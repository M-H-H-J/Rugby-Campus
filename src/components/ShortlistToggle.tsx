import { SHORTLIST_MAX, toggleShortlist } from '@/lib/search/urlState';
import { useShortlist } from '@/lib/useShortlist';

/** "Add to my shortlist" for one college. The list lives on this device and shows on /colleges. */
export default function ShortlistToggle({ slug, className = '' }: { slug: string; className?: string }) {
  const list = useShortlist();
  const on = list.includes(slug);
  const full = !on && list.length >= SHORTLIST_MAX;
  return (
    <div className={className}>
      <label className={`flex items-center gap-2.5 min-h-[44px] text-[13px] text-ink select-none ${full ? 'opacity-60' : 'cursor-pointer'}`}>
        <input type="checkbox" checked={on} disabled={full} onChange={() => toggleShortlist(slug)} className="w-5 h-5 accent-navy" />
        Add to my shortlist
      </label>
      {on && (
        <p className="text-[12px] text-muted">
          On your list. <a href="/colleges#shortlist" className="text-navy font-medium">See your shortlist ({list.length})</a>
        </p>
      )}
      {full && <p className="text-[12px] text-muted">Your shortlist is full ({SHORTLIST_MAX}). Remove one on the colleges page first.</p>}
    </div>
  );
}
