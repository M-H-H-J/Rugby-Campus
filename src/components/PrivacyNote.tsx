import { OPEN_PRIVACY_EVENT } from '@/components/PrivacyNotice';

/** One line beside every form that takes an email. "Privacy" opens the footer notice in place, so a half-filled form isn't lost; /privacy is the fallback. */
export default function PrivacyNote({ dark = false, className = '', children = 'Used only for this. Never sold.' }: { dark?: boolean; className?: string; children?: React.ReactNode }) {
  const openInFooter = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !document.getElementById('privacy')) return;
    e.preventDefault();
    window.dispatchEvent(new Event(OPEN_PRIVACY_EVENT));
  };
  return (
    <p className={`text-[12px] leading-relaxed ${dark ? 'text-white/70' : 'text-muted'} ${className}`.trim()}>
      {children}{' '}
      <a href="/privacy" target="_blank" rel="noopener" onClick={openInFooter} className={`underline underline-offset-2 ${dark ? 'hover:text-white' : 'hover:text-navy'}`}>
        Privacy
      </a>
    </p>
  );
}
