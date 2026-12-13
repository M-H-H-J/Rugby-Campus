// POST /api/welcome-email { email, source, website (honeypot) }
// Sends a short thank-you for a sign-up box. The address itself is saved by the browser (captureEmail) before this is called,
// so a failed send never blocks a sign-up. Always answers 200 for valid input; `emailed` says whether Resend took it.
import { hashed, readBody, send, type Req, type Res, rejectRequest } from './_lib/http.js';
import { overLimit, alreadyDone, markDone, overRecipientCap } from './_lib/limits.js';
import { sendMail, SITE, UNSUBSCRIBE_LINE } from './_lib/mail.js';

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
export type WelcomeSource = 'newsletter' | 'coach_unlock' | 'training_program' | 'article_notify';
const SOURCES: WelcomeSource[] = ['newsletter', 'coach_unlock', 'training_program', 'article_notify'];

/** No visitor text goes into these: the copy is fixed per source. */
export function welcomeCopy(source: WelcomeSource): { subject: string; text: string } {
  switch (source) {
    case 'training_program': return { subject: 'Your 4-day program', text:
      `Here's the 4-day program: ${SITE}/training?unlocked=1\n\nIt's what I'd give a player getting ready for college rugby. Lift with good form before you add weight, and don't skip days.\n\nIf you want a program built around your position and your season, reply to this email.\n\nHugh` };
    case 'coach_unlock': return { subject: 'Coach emails unlocked', text:
      `You can now see coach emails on every college page: ${SITE}/colleges\n\nKeep your first email short: your position, your year, a highlight link and your grades. Coaches get a lot of these, and the clear ones get answered.\n\nHugh` };
    case 'article_notify': return { subject: "You'll get it when it's out", text:
      `Thanks. I'll email you when the next guide goes up, and only when there's something worth sending.\n\nHugh` };
    default: return { subject: "You're on the list", text:
      `Welcome aboard. I'm Hugh. I played and coached college rugby in the U.S., and I'll send you short, useful notes on finding the right program. No spam.\n\nHugh, Rugby Campus\n${SITE}` };
  }
}

export default async function handler(req: Req, res: Res) {
  if (rejectRequest(req, res)) return;
  const b = readBody(req);
  if (typeof b.website === 'string' && b.website.trim()) return send(res, 200, { ok: true, emailed: false }); // honeypot
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  const source = SOURCES.find((s) => s === b.source);
  if (!EMAIL_RE.test(email) || email.length > 254 || !source) return send(res, 400, { ok: false });
  if (await overLimit(req, 'we', 10)) return send(res, 429, { ok: false });
  const key = `welcome:${source}:${hashed(email)}`;
  if (await alreadyDone('we:once:' + key)) return send(res, 200, { ok: true, emailed: false, repeat: true });
  if (await overRecipientCap([email])) return send(res, 200, { ok: true, emailed: false });
  const { subject, text } = welcomeCopy(source);
  const emailed = await sendMail({ to: email, subject, text: `${text}\n\n${UNSUBSCRIBE_LINE}`, idempotencyKey: key });
  // Marked only after Resend accepted it, so a failed send can be retried.
  if (emailed) await markDone('we:once:' + key, 30);
  return send(res, 200, { ok: true, emailed });
}
