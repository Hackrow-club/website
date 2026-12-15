// Shared behaviour for every page: smooth scroll, colour switch, contents drawer, reveals.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import '../styles/hackrow-tokens.css';
import '../styles/base.css';
import '../styles/footer.css';
import '../styles/page-polish.css';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;

// Links to the home page's own sections look like "{base}#about"; the base is "/" or "/repo/".
const HOME = import.meta.env.BASE_URL;
const onHome = () => location.pathname === HOME || location.pathname === `${HOME}index.html`;
const isOnPageLink = (href) => href.startsWith('#') || (href.startsWith(`${HOME}#`) && onHome());

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- One Lenis instance, synced to ScrollTrigger ---------- */

export let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 }); // a touch slower and softer, so the 3D parts glide
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToEl(el, offset = 0) {
  if (lenis) lenis.scrollTo(el, { offset: -offset });
  else el.scrollIntoView({ behavior: 'auto' });
}

/* ---------- Invert colours ---------- */

const inverts = [...document.querySelectorAll('[data-invert]')];
const themeColor = document.querySelector('meta[name="theme-color"]');

function setDark(dark) {
  if (dark) root.dataset.mode = 'dark';
  else delete root.dataset.mode;
  inverts.forEach((b) => b.setAttribute('aria-pressed', String(dark)));
  // phones colour their address bar and status bar from this tag
  themeColor?.setAttribute('content', dark ? '#163329' : '#FBFBF7');
  try {
    localStorage.setItem('hr-mode', dark ? 'dark' : 'light');
  } catch {
    /* private mode: the choice just isn't remembered */
  }
}

inverts.forEach((button) => {
  button.setAttribute('aria-pressed', String(root.dataset.mode === 'dark'));
  button.addEventListener('click', () => setDark(root.dataset.mode !== 'dark'));
});

/* ---------- Contents drawer ---------- */

const drawer = document.getElementById('drawer');
const panel = drawer?.querySelector('.drawer-panel');
const openers = [...document.querySelectorAll('[data-drawer-open]')];
let returnFocus = null;

function buildSectionList() {
  const list = drawer?.querySelector('[data-sections]');
  if (!list) return [];
  const found = [...document.querySelectorAll('[data-section]')].filter((s) => !s.hidden);
  list.innerHTML = found
    .map((s) => `<li><a href="#${s.id}" data-target="${s.id}">${s.dataset.title}</a></li>`)
    .join('');
  drawer.querySelector('.drawer-sections').hidden = found.length === 0;
  return found;
}

let sections = drawer ? buildSectionList() : [];

function setCurrent(id) {
  drawer?.querySelectorAll('[data-target]').forEach((a) => {
    if (a.dataset.target === id) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}

const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
  { rootMargin: '-45% 0px -50% 0px' }
);

function watchSections() {
  io.disconnect();
  sections.forEach((s) => io.observe(s));
  if (sections.length) setCurrent(sections[0].id);
}
watchSections();

// a page can show or hide a section after load (the register page does) and tell the drawer
document.addEventListener('hr:sections-changed', () => {
  sections = buildSectionList();
  watchSections();
});

function openDrawer() {
  if (!drawer) return;
  returnFocus = document.activeElement;
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  openers.forEach((b) => b.setAttribute('aria-expanded', 'true'));
  root.classList.add('is-locked');
  lenis?.stop();
  panel.focus();
}

function closeDrawer() {
  if (!drawer?.classList.contains('is-open')) return;
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  openers.forEach((b) => b.setAttribute('aria-expanded', 'false'));
  root.classList.remove('is-locked');
  lenis?.start();
  returnFocus?.focus?.();
}

openers.forEach((b) => b.addEventListener('click', openDrawer));
drawer?.querySelectorAll('[data-drawer-close]').forEach((b) => b.addEventListener('click', closeDrawer));

drawer?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return closeDrawer();
  if (e.key !== 'Tab') return;
  const items = [...panel.querySelectorAll('a, button')].filter((el) => el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

drawer?.addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (!link) return;
  const href = link.getAttribute('href');
  if (!isOnPageLink(href)) return;
  const target = document.getElementById(href.slice(href.indexOf('#') + 1));
  if (!target) return;
  e.preventDefault();
  closeDrawer();
  requestAnimationFrame(() => scrollToEl(target));
});

