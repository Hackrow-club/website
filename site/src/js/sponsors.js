// Sponsors page: the "what you get" circle (N4) and the tier tabs with the stacked H (O11/O12).
import gsap from 'gsap';
import { reduced } from './site.js';
import { bindForm } from './forms.js';
import '../styles/sponsors.css';

bindForm(document.getElementById('sponsor-form'), {
  path: 'sponsor',
  success: 'Thank you. We’ll write back soon.',
});

/* ---------- What you get: the item under the cursor shows large in the circle ---------- */

const perks = [...document.querySelectorAll('.perk')];
const title = document.querySelector('[data-circle-title]');
const detail = document.querySelector('[data-circle-detail]');
const inner = document.querySelector('.perk-circle-inner');

function showPerk(btn) {
  if (btn.classList.contains('is-on')) return;
  perks.forEach((p) => p.classList.toggle('is-on', p === btn));
  const swap = () => {
    title.textContent = btn.dataset.title;
    detail.textContent = btn.dataset.detail;
  };
  if (reduced) return swap();
  gsap.to(inner, {
    opacity: 0,
    y: 8,
    duration: 0.1,
    ease: 'power2.out',
    onComplete: () => {
      swap();
      gsap.to(inner, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' });
    },
  });
}

perks.forEach((p) => {
  p.addEventListener('mouseenter', () => showPerk(p));
  p.addEventListener('focus', () => showPerk(p));
});

/* ---------- Tiers: a flat H, stacked one, two or three layers deep ---------- */

const NS = 'http://www.w3.org/2000/svg';
const stack = document.querySelector('[data-stack]');
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panel = document.getElementById('panel-tiers');

const LEFT = 'M0 0h36l10 10v80l-10 10H0V78h20V22H0z';
const RIGHT = 'M118 0H82L72 10v80l10 10h36V78H98V22h20z';

function drawStack(n) {
  stack.textContent = '';
  for (let k = n - 1; k >= 0; k--) {
    const front = k === 0;
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', `translate(${k * 28} ${72 - k * 24}) scale(1.4)`);
    g.dataset.layer = k;
    g.innerHTML =
      `<path d="${LEFT}" fill="${front ? 'var(--hr-green)' : 'var(--surface)'}" stroke="${front ? 'none' : 'var(--fg)'}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>` +
      `<path d="${RIGHT}" fill="${front ? 'var(--hr-green)' : 'var(--surface)'}" stroke="${front ? 'none' : 'var(--fg)'}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>` +
      `<rect x="46" y="39" width="26" height="22" fill="${front ? 'var(--hr-amber)' : 'var(--surface)'}" stroke="${front ? 'none' : 'var(--fg)'}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
    stack.appendChild(g);
  }
  if (!reduced) {
    gsap.from(stack.querySelectorAll('g'), { opacity: 0, y: 12, duration: 0.3, stagger: 0.06, ease: 'power2.out' });
  }
}

function selectTab(tab, focus = false) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', tab.id);
  drawStack(Number(tab.dataset.tier));
  if (focus) tab.focus();
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (move) {
      e.preventDefault();
      selectTab(tabs[(i + move + tabs.length) % tabs.length], true);
    }
  });
});

drawStack(1);
