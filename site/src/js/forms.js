// Shared form handling: client-side checks, then one of two ways to send.
//
//   VITE_API_BASE set    POST to the Firebase backend (../backend), e.g.
//                        https://asia-south1-<project>.cloudfunctions.net
//   VITE_API_BASE empty  no backend yet: the form opens the visitor's own email app with a
//                        message to hello@hackrow.club already written, and says so on the page.
import '../styles/forms.css';

const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
const INBOX = 'hello@hackrow.club';

// Free-tier mode (no Cloud Functions): write straight to Firestore over REST. The security rules in
// ../backend/firestore.rules are the only gatekeeper. Needs VITE_FIREBASE_PROJECT_ID; the API key is optional here.
const PROJECT = import.meta.env.VITE_FIREBASE_PROJECT_ID || '';
const KEY = import.meta.env.VITE_FIREBASE_API_KEY || '';
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)`;
const keyQuery = KEY ? `?key=${KEY}` : '';

export const hasBackend = Boolean(BASE || PROJECT);

// path used by the page -> collection. `unique` fields are hashed into the document id, so the same
// person twice lands on one document. `config` means registration must be open (config/registration).
const TARGETS = {
  notify: { collection: 'notifySignups', unique: ['email'] },
  sponsor: { collection: 'sponsorInquiries' },
  register: { collection: 'registrations', unique: ['eventId', 'email'], config: true },
  school: { collection: 'schoolRegistrations', unique: ['schoolName', 'city', 'email'] },
};

const sha256 = async (s) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

/** Returns 'ok' or 'closed'. Throws on any other failure. */
async function saveDirect(path, body) {
  const target = TARGETS[path];
  if (!target) throw new Error(`No Firestore target for "${path}"`);
  const data = {};
  for (const [k, v] of Object.entries(body)) if (k !== 'website' && String(v).trim() !== '') data[k] = String(v).trim();
  if (data.email) data.email = data.email.toLowerCase();

  if (target.config) {
    const r = await fetch(`${FS}/documents/config/registration${keyQuery}`);
    const f = r.ok ? (await r.json()).fields || {} : {};
    if (f.open?.booleanValue !== true) return 'closed';
    data.eventId = f.eventId?.stringValue || 'first-hackathon';
  }
  data.source = 'website';

  const fields = {};
  for (const [k, v] of Object.entries(data)) fields[k] = k === 'studentsExpected' ? { integerValue: String(parseInt(v, 10)) } : { stringValue: v };

  const id = target.unique ? await sha256(target.unique.map((k) => String(data[k]).toLowerCase()).join('|')) : crypto.randomUUID().replace(/-/g, '');
  const name = `projects/${PROJECT}/databases/(default)/documents/${target.collection}/${id}`;
  // The rules need createdAt == request.time, which only a commit with a server-time transform can send.
  const res = await fetch(`${FS}/documents:commit${keyQuery}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [{ update: { name, fields }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }],
    }),
  });
  if (res.ok) return 'ok';
  const err = await res.json().catch(() => ({}));
  if (res.status === 409 || err.error?.status === 'ALREADY_EXISTS') return 'ok'; // already on the list
  throw new Error(`Firestore answered ${res.status} ${err.error?.status || ''}`);
}

export async function api(path, { method = 'GET', body } = {}) {
  if (!BASE) throw new Error('VITE_API_BASE is not set');
  const res = await fetch(`${BASE}/${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = {};
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }
  return { res, json };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * @param {HTMLFormElement} form  fields need a name, an id, and an <p class="error" id="{id}-error" hidden>
 * @param {{ path: string, success: string, failure?: string, subject?: string }} options
 *   path     backend endpoint
 *   subject  subject line of the email used when there is no backend
 */
export function bindForm(form, { path, success, failure, subject = 'Message from hackrow.club' }) {
  if (!form) return;
  const status = form.querySelector('.status');
  const submit = form.querySelector('button[type="submit"]');
  const fields = [...form.elements].filter((el) => el.name && el.name !== 'website' && el.type !== 'submit');

  const errorEl = (el) => document.getElementById(`${el.id}-error`);
  const labelText = (el) => (form.querySelector(`label[for="${el.id}"]`)?.textContent || el.name).trim();
  const labelOf = (el) => labelText(el).toLowerCase();

  function setError(el, message) {
    const out = errorEl(el);
    if (out) {
      out.hidden = !message;
      out.textContent = message || '';
    }
    if (message) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
  }

  function check(el) {
    const value = el.value.trim();
    if (!value) return el.required ? `Enter ${labelOf(el)}.` : '';
    if (el.type === 'email' && !EMAIL.test(value)) return 'Enter an email address like name@example.com.';
    if (el.type === 'tel' && value.replace(/\D/g, '').length < 7) return 'Enter a phone number with at least 7 digits.';
    if (el.type === 'number') {
      const n = Number(value);
      if (!Number.isInteger(n) || n < Number(el.min || 1) || n > Number(el.max || 1e6)) {
        return `Enter a whole number from ${el.min || 1} to ${el.max || 1e6}.`;
      }
    }
    return '';
  }

  function say(message, link) {
    status.textContent = message;
    if (link) {
      const a = document.createElement('a');
      a.href = link;
      a.textContent = 'Open the email again';
      status.append(' ', a, '.');
    }
  }

  // No backend: hand the message to the visitor's own email app.
  function sendByEmail() {
    const lines = fields.filter((el) => el.value.trim()).map((el) => `${labelText(el)}: ${el.value.trim()}`);
    const href = `mailto:${INBOX}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    say(`Your email app should open with the message ready. Press send there and it reaches us. If nothing opens, write to ${INBOX}.`, href);
    location.href = href;
  }

  fields.forEach((el) => el.addEventListener('input', () => el.hasAttribute('aria-invalid') && setError(el, check(el))));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    let firstBad = null;
    fields.forEach((el) => {
      const message = check(el);
      setError(el, message);
      if (message && !firstBad) firstBad = el;
    });
    if (firstBad) return firstBad.focus();
    if (form.elements.website?.value) return say(success); // honeypot: a bot filled the hidden field

    if (!hasBackend) return sendByEmail();

    const body = Object.fromEntries(fields.map((el) => [el.name, el.value.trim()]));
    body.website = '';

    submit.disabled = true;
    try {
      if (PROJECT) {
        if ((await saveDirect(path, body)) === 'closed') return say('Registration is not open yet.');
        form.reset();
        return say(success);
      }
      const { res, json } = await api(path, { method: 'POST', body });
      if (res.status === 400 && json.errors) {
        fields.forEach((el) => setError(el, json.errors[el.name] || ''));
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }
      if (res.status === 429) return say('Too many tries. Please wait a minute and try again.');
      if (res.status === 403 && json.error === 'closed') return say('Registration is not open yet.');
      if (!res.ok || !json.ok) throw new Error(`Backend answered ${res.status}`);
      form.reset();
      say(success);
    } catch (err) {
      console.warn(`${path} failed:`, err);
      say(failure || `That did not go through. Please try again, or write to ${INBOX}.`);
    } finally {
      submit.disabled = false;
    }
  });
}
