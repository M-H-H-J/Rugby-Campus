import { useState } from 'react';
import { SEASON_LINE } from '@/lib/seasonLine';

export default function TierNote({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div role="note" className={`border-y border-line py-3 text-[13px] leading-relaxed text-muted ${className}`}>
      <p>
        Tiers, not rankings. {SEASON_LINE}; some details may be incomplete.{' '}
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="text-navy font-medium underline underline-offset-2">
          How tiers work
        </button>
      </p>
      {open && (
        <div className="mt-2 space-y-1">
          <p>Tiers reflect results over the last few seasons. They're a guide to track record, not a prediction for this season, and teams move between tiers every year.</p>
          <p>Program information can be incomplete or change. Verify with the school or coach.</p>
        </div>
      )}
    </div>
  );
}
