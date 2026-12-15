// HackRow admin: signs in with Firebase email + password (REST) and reads Firestore (REST).
// No SDK and no Cloud Functions. Who may read is decided by firestore.rules (admins/{uid}), not by this page.
import { renderMarkdown } from './blog-md.js';
const PROJECT = import.meta.env.VITE_FIREBASE_PROJECT_ID || '';
const KEY = import.meta.env.VITE_FIREBASE_API_KEY || '';
const DB = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)`;

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const LISTS = {
  registrations: { c: 'registrations', title: 'Registrations', cols: [['name', 'Name'], ['email', 'Email'], ['phone', 'Phone'], ['organisation', 'School or college'], ['city', 'City'], ['eventId', 'Event'], ['createdAt', 'Sent']] },
  notify: { c: 'notifySignups', title: 'Get notified', cols: [['name', 'Name'], ['email', 'Email'], ['createdAt', 'Sent']] },
  sponsors: { c: 'sponsorInquiries', title: 'Sponsor enquiries', cols: [['name', 'Name'], ['organisation', 'Organisation'], ['email', 'Email'], ['message', 'Message'], ['createdAt', 'Sent']] },
  schools: { c: 'schoolRegistrations', title: 'Schools', cols: [['schoolName', 'School'], ['city', 'City'], ['state', 'State'], ['contactName', 'Contact'], ['contactRole', 'Role'], ['email', 'Email'], ['phone', 'Phone'], ['studentsExpected', 'Students'], ['message', 'Message'], ['createdAt', 'Sent']] },
};
const VIEWS = ['overview', ...Object.keys(LISTS), 'blog'];

/* ---------- Sign-in (Firebase Auth REST) ---------- */

let session = null; // { idToken, refreshToken, uid, email, exp }
const saved = {
  get: () => { try { return sessionStorage.getItem('hr-admin-rt'); } catch { return null; } },
  set: (v) => { try { v ? sessionStorage.setItem('hr-admin-rt', v) : sessionStorage.removeItem('hr-admin-rt'); } catch { /* not remembered */ } },
};

function keep(idToken, refreshToken, uid, expiresIn, email) {
  session = { idToken, refreshToken, uid, email: email || session?.email || '', exp: Date.now() + Number(expiresIn) * 1000 };
  saved.set(refreshToken);
}

async function signIn(email, password) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || 'FAILED');
  keep(j.idToken, j.refreshToken, j.localId, j.expiresIn, j.email);
}

async function refresh(rt) {
  const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(rt)}`,
  });
  const j = await r.json();
  if (!r.ok) throw new Error('expired');
  keep(j.id_token, j.refresh_token, j.user_id, j.expires_in);
}

async function fs(path, { method = 'GET', body } = {}) {
  if (!session) throw new Error('signed out');
  if (Date.now() > session.exp - 60000) await refresh(session.refreshToken);
  const r = await fetch(path.startsWith('http') ? path : `${DB}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${session.idToken}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.error?.message || `Firestore ${r.status}`);
  return json;
}

/* ---------- Firestore helpers ---------- */

const val = (v) => (v == null ? '' : v.stringValue ?? v.integerValue ?? v.timestampValue ?? String(v.booleanValue ?? ''));
const plain = (doc) => ({ _id: doc.name.split('/').pop(), ...Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, val(v)])) });
const when = (iso) => (iso ? new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '');

async function loadAll(collection) {
  const out = [];
  let token = '';
  do {
    const j = await fs(`documents/${collection}?pageSize=300&orderBy=createdAt%20desc${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`);
    out.push(...(j.documents || []).map(plain));
    token = j.nextPageToken || '';
  } while (token && out.length < 3000);
  return out;
}

async function count(collection) {
  const j = await fs(`documents:runAggregationQuery`, {
    method: 'POST',
    body: { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: collection }] }, aggregations: [{ alias: 'n', count: {} }] } },
  });
  return Number(j[0]?.result?.aggregateFields?.n?.integerValue || 0);
}

async function recentDates(collection, days) {
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const j = await fs(`documents:runQuery`, {
    method: 'POST',
    body: { structuredQuery: { from: [{ collectionId: collection }], select: { fields: [{ fieldPath: 'createdAt' }] }, where: { fieldFilter: { field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN_OR_EQUAL', value: { timestampValue: since } } } } },
  });
  return j.filter((x) => x.document).map((x) => x.document.fields?.createdAt?.timestampValue).filter(Boolean);
}

/* ---------- Overview ---------- */

let toastTimer;
function toast(m) {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

function drawChart(dates, days = 14) {
  const buckets = Array(days).fill(0);
  const today = new Date().setHours(0, 0, 0, 0);
  dates.forEach((d) => {
    const i = days - 1 - Math.floor((today - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
    if (i >= 0 && i < days) buckets[i] += 1;
  });
  const mx = Math.max(4, ...buckets), W = 600, H = 220, bw = 30, g = 12;
  let s = '';
  [0, mx / 2, mx].forEach((y) => {
    const yy = H - 30 - (y / mx) * (H - 50);
    s += `<line x1="28" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--line)"/><text x="0" y="${yy + 4}">${Math.round(y)}</text>`;
  });
  buckets.forEach((n, i) => {
    const h = (n / mx) * (H - 50), px = 36 + i * (bw + g);
    const day = new Date(today - (days - 1 - i) * 864e5);
    s += `<rect x="${px}" y="${H - 30 - h}" width="${bw}" height="${h}" fill="var(--bar)" rx="3"><title>${n} on ${day.toLocaleDateString([], { day: 'numeric', month: 'short' })}</title></rect>`;
    if (i % 3 === 0) s += `<text x="${px}" y="${H - 10}">${day.toLocaleDateString([], { day: 'numeric', month: 'short' })}</text>`;
  });
  $('#chart').innerHTML = s;
}

