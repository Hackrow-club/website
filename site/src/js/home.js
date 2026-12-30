// Home page: hero intro, then the scroll story. One fixed canvas holds the 3D H;
// each section writes to the same `s` state and the canvas just draws it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './site.js';
import { initHero } from './hero.js';
import '../styles/event-card.css';
import '../styles/team.css'; // the "Join the team" panel
import '../styles/home.css';
import '../styles/home-additions.css'; // the redesigned boxes, team, questions and closing band

const root = document.documentElement;
const canvas = document.getElementById('gl');

// op opacity, sc scale, rx/ry rotation, px/py offset (screens). See chip.js.
const s = { op: 0, sc: 1.1, rx: 0.1, ry: -0.5, px: 0, py: 0 };

// The hero intro never uses the 3D H (it only fades in as you scroll out of the hero),
// so phones wait for the intro to end before the 3D code is even downloaded.
const heroDone = new Promise(resolve => initHero({ reduced, onDone: resolve }));

/* ---------- 3D: load after first paint, fall back to a still ---------- */

const wantsStill = () => reduced || (matchMedia('(max-width: 700px)').matches && (navigator.hardwareConcurrency || 8) <= 4);

let started3D = false;
async function start3D() {
  if (started3D) return;
  started3D = true;
  if (wantsStill()) return root.classList.add('no-3d');
  try {
    const { createChip } = await import('./chip.js');
    createChip(canvas, s);
  } catch (err) {
    console.warn('chip not started:', err);
    root.classList.add('no-3d');
  }
}
const isPhone = matchMedia('(max-width: 700px)').matches;
const whenLoaded = () => document.readyState === 'complete' ? Promise.resolve() : new Promise(res => addEventListener('load', res, { once: true }));
const whenIdle = ms => new Promise(res => ('requestIdleCallback' in window ? requestIdleCallback(res, { timeout: ms }) : setTimeout(res, ms)));

if (reduced) root.classList.add('no-3d');
else if (!isPhone) requestAnimationFrame(() => setTimeout(start3D, 0));
else if (wantsStill()) root.classList.add('no-3d'); // weak phones: flat H, and no 3D code is downloaded at all
else {
  // Phones: everything else first (page load, hero intro, an idle moment), then the 3D H.
  Promise.all([whenLoaded(), heroDone]).then(() => whenIdle(3000)).then(start3D);
  // Safety net: if the visitor scrolls well into the hero before that, start now so the H is ready when it fades in.
  const early = () => { if (scrollY > innerHeight * 0.5) { removeEventListener('scroll', early); start3D(); } };
  addEventListener('scroll', early, { passive: true });
}

/* ---------- Scroll story (skipped entirely for reduced motion) ---------- */

