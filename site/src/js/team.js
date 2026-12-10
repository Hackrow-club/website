// Team page: rows slide in, long rows travel sideways with scroll, tiles open into a bio card.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './site.js';
import '../styles/team.css';

// only the team rows: the home page has other elements called .row (the hero buttons)
const rows = gsap.utils.toArray('.rows .row');

if (!reduced) {
  // rows slide in from the right, 80 ms apart
  ScrollTrigger.batch(rows, {
    start: 'top 85%',
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(
        batch.map((r) => r.querySelector('.tiles')),
        { x: 48, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out', stagger: 0.08 }
      ),
  });

  // on desktop, a row with more people than fit travels sideways as you scroll down
  gsap.matchMedia().add('(min-width: 901px)', () => {
    rows.forEach((row) => {
      const view = row.querySelector('.tiles');
      const track = row.querySelector('.tiles-track');
      const overflow = () => Math.max(0, track.scrollWidth - view.clientWidth + 64);
      if (overflow() <= 0) return;
      gsap.to(track, {
        x: () => -overflow(),
        ease: 'none',
        scrollTrigger: { trigger: row, start: 'top 80%', end: 'bottom 20%', scrub: 0.6, invalidateOnRefresh: true },
      });
    });
  });
}

/* ---------- Bio card ---------- */

const dialog = document.getElementById('bio');
let from = null;

document.querySelectorAll('[data-bio]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tpl = btn.closest('.person').querySelector('[data-bio-template]');
    dialog.innerHTML = '';
    dialog.append(tpl.content.cloneNode(true));
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn btn--ink bio-close';
    close.textContent = 'Close';
    close.addEventListener('click', () => dialog.close());
    dialog.append(close);

    from = btn;
    dialog.showModal();

    if (!reduced) {
      // the tile grows into the card
      const t = btn.getBoundingClientRect();
      const d = dialog.getBoundingClientRect();
      gsap.fromTo(
        dialog,
        {
          x: t.left + t.width / 2 - (d.left + d.width / 2),
          y: t.top + t.height / 2 - (d.top + d.height / 2),
          scale: t.width / d.width,
          opacity: 0,
        },
        { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' }
      );
    }
  });
});

// a tap outside the card closes it; Escape is built into <dialog>
dialog?.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
dialog?.addEventListener('close', () => from?.focus());

/* ---------- Phones: mark the rows that have more people than fit, for the swipe hint ---------- */

function markSwipeRows() {
  rows.forEach((row) => {
    const view = row.querySelector('.tiles');
    row.classList.toggle('can-swipe', view.scrollWidth > view.clientWidth + 4);
  });
}
markSwipeRows();
addEventListener('resize', markSwipeRows);

// On the home page this file loads after the pinned sections, so measure everything again now.
ScrollTrigger.refresh();
