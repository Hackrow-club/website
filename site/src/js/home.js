// Home page: hero intro, then the scroll story. One fixed canvas holds the 3D H;
// each section writes to the same `h` state and the canvas just draws it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './site.js';
import { initHero } from './hero.js';
import '../styles/event-card.css';
import '../styles/home.css';

const root = document.documentElement;
const canvas = document.getElementById('gl');

// op opacity, sc scale, rx/ry rotation, px/py offset (screens). See h3d.js.
const h = { op: 0, sc: 1.1, rx: 0.1, ry: -0.5, px: 0, py: 0 };

initHero({ reduced });

/* ---------- 3D: load after first paint, fall back to a still ---------- */

function wantsStill() {
  const weakPhone = matchMedia('(max-width: 700px)').matches && (navigator.hardwareConcurrency || 8) <= 4;
  return reduced || weakPhone;
}

async function start3D() {
  if (wantsStill()) return root.classList.add('no-3d');
  try {
    const { createH, webglAvailable } = await import('./h3d.js');
    if (!webglAvailable()) return root.classList.add('no-3d');
    createH(canvas, h);
  } catch (err) {
    console.warn('3D H not started:', err);
    root.classList.add('no-3d');
  }
}
if (reduced) root.classList.add('no-3d');
else requestAnimationFrame(() => setTimeout(start3D, 0));

/* ---------- Scroll story (skipped entirely for reduced motion) ---------- */