async function overview() {
  $('#stats').innerHTML = '<p class="sub">Loading…</p>';
  try {
    const [r, n, s, sc, d1, d2] = await Promise.all([
      count('registrations'), count('notifySignups'), count('sponsorInquiries'), count('schoolRegistrations'),
      recentDates('notifySignups', 14), recentDates('registrations', 14),
    ]);
    const card = (label, v, hash) => `<a class="card stat" href="#${hash}"><div class="lbl">${label}</div><div class="num"><span>[</span> ${v} <span>]</span></div></a>`;
    $('#stats').innerHTML = card('Registrations', r, 'registrations') + card('Get notified', n, 'notify') + card('Sponsor enquiries', s, 'sponsors') + card('Schools', sc, 'schools');
    drawChart([...d1, ...d2]);
  } catch (e) {
    $('#stats').innerHTML = `<p class="sub">Could not load the numbers: ${esc(e.message)}</p>`;
  }
  loadRegistration();
}

async function loadRegistration() {
  try {
    const f = (await fs('documents/config/registration')).fields || {};
    setRegistration(f.open?.booleanValue === true, f.eventId?.stringValue || 'first-hackathon');
  } catch {
    setRegistration(false, 'first-hackathon', true); // no config document yet
  }
}

function setRegistration(open, eventId, missing) {
  $('#reg-state').innerHTML = `<i></i>Registration ${open ? 'open' : 'closed'}`;
  $('#reg-state').classList.toggle('off', !open);
  $('#event-id').value = eventId;
  $('#reg-toggle').textContent = open ? 'Close registration' : 'Open registration';
  $('#reg-toggle').dataset.open = String(open);
  $('#reg-note').textContent = missing ? 'No config/registration document yet. Saving creates it.' : '';
}

$('#reg-toggle').onclick = async () => {
  const open = $('#reg-toggle').dataset.open !== 'true';
  const eventId = $('#event-id').value.trim() || 'first-hackathon';
  try {
    await fs('documents/config/registration?updateMask.fieldPaths=open&updateMask.fieldPaths=eventId', {
      method: 'PATCH',
      body: { fields: { open: { booleanValue: open }, eventId: { stringValue: eventId } } },
    });
    setRegistration(open, eventId);
    toast(open ? 'Registration is open' : 'Registration is closed');
  } catch (e) {
    toast(`Not saved: ${e.message}`);
  }
};

/* ---------- Lists ---------- */

const cache = {};
let current = null;

const csvCell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // stops a spreadsheet running a typed formula
  return `"${s.replace(/"/g, '""')}"`;
};

function drawList() {
  const L = LISTS[current];
  const q = $('#q').value.toLowerCase();
  const rows = (cache[current] || []).filter((r) => L.cols.some(([k]) => String(r[k] ?? '').toLowerCase().includes(q)));
  $('#tb').innerHTML = rows
    .map((r) => `<tr>${L.cols.map(([k]) => `<td${k === 'message' ? ' class="msg"' : ''} title="${k === 'message' ? esc(r[k]) : ''}">${k === 'createdAt' ? esc(when(r[k])) : k === 'email' ? `<a href="mailto:${esc(r[k])}">${esc(r[k])}</a>` : esc(r[k])}</td>`).join('')}<td style="text-align:right"><button class="btn sm ghost" data-del="${esc(r._id)}">Delete</button></td></tr>`)
    .join('');
  $('#none').hidden = rows.length > 0;
  $('#lcount').textContent = `${rows.length} of ${(cache[current] || []).length} shown`;
}

