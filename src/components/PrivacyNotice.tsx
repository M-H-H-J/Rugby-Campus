import { CONTACT_EMAIL } from '@/config';
import { formatLongDate } from '@/lib/formatDate';

export const PRIVACY_UPDATED = '2026-12-16';

/** Fired by the "Privacy" link beside a form, so the footer opens this notice in place instead of leaving the page. */
export const OPEN_PRIVACY_EVENT = 'rugbycampus:open-privacy';

/** The whole privacy notice. Shown in the footer and, for old links and sent emails, at /privacy. */
export default function PrivacyNotice({ dark = false }: { dark?: boolean }) {
  const text = dark ? 'text-white/75' : 'text-muted';
  const strong = dark ? 'text-white font-semibold' : 'text-ink font-semibold';
  const link = `underline underline-offset-2 ${dark ? 'text-white/90 hover:text-white' : 'text-navy hover:decoration-navy'}`;
  const rule = dark ? 'border-white/10' : 'border-line';
  const rows: [string, React.ReactNode][] = [
    ['Forms', 'Your email and the details the form asks for, used only for what that form says. The optional "How did you find us?" answer is saved without your email, name or IP address.'],
    ['College search', 'The words you type, saved without your name or email. An AI model (Google Gemini) turns them into filters and never sees your email. The search sets an anonymous cookie to stop abuse.'],
    ['Page counts', "Anonymous. Page counts come from Vercel Web Analytics. It uses no cookies and doesn't collect personal data."],
    ['Who sees it', 'Your email is never sold, rented or passed to colleges, coaches, agencies or advertisers. Supabase, Resend, Upstash and Vercel run the site for me and store data in the United States.'],
    ['Under 18', "To ask about coaching, the form needs a parent or guardian's email, and I copy them into every reply."],
    ['How long', 'Until you ask me to delete it, or two years after your last email from me, whichever comes first.'],
    ['See or delete', <>Email <a href={`mailto:${CONTACT_EMAIL}`} className={link}>{CONTACT_EMAIL}</a> from the address you used, or reply to any email from Rugby Campus, and I'll show you or delete your details.</>],
  ];
  return (
    <div className={`text-[12px] leading-relaxed ${text}`}>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k} className={`py-2 border-b ${rule} sm:flex sm:gap-4`}>
            <dt className={`${strong} sm:w-28 sm:shrink-0`}>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2">Updated <time dateTime={PRIVACY_UPDATED}>{formatLongDate(PRIVACY_UPDATED)}</time></p>
    </div>
  );
}