/* In-page links outside the drawer (header "About" on the home page, and so on). */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link || link.closest('#drawer') || link.classList.contains('skip')) return;
  const href = link.getAttribute('href');
  if (!isOnPageLink(href) || href === '#') return;
  const target = document.getElementById(href.slice(href.indexOf('#') + 1));
  if (!target) return;
  e.preventDefault();
  scrollToEl(target);
  history.replaceState(null, '', href);
});

/* ---------- Reveal once: titles and key panels only ---------- */

if (!reduced) {
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 80%', once: true },
    });
  });
}

/* ---------- Rows of H marks: a light runs along once and stops on the middle mark ---------- */

const LIT_MARK =
  '<svg viewBox="0 0 118 100" aria-hidden="true">' +
  '<polygon points="0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22" fill="#13805A"/>' +
  '<polygon points="118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22" fill="#13805A"/>' +
  '<rect x="46" y="39" width="26" height="22" fill="#F2B33D"/></svg>';

function buildRow(row) {
  const STEP = 38; // 22 px mark + 16 px gap
  let count = Math.max(3, Math.floor((row.clientWidth + 16) / STEP));
  if (count % 2 === 0) count -= 1; // an odd number, so one mark is the middle
  row.innerHTML = '<span></span>'.repeat(count);
  const marks = [...row.children];
  const mid = (count - 1) / 2;
  const lit = marks.slice(Math.max(0, mid - 7), mid + 1).map((m) => {
    m.innerHTML = LIT_MARK;
    return m.firstChild;
  });
  // the mask on the span would hide the coloured drawing, so the drawing sits beside it in the row
  lit.forEach((svg, i) => {
    const m = svg.parentNode;
    row.appendChild(svg);
    svg.style.left = `${m.offsetLeft}px`;
  });
  const last = lit[lit.length - 1];
  if (reduced) return last.classList.add('is-lit');
  const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 85%', once: true } });
  lit.slice(0, -1).forEach((svg, i) => {
    tl.to(svg, { opacity: 1, duration: 0.08 }, i * 0.07).to(svg, { opacity: 0, duration: 0.35 }, i * 0.07 + 0.12);
  });
  tl.to(last, { opacity: 1, duration: 0.15 }, (lit.length - 1) * 0.07);
}

const hRows = [...document.querySelectorAll('[data-hrow]')];
if (hRows.length) {
  let rowsWidth = 0;
  const buildRows = () => {
    if (innerWidth === rowsWidth) return;
    rowsWidth = innerWidth;
    hRows.filter((r) => r.clientWidth).forEach(buildRow);
  };
  buildRows();
  addEventListener('resize', buildRows);
}

/* ---------- Small things ---------- */

document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

/* The side rail floats over every section. Over a dark or green one its ink icon would vanish,
   so it turns light there. Sections opt in with .on-dark or data-rail-light. */
const railBtn = document.querySelector('.rail');
const railDark = [...document.querySelectorAll('.on-dark, [data-rail-light]')];
if (railBtn && railDark.length) {
  const checkRail = () => {
    const y = railBtn.getBoundingClientRect().top + 24;
    railBtn.classList.toggle('rail--light', railDark.some((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.top <= y && r.bottom >= y; }));
  };
  addEventListener('scroll', checkRail, { passive: true });
  addEventListener('resize', checkRail);
  checkRail();
}

/* "Back to top" in the footer works on every page, not just where there is a #hero */
document.querySelectorAll('.to-top').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    if (lenis) lenis.scrollTo(0);
    else scrollTo(0, 0);
  })
);

const footerMark = document.querySelector('.footer-mark img');
if (footerMark && !reduced) {
  gsap.fromTo(
    footerMark,
    { yPercent: 10 },
    {
      yPercent: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
    }
  );
}

document.fonts?.ready.then(() => ScrollTrigger.refresh());
