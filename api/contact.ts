// POST /api/contact { name, email, type, message, website (honeypot) }
// The message is saved to the contacts table by the browser first (submitContact). This only sends:
// 1) a notification to hello@rugbycampus.org (reply-to = the visitor, so Hugh can just hit Reply), 2) a short auto-reply to the visitor.
import { hashed, readBody, send, type Req, type Res, rejectRequest } from './_lib/http.js';
import { overLimit, overRecipientCap } from './_lib/limits.js';
import { sendMail, HELLO, UNSUBSCRIBE_LINE } from './_lib/mail.js';

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const TYPES = ['placement', 'coaching', 'program_profile', 'featured_program', 'general'];
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r/g, '').trim().slice(0, max) : '');

export default async function handler(req: Req, res: Res) {
  if (rejectRequest(req, res)) return;
  const b = readBody(req);
  if (typeof b.website === 'string' && b.website.trim()) return send(res, 200, { ok: true, notified: false, replied: false });
  const email = clean(b.email, 254).toLowerCase();
  const name = clean(b.name, 100).replace(/\n/g, ' ');
  const message = clean(b.message, 5000);
  const type = TYPES.includes(String(b.type)) ? String(b.type) : 'general';
  if (!EMAIL_RE.test(email) || !message) return send(res, 400, { ok: false });
  if (await overLimit(req, 'ct', 5)) return send(res, 429, { ok: false });
  const key = 'contact:' + hashed(email + '|' + message);
  const notified = await sendMail({ to: HELLO, replyTo: email, idempotencyKey: key + ':n', linkify: false,
    subject: `Contact form (${type.replace('_', ' ')}): ${name || email}`,
    text: `From: ${name || '(no name)'} <${email}>\nType: ${type}\n\n${message}\n\nHit Reply to answer them directly.` });
  // Hugh always gets the message; the auto-reply to the typed address is capped per address per day.
  if (await overRecipientCap([email])) return send(res, 200, { ok: true, notified, replied: false });
  const replied = await sendMail({ to: email, idempotencyKey: key + ':r', subject: 'Got your message',
    text: `Thanks, I've got it and will reply myself, usually within a few days.\n\nHugh, Rugby Campus\n\n${UNSUBSCRIBE_LINE}` });
  return send(res, 200, { ok: true, notified, replied });
}