async function showList(key) {
  current = key;
  const L = LISTS[key];
  $('#ltitle').textContent = L.title;
  $('#th').innerHTML = L.cols.map(([, label]) => `<th>${label}</th>`).join('') + '<th></th>';
  $('#q').value = '';
  $('#tb').innerHTML = '';
  $('#lcount').textContent = 'Loading…';
  try {
    cache[key] = await loadAll(L.c);
    if (current === key) drawList();
  } catch (e) {
    $('#lcount').textContent = `Could not load: ${e.message}`;
  }
}

$('#q').oninput = () => current && drawList();

$('#exp').onclick = () => {
  const L = LISTS[current];
  const lines = [L.cols.map(([, l]) => csvCell(l)).join(',')].concat((cache[current] || []).map((r) => L.cols.map(([k]) => csvCell(r[k])).join(',')));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
  a.download = `hackrow-${current}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};

$('#tb').onclick = async (e) => {
  const b = e.target.closest('[data-del]');
  if (!b || !confirm('Delete this entry for good?')) return;
  try {
    await fs(`documents/${LISTS[current].c}/${b.dataset.del}`, { method: 'DELETE' });
    cache[current] = cache[current].filter((r) => r._id !== b.dataset.del);
    drawList();
    toast('Deleted');
  } catch (err) {
    toast(`Not deleted: ${err.message}`);
  }
};

/* ---------- Blog (write, publish and delete posts; the public page is /blog/) ---------- */

const BLOG = `${import.meta.env.BASE_URL}blog/`;
const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
let editing = null; // address of the post being edited, null for a new one
let slugTouched = false;
const isLive = (p) => p.published === 'true';

function drawPosts() {
  const rows = cache.blog || [];
  $('#blog-count').textContent = rows.length ? `${rows.length} post${rows.length === 1 ? '' : 's'}, ${rows.filter(isLive).length} published` : 'Nothing written yet.';
  $('#bp-tb').innerHTML = rows
    .map((p) => `<tr><td><strong>${esc(p.title)}</strong><br><span class="sub-s">${esc(p._id)}</span></td><td><span class="pill ${isLive(p) ? 'on' : ''}">${isLive(p) ? 'Published' : 'Draft'}</span></td><td>${esc(when(p.updatedAt || p.createdAt))}</td><td style="text-align:right;white-space:nowrap">${isLive(p) ? `<a class="btn sm ghost" href="${BLOG}#post/${esc(p._id)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none">View</a> ` : ''}<button class="btn sm ghost" data-edit="${esc(p._id)}" type="button">Edit</button> <button class="btn sm ghost" data-bdel="${esc(p._id)}" type="button">Delete</button></td></tr>`)
    .join('');
  $('#bp-none').hidden = rows.length > 0;
}

const previewPost = () => { $('#bp-prev').innerHTML = renderMarkdown($('#bp-body').value) || '<p class="sub">Nothing to preview yet.</p>'; };

function closeEditor() {
  editing = null;
  $('#bp-editor').hidden = true;
  $('#bp-listcard').hidden = false;
}

function openEditor(p) {
  editing = p ? p._id : null;
  slugTouched = Boolean(p);
  $('#bp-heading').textContent = p ? 'Edit post' : 'New post';
  $('#bp-title').value = p?.title || '';
  $('#bp-slug').value = p?._id || '';
  $('#bp-slug').readOnly = Boolean(p); // the address is the document id, so it cannot change
  $('#bp-author').value = p ? p.author || '' : 'HackRow team';
  $('#bp-excerpt').value = p?.excerpt || '';
  $('#bp-body').value = p?.body || '';
  $('#bp-pub').checked = p ? isLive(p) : false;
  $('#bp-msg').textContent = '';
  const view = $('#bp-view');
  view.hidden = !(p && isLive(p));
  if (p) view.href = `${BLOG}#post/${p._id}`;
  $('#bp-listcard').hidden = true;
  $('#bp-editor').hidden = false;
  previewPost();
  $('#bp-title').focus();
}

async function showBlog() {
  closeEditor();
  $('#blog-count').textContent = 'Loading…';
  try {
    cache.blog = await loadAll('blogPosts');
    drawPosts();
  } catch (e) {
    $('#blog-count').textContent = `Could not load: ${e.message}`;
  }
}

$('#bp-new').onclick = () => openEditor(null);
$('#bp-cancel').onclick = closeEditor;
$('#bp-body').oninput = previewPost;
$('#bp-title').oninput = () => { if (!slugTouched) $('#bp-slug').value = slugify($('#bp-title').value); };
$('#bp-slug').oninput = () => { slugTouched = true; };