if (!reduced) {
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 701px)', narrow: '(max-width: 700px)' }, (ctx) => {
    const narrow = ctx.conditions.narrow;

    // 6.1 The logo and buttons fade up and out; the H takes the centre.
    gsap
      .timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero .stage, .hero .cue', { opacity: 0, y: -48, ease: 'none' }, 0)
      .fromTo(h, { op: 0, sc: 1.1, rx: 0.1, ry: -0.5 }, { op: 1, sc: 1.1, rx: 0.12, ry: -0.2, ease: 'none', immediateRender: false }, 0);

    // 6.2 Statements, one at a time, on ink. The H sits small behind them.
    // The current line is in the middle. When the next one arrives, the line before it
    // moves up and dims to 20%; the one before that goes. Nothing sits on top of anything.
    const lines = gsap.utils.toArray('.st-line');
    const steps = gsap.utils.toArray('.st-steps li');
    const gap = narrow ? 32 : 48;
    const setStep = (index) => steps.forEach((el, i) => el.classList.toggle('is-on', i === index));

    const statements = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.statements-stage',
        start: 'top top',
        // The next section is pulled up by one screen in home.css, so it is in place the
        // moment this pin ends: no empty screen of paper between the two.
        end: narrow ? '+=160%' : '+=230%',
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: ({ progress: p }) => setStep(p < 0.32 ? 0 : p < 0.62 ? 1 : 2),
      },
    });
    statements.to(h, { op: 0.32, sc: 0.6, rx: 0.1, ry: -0.2, duration: 0.06, immediateRender: false }, 0);
    // the H behind the lines turns a full circle and rocks while the three lines go by
    statements
      .fromTo(h, { ry: -0.2 }, { ry: -0.2 + Math.PI * 2, duration: 0.88, immediateRender: false }, 0.02)
      .to(h, { rx: 0.34, duration: 0.2, ease: 'sine.inOut' }, 0.06)
      .to(h, { rx: -0.3, duration: 0.3, ease: 'sine.inOut' }, 0.26)
      .to(h, { rx: 0.28, duration: 0.3, ease: 'sine.inOut' }, 0.56)
      .to(h, { rx: 0.1, duration: 0.12, ease: 'sine.inOut' }, 0.86);
    lines.forEach((line, i) => {
      const t = i * 0.3;
      const next = lines[i + 1];
      statements.fromTo(line, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, t + 0.02);
      if (!next) return;
      // step up by half of this line and half of the next, plus the gap
      const up = () => -(line.offsetHeight / 2 + next.offsetHeight / 2 + gap);
      statements.to(line, { opacity: 0.2, y: up, duration: 0.07, ease: 'power2.inOut' }, t + 0.3);
      if (lines[i + 2]) statements.to(line, { opacity: 0, y: () => up() - 32, duration: 0.06 }, t + 0.6);
    });
    // after the last one: both lines go, and the ink fades to paper in place
    statements
      .to(lines.slice(-2), { opacity: 0, duration: 0.05 }, 0.9)
      .to('.st-steps', { opacity: 0, duration: 0.05 }, 0.9)
      .to('.statements-bg', { opacity: 0, duration: 0.1 }, 0.9);

    // 6.3 What HackRow is. The H turns twice, about 240 degrees per step, and tilts a little. Two cards
    // show at a time, one on each side (top left and bottom right, then top right and bottom left, then
    // the first again). On a phone the H sits small at the top and each pair swings in round it from
    // below, so the cards never cover it.
    const pairs = gsap.utils.toArray('.pair');
    const swing = narrow ? 14 : 0;
    gsap.set(pairs, { transformOrigin: narrow ? '50% -200px' : '50% 50%' });
    const showPair = (index) =>
      pairs.forEach((el, i) => {
        const dir = i % 2 === 0 ? -1 : 1; // pairs 0 and 2 start with the top card on the left; pair 1 on the right
        if (i === index) {
          gsap.fromTo(
            el,
            { autoAlpha: 0, rotation: dir * swing },
            { autoAlpha: 1, rotation: 0, duration: 0.45, ease: 'power2.out', overwrite: true }
          );
          // wide screens: the top card slides in from its side, the bottom card from the other side
          if (!narrow) {
            gsap.fromTo(
              el.querySelectorAll('.beat'),
              { x: (n) => (n === 0 ? dir : -dir) * 48 },
              { x: 0, duration: 0.55, ease: 'power2.out', overwrite: true }
            );
          }
        } else {
          gsap.to(el, { autoAlpha: 0, rotation: -dir * swing * 0.5, duration: 0.3, ease: 'power2.in', overwrite: true });
        }
      });
    let current = -2;
    const what = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.what-stage',
        start: 'top top',
        end: narrow ? '+=250%' : '+=330%',
        pin: true,
        scrub: 1,
        onUpdate: ({ progress: p }) => {
          const index = p < 0.015 ? -1 : p < 0.28 ? 0 : p < 0.52 ? 1 : p < 0.76 ? 2 : -1;
          if (index !== current) {
            current = index;
            showPair(index);
          }
        },
      },
    });
    const big = narrow ? 0.85 : 1.5; // a phone's H is much smaller, so it stays clear of the cards
    what
      .to(h, { op: 1, sc: big, py: narrow ? -0.04 : 0, duration: 0.08, immediateRender: false }, 0)
      .fromTo(h, { ry: -0.2 + Math.PI * 2 }, { ry: -0.2 + Math.PI * 4, duration: 0.7, immediateRender: false }, 0.04) // two turns over three steps
      .to(h, { rx: 0.3, duration: 0.1, ease: 'power1.inOut' }, 0.04)
      .to(h, { rx: -0.3, duration: 0.24, ease: 'power1.inOut' }, 0.14)
      .to(h, { rx: 0.3, duration: 0.24, ease: 'power1.inOut' }, 0.38)
      .to(h, { rx: 0, duration: 0.12, ease: 'power1.inOut' }, 0.62)
      // last beat: a giant word, the H passes in front of it, then shrinks toward the event card
      .to('.giant-word', { opacity: 1, duration: 0.04 }, 0.74)
      .to(h, { px: narrow ? -0.18 : -0.22, duration: 0.04 }, 0.74)
      .to(h, { px: narrow ? 0.18 : 0.22, duration: 0.1 }, 0.78)
      .to(h, { px: 0, py: 0.55, sc: 0.15, op: 0, duration: 0.12, ease: 'power2.in' }, 0.88);
    // The giant word stays and scrolls away with its section, so the screen is never empty
    // between this section and the event card.

    // On a wide screen the full card then holds for a quarter screen of scroll (styleframe 3).
    // On a phone the card can be taller than the screen, so it just scrolls.
    if (!narrow) ScrollTrigger.create({ trigger: '.event-stage', start: 'top top', end: '+=25%', pin: true });

    // 6.4 The event card grows as it comes in, and is full size when it reaches the top.
    gsap.fromTo(
      '.event-card-wrap',
      { scale: 0.62 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.event-stage', start: 'top bottom', end: 'top top', scrub: 1 },
      }
    );
  });
}

// The team section's tiles and bio card (the same code as the Team page). Loaded last, so its scroll
// triggers sit after the pinned sections above and measure their positions correctly.
if (document.querySelector('.rows .row')) import('./team.js');
