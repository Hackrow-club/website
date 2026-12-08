// HackRow backend: five small HTTPS functions that validate a form and write it to Firestore.
//
//   POST notify    "Get notified" sign-ups               -> notifySignups
//   POST sponsor   sponsor enquiries                     -> sponsorInquiries
//   POST register  event registration (when open)        -> registrations
//   POST school    school registration (a school contact) -> schoolRegistrations
//   GET  status    { open: boolean } for the register page
//
// Registration opens when the document config/registration has { open: true, eventId: "..." }.
import { onRequest } from 'firebase-functions/v2/https';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { createHash } from 'node:crypto';

initializeApp();
const db = getFirestore();

const REGION = 'asia-south1';
const ORIGINS = (
  process.env.ALLOWED_ORIGINS ||
  'https://hackrow.club,https://www.hackrow.club,https://hackrow-club.github.io,http://localhost:5173'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
// No default on purpose: with a known salt, the hashed IPs in rateLimits could be reversed.
// Set IP_SALT in backend/functions/.env before deploying. Without it every form answers 500.
const IP_SALT = process.env.IP_SALT || '';
const LIMIT_PER_MINUTE = 10;

/* ---------- Schemas: what each form accepts ---------- */

const text = (max, required = true) => ({ type: 'text', max, required });
const longText = (max) => ({ type: 'longtext', max, required: false });
const email = { type: 'email', max: 254, required: true };
const phone = (required) => ({ type: 'tel', max: 20, required });

const SCHEMAS = {
  notify: {
    collection: 'notifySignups',
    uniqueBy: ['email'],
    fields: { name: text(100), email },
  },
  sponsor: {
    collection: 'sponsorInquiries',
    fields: { name: text(100), organisation: text(150), email, message: longText(2000) },
  },
  register: {
    collection: 'registrations',
    uniqueBy: ['eventId', 'email'],
    needsOpenRegistration: true,
    fields: { name: text(100), email, phone: phone(false), organisation: text(150), city: text(80) },
  },
  school: {
    collection: 'schoolRegistrations',
    uniqueBy: ['schoolName', 'city', 'email'],
    fields: {
      schoolName: text(150),
      city: text(80),
      state: text(80),
      contactName: text(100),
      contactRole: text(100),
      email,
      phone: phone(true),
      studentsExpected: { type: 'int', min: 1, max: 5000, required: true },
      message: longText(2000),
    },
  },
};

/* ---------- Validation ---------- */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value, spec) {
  if (spec.type === 'int') return value === '' || value == null ? null : Number(value);
  if (typeof value !== 'string') return '';
  const v = spec.type === 'longtext' ? value.replace(/\r\n/g, '\n').trim() : value.replace(/\s+/g, ' ').trim();
  return v.slice(0, spec.max);
}

function validate(schema, body) {
  const data = {};
  const errors = {};
  for (const [key, spec] of Object.entries(schema.fields)) {
    const raw = body[key];
    const value = clean(raw, spec);
    const label = key.replace(/([A-Z])/g, ' $1').toLowerCase();

    if (spec.type === 'int') {
      if (value == null) {
        if (spec.required) errors[key] = `Enter ${label}.`;
        continue;
      }
      if (!Number.isInteger(value) || value < spec.min || value > spec.max) {
        errors[key] = `Enter a whole number from ${spec.min} to ${spec.max}.`;
        continue;
      }
    } else if (!value) {
      if (spec.required) errors[key] = `Enter ${label}.`;
      continue;
    } else if (spec.type === 'email' && !EMAIL.test(value)) {
      errors[key] = 'Enter an email address like name@example.com.';
      continue;
    } else if (spec.type === 'tel' && value.replace(/\D/g, '').length < 7) {
      errors[key] = 'Enter a phone number with at least 7 digits.';
      continue;
    }
    data[key] = spec.type === 'email' ? value.toLowerCase() : value;
  }
  return { data, errors };
}

/* ---------- Helpers ---------- */

const sha = (s) => createHash('sha256').update(s).digest('hex');

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && ORIGINS.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
  }
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  res.set('Access-Control-Max-Age', '3600');
}

// Simple per-IP limit, kept as short-lived documents. Turn on the TTL policy for rateLimits.expiresAt.
// The caller's address. X-Forwarded-For is a list that each proxy adds to on the right:
// everything on the left is typed by the caller and can be faked to dodge the limit, so
// only the last entry (added by Google's front end, the one hop we trust) is used.
function clientIp(req) {
  const hops = String(req.headers['x-forwarded-for'] || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return hops[hops.length - 1] || req.ip || req.socket?.remoteAddress || 'unknown';
}

async function tooMany(req) {
  const ip = clientIp(req);
  const bucket = Math.floor(Date.now() / 60000);
  const ref = db.collection('rateLimits').doc(`${sha(IP_SALT + ip).slice(0, 24)}_${bucket}`);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const count = (snap.exists ? snap.data().count : 0) + 1;
    tx.set(ref, { count, expiresAt: Timestamp.fromMillis(Date.now() + 60 * 60 * 1000) });
    return count > LIMIT_PER_MINUTE;
  });
}

async function registrationConfig() {
  const snap = await db.doc('config/registration').get();
  const cfg = snap.exists ? snap.data() : {};
  return { open: cfg.open === true, eventId: cfg.eventId || 'first-hackathon' };
}

/* ---------- Endpoint factory ---------- */

function formEndpoint(name) {
  const schema = SCHEMAS[name];
  return onRequest({ region: REGION, maxInstances: 5 }, async (req, res) => {
    cors(req, res);
    if (req.method === 'OPTIONS') return res.status(204).send('');
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });

    const body = typeof req.body === 'object' && req.body ? req.body : {};

    // Honeypot: bots fill the hidden field. Pretend it worked.
    if (body.website) return res.status(200).json({ ok: true });

    if (!IP_SALT) {
      console.error('IP_SALT is not set. Add it to backend/functions/.env and deploy again.');
      return res.status(500).json({ ok: false, error: 'server' });
    }

    try {
      if (await tooMany(req)) return res.status(429).json({ ok: false, error: 'rate' });

      const { data, errors } = validate(schema, body);
      if (Object.keys(errors).length) return res.status(400).json({ ok: false, errors });

      if (schema.needsOpenRegistration) {
        const cfg = await registrationConfig();
        if (!cfg.open) return res.status(403).json({ ok: false, error: 'closed' });
        data.eventId = cfg.eventId;
      }

      const doc = { ...data, source: 'website', createdAt: FieldValue.serverTimestamp() };
      const collection = db.collection(schema.collection);

      if (schema.uniqueBy) {
        // the same person (or school) twice just lands on the same document
        const id = sha(schema.uniqueBy.map((k) => String(data[k]).toLowerCase()).join('|'));
        try {
          await collection.doc(id).create(doc);
        } catch (err) {
          if (err.code !== 6) throw err; // 6 = ALREADY_EXISTS
        }
      } else {
        await collection.add(doc);
      }
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error(`${name} failed`, err);
      return res.status(500).json({ ok: false, error: 'server' });
    }
  });
}

export const notify = formEndpoint('notify');
export const sponsor = formEndpoint('sponsor');
export const register = formEndpoint('register');
export const school = formEndpoint('school');

export const status = onRequest({ region: REGION, maxInstances: 5 }, async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'method' });
  try {
    const { open } = await registrationConfig();
    res.set('Cache-Control', 'public, max-age=30');
    return res.status(200).json({ ok: true, open });
  } catch (err) {
    console.error('status failed', err);
    return res.status(500).json({ ok: false, error: 'server' });
  }
});
