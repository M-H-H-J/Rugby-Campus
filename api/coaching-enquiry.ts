// POST /api/coaching-enquiry { role, firstName, lastName, age, location, position, email, parentEmail?, whatsapp?, website (honeypot) }
// role: 'player' | 'parent' | 'other'. For a player under 18 (filled in by the player or someone else), a parent's
// email is required and the parent is copied in. WhatsApp is optional.
// Sends: 1) the enquiry to hello@rugbycampus.org (reply-to = the enquirer, plus the parent when there is one),
// 2) a short auto-reply to the enquirer, copying the parent. The browser also saves a copy to the contacts table (type 'coaching').
import { hashed, readBody, send, type Req, type Res, rejectRequest } from './_lib/http.js';
import { overLimit, overRecipientCap } from './_lib/limits.js';
import { sendMail, HELLO, personName, UNSUBSCRIBE_LINE } from './_lib/mail.js';

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
export const MIN_AGE = 13;
const ROLES = { player: 'Player', parent: 'Parent or guardian', other: 'Other' } as const;
type Role = keyof typeof ROLES;
const line = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

export default async function handler(req: Req, res: Res) {
  if (rejectRequest(req, res)) return;
  const b = readBody(req);
  if (typeof b.website === 'string' && b.website.trim()) return send(res, 200, { ok: true, notified: false, replied: false });
  const role = (Object.keys(ROLES) as Role[]).find((r) => r === b.role);
  const firstName = line(b.firstName, 60), lastName = line(b.lastName, 60), age = line(b.age, 3);
  const location = line(b.location, 120), position = line(b.position, 60), whatsapp = line(b.whatsapp, 30);
  const email = line(b.email, 254).toLowerCase();
  const parentEmail = line(b.parentEmail, 254).toLowerCase();
  const ageNum = Number(age);
  const needsParent = role !== 'parent' && ageNum < 18;
  if (!role || !firstName || !lastName || !location || !position || !EMAIL_RE.test(email)
    || !/^\d{1,3}$/.test(age) || ageNum < MIN_AGE || ageNum > 99
    || (whatsapp && whatsapp.replace(/\D/g, '').length < 7)
    || (needsParent && (!EMAIL_RE.test(parentEmail) || parentEmail === email))) return send(res, 400, { ok: false });
  if (await overLimit(req, 'ce', 5)) return send(res, 429, { ok: false });
  const parent = needsParent ? parentEmail : '';
  const key = 'coaching:' + hashed(email + '|' + parent + '|' + whatsapp);
  const full = `${firstName} ${lastName}`;
  const notified = await sendMail({ to: HELLO, replyTo: parent ? [email, parent] : email, idempotencyKey: key + ':n', subject: `Coaching enquiry: ${full}`, linkify: false,
    text: `Filled in by: ${ROLES[role]}\nPlayer: ${full}\nAge: ${age}\nWhere they live: ${location}\nPosition: ${position}\nEmail: ${email}\n`
      + `Parent email: ${parent || (role === 'parent' ? '(the enquirer is the parent)' : '(not needed, 18 or over)')}\nWhatsApp: ${whatsapp || '(not given)'}\n\n`
      + `Hit Reply to answer them directly.${parent ? ' The parent is on the reply. Keep them copied in.' : ''}` });
  // The auto-reply goes to whatever address was typed, so only a cleaned first name goes back out,
  // and only when the player filled it in; a parent or someone else gets a neutral greeting.
  // The per-address cap stops this form being used to send mail to someone else over and over.
  if (await overRecipientCap([email, parent])) return send(res, 200, { ok: true, notified, replied: false });
  const safeName = role === 'player' ? personName(firstName) : '';
  const greeting = safeName ? `Hi ${safeName}` : 'Hi there';
  const replied = await sendMail({ to: email, cc: parent ? [parent] : undefined, idempotencyKey: key + ':r', subject: 'Thanks for your coaching enquiry',
    text: `${greeting},\n\nThanks. I'll be in touch by email to set up an intro chat${parent ? ", and I'll copy in the parent you gave me" : ''}.\n\nHugh, Rugby Campus\n\n${UNSUBSCRIBE_LINE}` });
  return send(res, 200, { ok: true, notified, replied });
}
