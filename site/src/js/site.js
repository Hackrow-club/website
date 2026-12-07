// Shared behaviour for every page: smooth scroll, colour switch, contents drawer, reveals.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import '../styles/hackrow-tokens.css';
import '../styles/base.css';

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
  lenis = new Lenis({ lerp: 0.1 });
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

function setDark(dark) {
  if (dark) root.dataset.mode = 'dark';
  else delete root.dataset.mode;
  inverts.forEach((b) => b.setAttribute('aria-pressed', String(dark)));
  try {
    localStorage.setItem('hr-mode', dark ? 'dark' : 'light');
  } catch {
    /* private mode: the choice just isn't remembered */
  }
}

inverts.forEach((b) => {
  b.setAttribute('aria-pressed', String(root.dataset.mode === 'dark'));
  b.addEventListener('click', () => setDark(root.dataset.mode !== 'dark'));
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

/* ---------- Small things ---------- */

document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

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