// CHANGED 11: "Build" moves out of the pinned section onto a fixed layer under the 3D H,
// so the boxes can sit above the H while the H still passes in front of "Build".
if (!reduced) { const gw = document.querySelector('.giant-word'); if (gw) { gw.classList.add('is-fixed'); canvas.after(gw); } }
const undo = [];   // CHANGED 18: things this block adds to the page, removed again when the screen size crosses a breakpoint
if (!reduced) gsap.matchMedia().add({ wide: '(min-width: 701px)', narrow: '(max-width: 700px)', orbit: '(min-width: 901px)' }, ctx => {
  const narrow = ctx.conditions.narrow, orbit = ctx.conditions.orbit;

  // 6.1 leaving the hero: logo and buttons lift away, the H comes in
  gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero .stage, .hero .cue', { opacity: 0, y: -48, ease: 'none' }, 0)
    .fromTo(s, { op: 0, sc: 1.1, rx: 0.1, ry: -0.5 }, { op: 1, sc: 1.1, rx: 0.12, ry: -0.2, ease: 'none', immediateRender: false }, 0);

  // The pinned sections share `s`. After a fast flick a section's smoothing could still be catching up and
  // overwrite the next one (a washed-out chip), so each one jumps to its end the moment it is left.
  const finish = self => self.getTween()?.progress(1);

  // 6.2 statements: one at a time, the H turning behind them and bumping on each line
  const lines = gsap.utils.toArray('.st-line'), steps = gsap.utils.toArray('.st-steps li'), gap = narrow ? 32 : 48;
  const setStep = i => steps.forEach((el, k) => el.classList.toggle('is-on', k === i));
  const st = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.statements-stage', onLeave: finish, onLeaveBack: finish, start: 'top top', end: narrow ? '+=110%' : '+=230%', pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: ({ progress: p }) => setStep(p < 0.32 ? 0 : p < 0.62 ? 1 : 2) } });
  // CHANGED 11: the H stays faint behind the statements so the lines read cleanly; on phones it sits lower
  const stOp = 0.18, stBump = 0.3, stPy = narrow ? 0.2 : 0;
  st.to(s, { op: stOp, sc: 0.6, rx: 0.1, ry: -0.2, py: stPy, duration: 0.06, immediateRender: false }, 0);
  st.fromTo(s, { ry: -0.2 }, { ry: -0.2 + Math.PI * 2, duration: 0.88, immediateRender: false }, 0.02)
    .to(s, { rx: 0.34, duration: 0.2, ease: 'sine.inOut' }, 0.06).to(s, { rx: -0.3, duration: 0.3, ease: 'sine.inOut' }, 0.26)
    .to(s, { rx: 0.28, duration: 0.3, ease: 'sine.inOut' }, 0.56).to(s, { rx: 0.1, duration: 0.12, ease: 'sine.inOut' }, 0.86);
  lines.forEach((line, i) => {
    const t = i * 0.3, next = lines[i + 1];
    st.fromTo(line, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power3.out' }, t + 0.02);
    st.fromTo(line, { scale: 1.14 }, { scale: 1, duration: 0.08, ease: 'back.out(3)', immediateRender: false }, t + 0.02);
    const b = t + 0.08;
    st.to(s, { sc: 0.82, op: stBump, py: stPy + 0.025, duration: 0.02, ease: 'power3.out' }, b).to(s, { sc: 0.6, op: stOp, py: stPy, duration: 0.07, ease: 'elastic.out(1, 0.35)' }, b + 0.02)
      .to(s, { px: i % 2 ? -0.012 : 0.012, duration: 0.015, ease: 'power2.out' }, b).to(s, { px: 0, duration: 0.06, ease: 'elastic.out(1, 0.3)' }, b + 0.015);
    if (!next) return;
    const up = () => -(line.offsetHeight / 2 + next.offsetHeight / 2 + gap);
    st.to(line, { opacity: 0.2, y: up, duration: 0.07, ease: 'power2.inOut' }, t + 0.3);
    if (lines[i + 2]) st.to(line, { opacity: 0, y: () => up() - 32, duration: 0.06 }, t + 0.6);
  });
  st.to(lines.slice(-2), { opacity: 0, duration: 0.05 }, narrow ? 0.86 : 0.9).to('.st-steps', { opacity: 0, duration: 0.05 }, 0.9).to('.statements-bg', { opacity: 0, duration: 0.1 }, 0.9);

  // 6.3 what HackRow is: pairs of panels swap sides while the H turns; then "Build"
  const pairs = gsap.utils.toArray('.pair'), tilt = narrow ? 14 : 0;
  gsap.set(pairs, { transformOrigin: narrow ? '50% -200px' : '50% 50%' });
  const showPair = idx => pairs.forEach((p, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    if (i === idx) {
      gsap.fromTo(p, { autoAlpha: 0, rotation: side * tilt }, { autoAlpha: 1, rotation: 0, duration: 0.45, ease: 'power2.out', overwrite: true });
      if (!narrow) gsap.fromTo(p.querySelectorAll('.beat'), { x: k => (k === 0 ? side : -side) * 48 }, { x: 0, duration: 0.55, ease: 'power2.out', overwrite: true });
      // CHANGED 9: each box's steps, heading, text and link arrive one after another
      gsap.fromTo(p.querySelectorAll('.panel-in > *'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, delay: 0.12, ease: 'power2.out', overwrite: true });
    } else gsap.to(p, { autoAlpha: 0, rotation: -side * tilt * 0.5, duration: 0.3, ease: 'power2.in', overwrite: true });
  });
  let current = -2;
  const what = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.what-stage', onLeave: finish, onLeaveBack: finish, start: 'top top', end: narrow ? '+=190%' : '+=330%', pin: true, scrub: 1, invalidateOnRefresh: true,
    onUpdate: ({ progress: p }) => { const idx = p < 0.015 ? -1 : p < 0.28 ? 0 : p < 0.52 ? 1 : p < 0.76 ? 2 : -1; if (idx !== current) { current = idx; showPair(idx); } } } });
  // CHANGED 11: a little smaller on wide screens so the turning H passes between the boxes, not over them
  // (phones: a little under 1, so the H sits fully below the header with room above "Build")
  const big = () => narrow ? 0.95 : Math.min(1.22, 1.22 * (innerWidth / innerHeight) / 1.6);   // squarer screens get a smaller H
  what.to(s, { op: 1, sc: big, py: narrow ? -0.04 : 0, duration: 0.08, immediateRender: false }, narrow ? 0.07 : 0.02)
    .fromTo(s, { ry: -0.2 + Math.PI * 2 }, { ry: -0.2 + Math.PI * 4, duration: 0.7, immediateRender: false }, 0.04)
    .to(s, { rx: 0.3, duration: 0.1, ease: 'power1.inOut' }, 0.04).to(s, { rx: -0.3, duration: 0.24, ease: 'power1.inOut' }, 0.14)
    .to(s, { rx: 0.3, duration: 0.24, ease: 'power1.inOut' }, 0.38).to(s, { rx: 0, duration: 0.12, ease: 'power1.inOut' }, 0.62)
    .to('.giant-word', { opacity: 1, duration: 0.04 }, 0.74).to('.giant-word', { opacity: 0, duration: 0.05 }, 0.95).to(s, { px: narrow ? -0.18 : -0.22, duration: 0.04 }, 0.74).to(s, { px: () => narrow ? 0.18 : innerWidth < 1100 ? 0 : 0.22, py: () => (!narrow && innerWidth < 1100) ? -0.24 : (narrow ? -0.04 : 0), sc: () => (!narrow && innerWidth < 1100) ? big() * 0.6 : big(), duration: 0.1 }, 0.78);   // CHANGED 17: on tablets the H shrinks and rises above the word so it never covers "Build"
  // CHANGED 11 (live bug): on phones without the 3D H, the flat H stand-in showed over the last statement. It now waits for its section.
  what.fromTo('.still', { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.02).to('.still', { opacity: 0, duration: 0.05 }, 0.74);
  what.fromTo('.what-kicker', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.04 }, 0.02).to('.what-kicker', { opacity: 0, duration: 0.04 }, 0.72);
  const ringScale = 0.8;
  if (orbit) what.to(s, { px: 0, py: 0, sc: ringScale, rx: 0.06, duration: 0.12, ease: 'power2.inOut' }, 0.88);
  else what.to(s, { px: 0, py: 0.55, sc: 0.15, op: 0, duration: 0.12, ease: 'power2.in' }, 0.88);

  // 6.3b the team: cards fly in from the left and settle in a ring round the H, ranked by order
  const cards = gsap.utils.toArray('.hcard');
  if (orbit && cards.length) {
    const stage = document.querySelector('.team-stage'), RAD = Math.PI / 180;
    // CHANGED 12: the ring is a true circle, centred in the space to the right of the heading,
    // sized so the top card clears the header and the bottom card clears the screen edge.
    const HEAD = 56;
    const geo = () => {
      const W = stage.clientWidth, H = stage.clientHeight, head = document.querySelector('.team-head');
      const hr = head.getBoundingClientRect(), left = hr.right + 32, right = W - 48 - 24;
      const cardH = cards[0].offsetHeight || 120, cardW = cards[0].offsetWidth || 110;
      const cx = (left + right) / 2, cy = HEAD + (H - HEAD) / 2;
      const R = Math.max(160, Math.min((right - left) / 2 - cardW / 2, (H - HEAD) / 2 - cardH / 2 - 12));
      return { W, H, cx, cy, dx: cx - W / 2, dy: cy - H / 2, R };
    };
    const angle = new Map();
    const setAngles = () => { const n = cards.length; cards.forEach((c, i) => angle.set(c, -90 + Math.ceil(i / 2) * (360 / n) * (i % 2 ? 1 : -1))); };
    setAngles();
    /* CHANGED 10: the team is a mix of Parth's spiral and the ring.
       1) Cards fly in from the left, one by one, onto a spiral round the 3D H, ranked from the top.
       2) The spiral turns as you scroll; cards behind the H dim and show their dark back.
          A dotted path traces the spiral, and the whole spiral leans a little towards the cursor.
       3) The spiral unwinds: each card flies to its place in the ring and turns to face you.
       The H spins the other way while the spiral turns, and faces front again when the ring settles. */
    const hier = document.querySelector('.hier'), N = cards.length;
    const clamp = v => Math.max(0, Math.min(1, v));
    const ease = v => v * v * (3 - 2 * v);                       // smoothstep
    const outQ = v => 1 - Math.pow(1 - v, 3);                    // ease out
    const STEP = 47;                                             // degrees between cards on the spiral
    // Layout is measured once per refresh, not per card per frame: reading sizes between style writes
    // forced a style recalculation every time (about 100 per frame). Positions are then written straight
    // to the elements as transforms, and nothing is touched when it has not changed.
    let g = geo(), Rv = 0, Gv = 0;
    const measureRing = () => { g = geo(); Rv = Math.min(g.R * 1.05, stage.clientHeight * 0.5, 400); Gv = Math.min(stage.clientHeight * 0.042, 40); };
    measureRing();
    const R = () => Rv, G = () => Gv;                            // G: height between cards on the spiral
    const LIFT = -24;                                            // spiral sits a little above centre
    // the dotted path
    const DOTS = 56, dots = [];
    for (let k = 0; k < DOTS; k++) { const d = document.createElement('i'); d.className = 'hx-dot'; d.setAttribute('aria-hidden', 'true'); d.style.left = '50%'; d.style.top = '50%'; hier.prepend(d); dots.push(d); }
    undo.push(() => dots.forEach(d => d.remove()));
    const spiralAt = (t, spin) => {                              // t: position along the ranks (0..N-1)
      const th = (t * STEP + spin) * RAD, r = Rv;
      return { x: r * Math.sin(th), y: (t - (N - 1) / 2) * Gv + LIFT, z: r * Math.cos(th), ry: t * STEP + spin };
    };
    let tiltTarget = 0, tilt = 0;
    const onPointer = e => { tiltTarget = e.clientY / innerHeight - 0.5; };
    addEventListener('pointermove', onPointer, { passive: true });
    undo.push(() => removeEventListener('pointermove', onPointer));
    const state = { p: 0 };
    const backed = new Array(N).fill(false), shown = new Array(N).fill(false);
    let dotsHidden = true, settled = false;
    const render = () => {
      const p = state.p, W = g.W, RX = g.R;
      if (p > 0 && p < 0.995) { s.op = 1; s.px = g.dx / W; s.py = g.dy / g.H; }   // the H at full strength, at the ring's centre
      // from here every card is in its ring place and nothing depends on scroll or the mouse: write it once
      const done = p >= 0.82;
      if (done && settled) return;
      settled = done;
      const spin = p * 560;                                      // the spiral turns as you scroll
      const U = ease(clamp((p - 0.5) / 0.3));                    // how far the spiral has unwound
      tilt += (tiltTarget - tilt) * 0.12;
      hier.style.transform = `rotateX(${(-10 - tilt * 14) * (1 - U)}deg)`;
      for (let i = 0; i < N; i++) {
        const c = cards[i];
        const q = outQ(clamp((p - 0.03 - i * 0.022) / 0.15));    // fly-in
        if (q === 0) { if (shown[i]) { c.style.opacity = '0'; shown[i] = false; } continue; }
        shown[i] = true;
        const u = ease(clamp((p - 0.5 - i * 0.008) / 0.2));      // unwind, a card at a time; the ring is whole by 0.8 and holds
        const h = spiralAt(i, spin);
        // fly in from the left edge onto the spiral
        let x = -(W / 2 + 240) + (h.x + g.dx + W / 2 + 240) * q, y = h.y + g.dy, z = h.z * q, rY = 90 + (h.ry - 90) * q;
        // unwind into the ring
        const a = angle.get(c) * RAD, fx = g.dx + RX * Math.cos(a), fy = g.dy + RX * Math.sin(a), fr = -Math.cos(a) * 10;
        const from = ((rY % 360) + 540) % 360 - 180;             // the spiral angle, between -180 and 180
        x += (fx - x) * u; y += (fy - y) * u; z += (0 - z) * u; rY = from + (fr - from) * u;
        const back = Math.cos(rY * RAD) < 0;                     // facing away: show the dark back
        const depth = (1 - u) * (h.z / Rv);                      // -1 behind the H, 1 in front
        c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${rY.toFixed(2)}deg) translate(-50%,-50%)`;
        c.style.opacity = (0.55 + 0.45 * (depth + 1) / 2 + 0.45 * u).toFixed(3);
        if (back !== backed[i]) { backed[i] = back; c.classList.toggle('is-back', back); }
      }
      // the dotted path only exists while the spiral does
      const dotsOn = clamp(p / 0.12) * (1 - clamp((p - 0.48) / 0.1));
      if (dotsOn > 0) {
        dotsHidden = false;
        for (let k = 0; k < DOTS; k++) { const h = spiralAt(k / (DOTS - 1) * (N - 1), spin), d = dots[k]; d.style.transform = `translate3d(${(h.x + g.dx).toFixed(1)}px,${(h.y + g.dy).toFixed(1)}px,${h.z.toFixed(1)}px)`; d.style.opacity = (dotsOn * (0.25 + 0.5 * (h.z / Rv + 1) / 2)).toFixed(3); }
      } else if (!dotsHidden) { dotsHidden = true; dots.forEach(d => { d.style.opacity = '0'; }); }
    };
    cards.forEach(c => { c.style.left = '50%'; c.style.top = '50%'; c.style.opacity = '0'; });
    undo.push(() => { cards.forEach(c => { c.style.cssText = ''; c.classList.remove('is-back'); }); hier.style.transform = ''; });
    const onRefresh = () => { measureRing(); settled = false; render(); };
    const team = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.team-stage', onLeave: finish, onLeaveBack: finish, start: 'top top', end: '+=380%', pin: true, scrub: 1, invalidateOnRefresh: true, onRefresh } });
    team.fromTo('.team-head', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0);
    team.fromTo(state, { p: 0 }, { p: 1, duration: 1, onUpdate: () => { settled = false; render(); } }, 0);
    // the spiral leans towards the mouse: only while the spiral is still turning
    const tick = () => { if (Math.abs(tiltTarget - tilt) > 0.002 && state.p > 0 && state.p < 0.8) { settled = false; render(); } };
    gsap.ticker.add(tick);
    undo.push(() => gsap.ticker.remove(tick));
    document.fonts?.ready.then(() => { measureRing(); settled = false; render(); });
    // the H spins against the spiral, then comes back to face front as the ring settles
    team.fromTo(s, { ry: -0.2 + Math.PI * 4 }, { ry: -0.2 + Math.PI * 2.6, duration: 0.6, ease: 'sine.inOut', immediateRender: false }, 0.04)
      .to(s, { rx: 0.18, duration: 0.3, ease: 'sine.inOut' }, 0.1).to(s, { rx: 0.06, duration: 0.3, ease: 'sine.inOut' }, 0.45)
      .to(s, { ry: -0.2 + Math.PI * 2, duration: 0.26, ease: 'power2.out' }, 0.52)
      .fromTo(s, { op: 1, sc: ringScale, px: 0, py: 0 }, { op: 0, sc: 0.15, py: 0.55, duration: 0.1, ease: 'power2.in', immediateRender: false }, 1.02);
  } else if (cards.length) {
    /* Phones and tablets: no pinned deck. The cards sit in a plain grid and rise in a few at a time as
       they scroll into view, so nothing flies over the other cards and the text stays full size. */
    gsap.set(cards, { opacity: 0, y: 24 });
    ScrollTrigger.batch(cards, { start: 'top 94%', once: true, onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out', overwrite: true }) });
  }

  /* CHANGED 16: the open seat becomes the way to join. As the "Join the team" panel scrolls in,
     the dashed "Could be you" card stretches into it: a shape moves from the card's place and size
     to the panel's, filling in as it goes, and the panel's words appear once it lands. */
  const openCard = document.querySelector('.hcard.is-open'), joinPanel = document.querySelector('.team-join .join-panel');
  if (openCard && joinPanel && orbit) {   // wide screens only: on smaller screens the card and the panel are far apart
    const ghost = document.createElement('div'); ghost.className = 'morph-ghost'; ghost.setAttribute('aria-hidden', 'true'); document.body.appendChild(ghost); undo.push(() => { ghost.remove(); gsap.set(joinPanel, { clearProps: 'opacity' }); });
    const clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * (3 - 2 * v);
    const lerp = (a, b, t) => a + (b - a) * t;
    const morph = p => {
      const fillIn = clamp((p - 0.78) / 0.22);
      gsap.set(joinPanel, { opacity: fillIn });
      gsap.set(openCard.querySelectorAll('.hc-frame, figcaption'), { opacity: 1 - clamp(p / 0.25) });
      if (p <= 0 || p >= 1) { ghost.style.display = 'none'; return; }
      const a = openCard.getBoundingClientRect(), b = joinPanel.getBoundingClientRect(), e = ease(p);
      const fill = getComputedStyle(joinPanel).backgroundColor.match(/\d+(\.\d+)?/g).slice(0, 3).join(',');
      const c = lerp(12, 28, e);
      Object.assign(ghost.style, { display: 'block', left: lerp(a.left, b.left, e) + 'px', top: lerp(a.top, b.top, e) + 'px', width: lerp(a.width, b.width, e) + 'px', height: lerp(a.height, b.height, e) + 'px',
        background: `rgba(${fill},${0.12 + 0.88 * e})`, borderColor: `rgba(143,221,182,${1 - e})`, opacity: String(1 - clamp((p - 0.88) / 0.12)),
        clipPath: `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)` });
    };
    morph(0);
    ScrollTrigger.create({ trigger: joinPanel, start: 'top bottom', end: narrow ? 'top 60%' : 'top 55%', scrub: 0.4, onUpdate: self => morph(self.progress), onLeave: () => morph(1), onLeaveBack: () => morph(0) });
  }

  // 6.4 the event card grows in and holds
  if (!narrow) ScrollTrigger.create({ trigger: '.event-stage', start: 'top top', end: '+=25%', pin: true });
  gsap.fromTo('.event-card-wrap', { scale: 0.62 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.event-stage', start: 'top bottom', end: 'top top', scrub: 1 } });
  // CHANGED 9: the outlined "Soon" copies fan out as the card grows; facts and sticker arrive in turn
  gsap.fromTo('.event-word', { '--fan': 0 }, { '--fan': 1, ease: 'none', scrollTrigger: { trigger: '.event-stage', start: 'top 60%', end: 'top top', scrub: 1 } });
  gsap.fromTo('.event-info > *, .event-info dt, .event-info dd', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: 'power2.out', scrollTrigger: { trigger: '.event-stage', start: narrow ? 'top 85%' : 'top 45%', once: true } });
  gsap.fromTo('.sticker', { rotation: -120, scale: 0.4, opacity: 0 }, { rotation: -12, scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.event-stage', start: 'top 20%', once: true } });
  return () => undo.splice(0).forEach(f => f());
});

/* CHANGED 11: a thin line under the header shows how far down the page you are */
if (!reduced) gsap.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 } });

/* CHANGED 9: questions open and close smoothly */
document.querySelectorAll('.faq-item').forEach(d => {
  const sum = d.querySelector('summary'), body = d.querySelector('.faq-a');
  sum.addEventListener('click', e => {
    if (reduced) return;
    e.preventDefault();
    if (d.open) gsap.to(body, { height: 0, duration: 0.3, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'height' }); } });
    else { d.open = true; gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.4, ease: 'power2.out', onComplete: () => gsap.set(body, { clearProps: 'height' }) }); gsap.fromTo(body.firstElementChild, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, delay: 0.08 }); }
  });
});
if (!reduced) {
  gsap.fromTo('.faq-item', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: 'power2.out', scrollTrigger: { trigger: '.faq-list', start: 'top 80%', once: true } });
  /* CHANGED 12: closing band: the two halves rise in once, nothing clipped or scrubbed */
  gsap.fromTo('.closing-copy, .closing-side', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.closing', start: 'top 80%', once: true } });
}

/* First time?: another practice problem on each press */
const PROMPTS = [
  document.getElementById('prompt').textContent,
  'Your school loses dozens of water bottles each week. Build a lost-and-found that works without posting anyone’s phone number.',
  'The canteen queue eats up half of lunch break. Show students when to go using only a few taps from people in line.',
  'Two clubs need the same classroom. Build a timetable that spots clashes and suggests a free slot.',
  'Your classroom’s projector is hard to read from the back row. Build a slide checker that flags small text and faint colours.',
];
let promptAt = 0;
document.getElementById('prompt-next').addEventListener('click', () => {
  document.getElementById('prompt').textContent = PROMPTS[++promptAt % PROMPTS.length];
});