$('#bp-tb').onclick = async (e) => {
  const edit = e.target.closest('[data-edit]');
  if (edit) return openEditor((cache.blog || []).find((p) => p._id === edit.dataset.edit));
  const del = e.target.closest('[data-bdel]');
  if (!del || !confirm('Delete this post for good?')) return;
  try {
    await fs(`documents/blogPosts/${del.dataset.bdel}`, { method: 'DELETE' });
    cache.blog = cache.blog.filter((p) => p._id !== del.dataset.bdel);
    drawPosts();
    toast('Deleted');
  } catch (err) {
    toast(`Not deleted: ${err.message}`);
  }
};

$('#bp-form').onsubmit = async (e) => {
  e.preventDefault();
  const msg = $('#bp-msg');
  msg.textContent = '';
  const title = $('#bp-title').value.trim();
  const body = $('#bp-body').value.trim();
  const excerpt = $('#bp-excerpt').value.trim();
  const author = $('#bp-author').value.trim();
  const slug = editing || slugify($('#bp-slug').value || title);
  if (!title) return (msg.textContent = 'Add a title.');
  if (!body) return (msg.textContent = 'Write the post.');
  if (!slug) return (msg.textContent = 'The address needs letters or numbers.');
  const existing = (cache.blog || []).find((p) => p._id === slug);
  if (!editing && existing) return (msg.textContent = 'A post with this address already exists. Change the address.');
  const published = $('#bp-pub').checked;
  const now = new Date().toISOString();
  // An empty summary or author is left out (the rules want a field to hold text if it is there); a field named in
  // the update mask but missing from the body is removed from the document.
  const fields = {
    title: { stringValue: title },
    body: { stringValue: body },
    published: { booleanValue: published },
    createdAt: { timestampValue: existing?.createdAt || now },
    updatedAt: { timestampValue: now },
    ...(excerpt ? { excerpt: { stringValue: excerpt } } : {}),
    ...(author ? { author: { stringValue: author } } : {}),
    ...(published ? { publishedAt: { timestampValue: existing?.publishedAt || now } } : {}),
  };
  const mask = ['title', 'body', 'published', 'createdAt', 'updatedAt', 'excerpt', 'author', 'publishedAt'].map((k) => `updateMask.fieldPaths=${k}`).join('&');
  const save = $('#bp-save');
  save.disabled = true;
  try {
    await fs(`documents/blogPosts/${slug}?${mask}${editing ? '' : '&currentDocument.exists=false'}`, { method: 'PATCH', body: { fields } });
    cache.blog = await loadAll('blogPosts');
    drawPosts();
    closeEditor();
    toast(published ? 'Saved and published' : 'Saved as a draft');
  } catch (err) {
    msg.textContent = `Not saved: ${err.message}`;
  } finally {
    save.disabled = false;
  }
};

/* ---------- Routing and sign-in screen ---------- */

function route() {
  let h = location.hash.slice(1);
  if (!VIEWS.includes(h)) h = 'overview';
  const isList = h !== 'overview' && h !== 'blog';
  $('#overview').classList.toggle('on', h === 'overview');
  $('#list').classList.toggle('on', isList);
  $('#blog').classList.toggle('on', h === 'blog');
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('on', a.dataset.v === h);
    a.setAttribute('aria-current', a.dataset.v === h ? 'page' : 'false');
  });
  scrollTo(0, 0);
  if (!session) return;
  if (h === 'blog') showBlog();
  else if (isList) showList(h);
  else overview();
}

function screen(name, message = '') {
  $('#gate').hidden = name !== 'gate';
  $('#app').hidden = name !== 'app';
  $('#gate-msg').textContent = message;
}

async function enter() {
  try {
    await fs(`documents/admins/${session.uid}`); // only admins have this document
  } catch {
    session = null;
    saved.set(null);
    return screen('gate', 'This account is not an admin of HackRow.');
  }
  $('#who').textContent = session.email;
  screen('app');
  route();
}

$('#login').onsubmit = async (e) => {
  e.preventDefault();
  $('#gate-msg').textContent = '';
  try {
    await signIn($('#email').value.trim(), $('#password').value);
    $('#password').value = '';
    await enter();
  } catch (err) {
    const bad = /INVALID|EMAIL_NOT_FOUND|PASSWORD/.test(err.message);
    $('#gate-msg').textContent = bad ? 'Wrong email or password.' : `Could not sign in: ${err.message}`;
  }
};

$('#out').onclick = () => {
  session = null;
  saved.set(null);
  Object.keys(cache).forEach((k) => delete cache[k]);
  screen('gate');
};

addEventListener('hashchange', route);

(async () => {
  if (!PROJECT || !KEY) return screen('gate', 'Set VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_API_KEY, then build again.');
  const rt = saved.get();
  if (rt) {
    try {
      await refresh(rt);
      const info = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: session.idToken }),
      }).then((r) => r.json());
      session.email = info.users?.[0]?.email || '';
      return enter();
    } catch {
      saved.set(null);
    }
  }
  screen('gate');
})();
