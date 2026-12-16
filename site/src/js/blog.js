// Blog page. Not linked from anywhere on the public site; posts are written on the admin page.
// Reads published posts straight from Firestore over REST (the rules only let the public read posts with published == true).
// One page, two views, switched by the address: /blog/ is the list, /blog/#post/<address> is one post.
import { lenis } from './site.js';
import { renderMarkdown, esc } from './blog-md.js';
import { renderPdfPages } from './blog-pdf.js';
import pdfData from '../data/blog-pdf-posts.json';
import '../styles/blog.css';

const PROJECT = import.meta.env.VITE_FIREBASE_PROJECT_ID || '';
const KEY = import.meta.env.VITE_FIREBASE_API_KEY || '';
const DB = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)`;
const keyQuery = KEY ? `?key=${KEY}` : '';

const $ = (s) => document.querySelector(s);
const listEl = $('#blog-top');
const grid = $('#post-grid');
const status = $('#blog-status');
const postEl = $('#post');

const day = (iso) => (iso ? new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' }) : '');

// Posts that are pages of the designed PDF (brand/HackRow-Blog-Posts.pdf, copied to public/blog-pdf by
// scripts/sync-brand.mjs). Each one shows only its own pages, exactly as designed. They are listed in
// src/data/blog-pdf-posts.json and appear alongside the posts written on the admin page.
const PDF_URL = `${import.meta.env.BASE_URL}blog-pdf/${pdfData.file}`;
const pdfPosts = pdfData.posts.map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt, author: p.author, category: p.category, readTime: p.readTime, pages: p.pages, at: p.date }));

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

let cached = null;

let pdfView = null; // the PDF post being shown, so leaving it can stop its drawing

function stopPdf() {
  if (!pdfView) return;
  pdfView.stopped = true;
  pdfView.handle?.destroy();
  pdfView = null;
}

function show(view) {
  stopPdf();
  listEl.hidden = view !== 'list';
  postEl.hidden = view !== 'post';
  document.dispatchEvent(new Event('hr:sections-changed')); // the contents drawer lists what is showing
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else scrollTo(0, 0);
}

function card(p) {
  const meta = [day(p.at), p.author, p.readTime].filter(Boolean).join(' · ');
  return `<a class="post-card bracket-panel" href="#post/${esc(p.slug)}">
    <div class="panel-in">
      ${p.category ? `<p class="post-cat">${esc(p.category)}</p>` : ''}
      <p class="post-meta">${esc(meta)}</p>
      <h2>${esc(p.title)}</h2>
      ${p.excerpt ? `<p class="post-excerpt">${esc(p.excerpt)}</p>` : ''}
      <span class="post-more">Read the post</span>
    </div>
  </a>`;
}

// the posts written on the admin page plus the PDF ones; a failure to reach the first never hides the second
async function getPosts() {
  let written = [];
  let failed = false;
  if (PROJECT) {
    try {
      written = await loadPosts();
    } catch (err) {
      console.warn('blog list failed:', err);
      failed = true;
    }
  }
  return { list: [...written, ...pdfPosts].sort((a, b) => b.at.localeCompare(a.at)), failed };
}

async function showList() {
  document.title = 'Blog | HackRow';
  show('list');
  let list = cached;
  if (!list) {
    status.hidden = false;
    status.textContent = 'Loading posts…';
    const got = await getPosts();
    list = got.list;
    if (!got.failed) cached = list; // a failed try is made again next time
  }
  grid.innerHTML = list.map(card).join('');
  status.hidden = list.length > 0;
  status.textContent = list.length ? '' : 'The posts could not be loaded. Please try again in a moment.';
}

// a link inside the PDF that points at a page becomes a link to the post that page belongs to
function pageToLink(page) {
  const post = pdfPosts.find((p) => page >= p.pages[0] && page <= p.pages[1]);
  return post ? { href: `#post/${post.slug}`, title: post.title } : null;
}

async function showPdfPost(p) {
  document.title = `${p.title} | HackRow`;
  postEl.innerHTML = `<a class="blog-back" href="#">All posts</a>
    <h1 class="sr-only">${esc(p.title)}</h1>
    <div class="pdf-doc"><p class="blog-status" role="status">Loading the post…</p></div>`;
  const host = postEl.querySelector('.pdf-doc');
  const view = { stopped: false, handle: null };
  pdfView = view;
  try {
    view.handle = await renderPdfPages(host, { url: PDF_URL, from: p.pages[0], to: p.pages[1], pageToLink, isStopped: () => view.stopped });
    if (view.stopped) view.handle.destroy();
  } catch (err) {
    if (view.stopped) return;
    console.warn('blog PDF post failed:', err);
    host.innerHTML = '<p class="blog-status" role="alert">The post could not be loaded. Please try again in a moment.</p>';
  }
}

async function showPost(slug) {
  show('post');
  const fromPdf = pdfPosts.find((p) => p.slug === slug);
  if (fromPdf) return showPdfPost(fromPdf);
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
