import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/config';

// Plain fetch to Supabase's REST API (PostgREST) with the public anon key, instead of the full supabase-js client:
// the site only ever inserts a row or reads the colleges table. Row-level security still decides what the key can do.
export interface RestError { message: string; code?: string }
export interface RestResult<T> { data: T | null; error: RestError | null }

export const supabaseConfigured = () => !!(SUPABASE_URL && SUPABASE_ANON_KEY);

function restUrl(path: string) { return `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${path}`; }
const restHeaders = () => ({ apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` });

async function restError(r: Response): Promise<RestError> {
  const body = await r.json().catch(() => ({})) as { message?: string; code?: string };
  return { message: body.message || `HTTP ${r.status}`, code: body.code };
}

/** Inserts one row. Never throws: a network failure comes back as an error. */
export async function restInsert(table: string, row: Record<string, unknown>): Promise<{ error: RestError | null }> {
  try {
    const r = await fetch(restUrl(table), { method: 'POST', headers: { ...restHeaders(), 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
    return { error: r.ok ? null : await restError(r) };
  } catch { return { error: { message: 'network', code: '' } }; }
}

/** Reads rows, e.g. restSelect('colleges', 'select=*&order=name'). Never throws. */
export async function restSelect<T = Record<string, unknown>>(table: string, query: string): Promise<RestResult<T[]>> {
  try {
    const r = await fetch(`${restUrl(table)}?${query}`, { headers: { ...restHeaders(), Accept: 'application/json' } });
    if (!r.ok) return { data: null, error: await restError(r) };
    return { data: (await r.json()) as T[], error: null };
  } catch { return { data: null, error: { message: 'network', code: '' } }; }
}

export type EmailSource = 'coach_unlock' | 'training_program' | 'newsletter' | 'article_notify' | 'search_shortlist';

/** Store a captured email. Falls back to console logging when Supabase isn't configured yet. */
/** Fire-and-forget POST to one of our /api functions. Never throws, never awaited by the form. */
function ping(path: string, body: Record<string, unknown>): void {
  try { void fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, website: '' }), keepalive: true }).catch(() => {}); } catch { /* ignore */ }
}

/** True only when the address was stored (or was already there). The thank-you email goes out after that. */
export async function captureEmail(email: string, source: EmailSource): Promise<boolean> {
  let saved = true;
  if (!supabaseConfigured()) {
    console.info(`[RugbyCampus] email captured (no DB configured): ${email} — ${source}`);
  } else {
    const { error } = await restInsert('email_subscribers', { email, source });
    if (error && error.code !== '23505' && !error.message.includes('duplicate')) {
      console.error('captureEmail failed:', error.message);
      saved = false;
    }
  }
  // search_shortlist gets its own email from /api/shortlist-email; every other box gets a short thank-you.
  if (saved && source !== 'search_shortlist') ping('/api/welcome-email', { email, source });
  return saved;
}

export interface ContactMessage { name: string; email: string; type: string; message: string; }

/** True when Hugh has the message: saved to the contacts table, or the notification email was accepted. */
export async function submitContact(msg: ContactMessage): Promise<boolean> {
  const mailed = fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...msg, website: '' }) })
    .then(async (r) => r.ok && (await r.json().catch(() => ({}))).notified === true)
    .catch(() => false);
  const saved = supabaseConfigured()
    ? restInsert('contacts', { ...msg }).then(({ error }) => {
      if (error) console.error('submitContact failed:', error.message);
      return !error;
    })
    : Promise.resolve(false);
  const [a, b] = await Promise.all([mailed, saved]);
  return a || b;
}


export interface CoachingEnquiry { role: string; firstName: string; lastName: string; age: string; location: string; position: string; email: string; parentEmail?: string; whatsapp?: string; website?: string }

/** Paid-coaching form. Emails Hugh via /api/coaching-enquiry and saves a copy to the existing contacts table (type 'coaching'). True if either worked. */
export async function submitCoachingEnquiry(q: CoachingEnquiry): Promise<boolean> {
  const mailed = fetch('/api/coaching-enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q) })
    .then(async (r) => r.ok && (await r.json().catch(() => ({}))).notified === true)
    .catch(() => false);
  const saved = supabaseConfigured() && !q.website
    ? restInsert('contacts', {
      name: `${q.firstName} ${q.lastName}`, email: q.email, type: 'coaching',
      message: `Filled in by: ${q.role}\nAge: ${q.age}\nWhere they live: ${q.location}\nPosition: ${q.position}\nParent email: ${q.parentEmail || '(none)'}\nWhatsApp: ${q.whatsapp || '(none)'}`,
    }).then(({ error }) => !error)
    : Promise.resolve(false);
  const [a, b] = await Promise.all([mailed, saved]);
  return a || b;
}
