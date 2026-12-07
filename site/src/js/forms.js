// Shared form handling: client-side checks, then POST to the Firebase backend (../backend).
// Set VITE_API_BASE to the functions URL, e.g. https://asia-south1-<project>.cloudfunctions.net
import '../styles/forms.css';

const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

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
 * @param {{ path: string, success: string, failure?: string }} options
 */
export function bindForm(form, { path, success, failure }) {
  const status = form.querySelector('.status');
  const submit = form.querySelector('button[type="submit"]');
  const fields = [...form.elements].filter((el) => el.name && el.name !== 'website' && el.type !== 'submit');

  const errorEl = (el) => document.getElementById(`${el.id}-error`);
  const labelOf = (el) => (form.querySelector(`label[for="${el.id}"]`)?.textContent || el.name).trim().toLowerCase();

  function setError(el, message) {
    const out = errorEl(el);
    out.hidden = !message;
    out.textContent = message || '';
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

    const body = Object.fromEntries(fields.map((el) => [el.name, el.value.trim()]));
    body.website = form.elements.website?.value || ''; // honeypot

    submit.disabled = true;
    try {
      const { res, json } = await api(path, { method: 'POST', body });
      if (res.status === 400 && json.errors) {
        fields.forEach((el) => setError(el, json.errors[el.name] || ''));
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }
      if (res.status === 429) {
        status.textContent = 'Too many tries. Please wait a minute and try again.';
        return;
      }
      if (res.status === 403 && json.error === 'closed') {
        status.textContent = 'Registration isn’t open yet.';
        return;
      }
      if (!res.ok || !json.ok) throw new Error(`Backend answered ${res.status}`);
      form.reset();
      status.textContent = success;
    } catch (err) {
      console.warn(`${path} failed:`, err);
      status.textContent = failure || 'That didn’t go through. Please try again, or email hello@hackrow.club.';
    } finally {
      submit.disabled = false;
    }
  });
}
