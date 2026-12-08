// About, Hackathon, Join, Code of conduct, Contact and Privacy: one entry for the six text pages.
import './site.js';
import { bindForm } from './forms.js';
import '../styles/pages.css';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Rows of H marks: pale marks, one lit (the kit's "row") ---------- */

document.querySelectorAll('[data-hrow]').forEach((row) => {
  const count = Number(row.dataset.hrow) || 24;
  const lit = Number(row.dataset.lit ?? 3);
  let html = '';
  for (let i = 0; i < count; i++) {
    html +=
      i === lit
        ? `<img src="${import.meta.env.BASE_URL}brand/hackrow-icon-mark.svg" alt="" width="48" height="48">`
        : '<i></i>';
  }
  row.innerHTML = html;
});

/* ---------- Get notified (hackathon page): same backend path as the register page ---------- */

const notify = document.getElementById('notify-form');
if (notify) {
  bindForm(notify, {
    path: 'notify',
    subject: 'Tell me about the first HackRow hackathon',
    success: 'Thank you. We will email you when the date and city are set.',
  });
}

/* ---------- FAQ: cards that open in place, one at a time ---------- */

const faq = document.querySelector('[data-faq]');
if (faq) {
  const cards = [...faq.querySelectorAll('.faq-card')];
  const setOpen = (card, open) => {
    card.classList.toggle('is-open', open);
    card.querySelector('button').setAttribute('aria-expanded', String(open));
  };
  cards.forEach((card, i) => {
    setOpen(card, i === 0);
    card.querySelector('button').addEventListener('click', () => {
      const open = !card.classList.contains('is-open');
      cards.forEach((c) => setOpen(c, c === card && open));
    });
  });
  faq.classList.add('is-ready');
  if (reduced) faq.classList.add('no-motion');
}
