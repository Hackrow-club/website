// Blog list page. The guides are real pages at their own addresses (blog/<name>/index.html) and are written
// into this page's HTML, so search engines read them without running any script.
// This script adds the posts written on the admin page. It reads published posts straight from Firestore over REST
// (the rules only let the public read posts with published == true). Those open at /blog/#post/<address>.
import { lenis } from './site.js';
import { renderMarkdown, esc } from './blog-md.js';
import '../styles/blog.css';

const PROJECT = import.meta.env.VITE_FIREBASE_PROJECT_ID || '';
const KEY = import.meta.env.VITE_FIREBASE_API_KEY || '';
const DB = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)`;
const keyQuery = KEY ? `?key=${KEY}` : '';

const $ = (s) => document.querySelector(s);
const listEl = $('#blog-top');
const grid = $('#post-grid');
const postEl = $('#post');

const day = (iso) => (iso ? new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' }) : '');

function toPost(doc) {
  const f = doc.fields || {};
  return {
    slug: doc.name.split('/').pop(),
    title: f.title?.stringValue || '',
    excerpt: f.excerpt?.stringValue || '',
    body: f.body?.stringValue || '',
    author: f.author?.stringValue || '',
    published: f.published?.booleanValue === true,
    at: f.publishedAt?.timestampValue || f.createdAt?.timestampValue || '',
  };
}

async function loadPosts() {
  const res = await fetch(`${DB}/documents:runQuery${keyQuery}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'blogPosts' }],
        where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } },
        limit: 100,
      },
    }),
  });
  if (!res.ok) throw new Error(`Firestore answered ${res.status}`);
  return (await res.json())
    .filter((x) => x.document)
    .map((x) => toPost(x.document))
    .sort((a, b) => b.at.localeCompare(a.at));
}

async function loadPost(slug) {
  const res = await fetch(`${DB}/documents/blogPosts/${encodeURIComponent(slug)}${keyQuery}`);
  if (!res.ok) return null; // missing, or a draft (the rules refuse it)
  const post = toPost(await res.json());
  return post.published ? post : null;
}

/* ---------- Views ---------- */

let cached = null; // the posts written on the admin page, once loaded

function show(view) {
  listEl.hidden = view !== 'list';
  postEl.hidden = view !== 'post';
  document.dispatchEvent(new Event('hr:sections-changed')); // the contents drawer lists what is showing
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else scrollTo(0, 0);
}

function card(p) {
  return `<a class="post-card bracket-panel" href="#post/${esc(p.slug)}" data-at="${esc(p.at)}" data-written>
    <div class="panel-in">
      <p class="post-meta">${esc([day(p.at), p.author].filter(Boolean).join(' · '))}</p>
      <h2>${esc(p.title)}</h2>
      ${p.excerpt ? `<p class="post-excerpt">${esc(p.excerpt)}</p>` : ''}
      <span class="post-more">Read the post</span>
    </div>
  </a>`;
}

// the written cards go in among the guides, newest first (the guides keep their order when dates tie)
function placeCards(posts) {
  grid.querySelectorAll('[data-written]').forEach((el) => el.remove());
  grid.insertAdjacentHTML('beforeend', posts.map(card).join(''));
  [...grid.children]
    .map((el, i) => ({ el, i, at: el.dataset.at || '' }))
    .sort((a, b) => b.at.localeCompare(a.at) || a.i - b.i)
    .forEach(({ el }) => grid.append(el));
}

async function showList() {
  document.title = 'Blog: Hackathon Guides for Students | HackRow';
  show('list');
  if (!PROJECT) return;
  try {
    if (!cached) cached = await loadPosts();
    placeCards(cached);
  } catch (err) {
    // the guides are already on the page, so a failure here is not shown to the visitor
    console.warn('blog list failed:', err);
  }
}

async function showPost(slug) {
  show('post');
  postEl.innerHTML = '<p class="blog-status" role="status">Loading…</p>';
  let post = null;
  try {
    post = (cached && cached.find((p) => p.slug === slug)) || (PROJECT ? await loadPost(slug) : null);
  } catch (err) {
    console.warn('blog post failed:', err);
  }
  if (location.hash !== `#post/${slug}`) return; // the visitor has moved on
  if (!post) {
    document.title = 'Post not found | HackRow';
    postEl.innerHTML = '<a class="blog-back" href="#">All posts</a><h1>This post is not available</h1><p class="blog-status">It may have been taken down, or the address is wrong.</p>';
    return;
  }
  document.title = `${post.title} | HackRow`;
  postEl.innerHTML = `<a class="blog-back" href="#">All posts</a>
    <p class="blog-kicker">Blog</p>
    <h1>${esc(post.title)}</h1>
    <p class="post-meta">${esc([day(post.at), post.author].filter(Boolean).join(' · '))}</p>
    <div class="prose">${renderMarkdown(post.body)}</div>`;
}

function route() {
  const m = location.hash.match(/^#post\/([a-z0-9-]{1,80})$/);
  if (m) showPost(m[1]);
  else showList();
}

addEventListener('hashchange', route);
route();
