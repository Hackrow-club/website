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

// op opacity, sc scale, rx/ry rotation, px/py offset (screens). See h3d.js.
const s = { op: 0, sc: 1.1, rx: 0.1, ry: -0.5, px: 0, py: 0 };

initHero({ reduced });

/* ---------- 3D: load after first paint, fall back to a still ---------- */

const wantsStill = () => reduced || (matchMedia('(max-width: 700px)').matches && (navigator.hardwareConcurrency || 8) <= 4);

async function start3D() {
  if (wantsStill()) return root.classList.add('no-3d');
  try {
    const { createH, webglAvailable } = await import('./h3d.js');
    if (!webglAvailable()) return root.classList.add('no-3d');
    createH(canvas, s);
  } catch (err) {
    console.warn('3D H not started:', err);
    root.classList.add('no-3d');
  }
}
if (reduced) root.classList.add('no-3d');
else requestAnimationFrame(() => setTimeout(start3D, 0));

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

  // 6.2 statements: one at a time, the H turning behind them and bumping on each line
  const lines = gsap.utils.toArray('.st-line'), steps = gsap.utils.toArray('.st-steps li'), gap = narrow ? 32 : 48;
  const setStep = i => steps.forEach((el, k) => el.classList.toggle('is-on', k === i));
  const st = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.statements-stage', start: 'top top', end: narrow ? '+=110%' : '+=230%', pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: ({ progress: p }) => setStep(p < 0.32 ? 0 : p < 0.62 ? 1 : 2) } });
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
  const what = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.what-stage', start: 'top top', end: narrow ? '+=190%' : '+=330%', pin: true, scrub: 1, invalidateOnRefresh: true,
    onUpdate: ({ progress: p }) => { const idx = p < 0.015 ? -1 : p < 0.28 ? 0 : p < 0.52 ? 1 : p < 0.76 ? 2 : -1; if (idx !== current) { current = idx; showPair(idx); } } } });
  // CHANGED 11: a little smaller on wide screens so the turning H passes between the boxes, not over them
  const big = () => narrow ? 1.15 : Math.min(1.22, 1.22 * (innerWidth / innerHeight) / 1.6);   // squarer screens get a smaller H; phones a bigger one to fill the gap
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
    const R = () => Math.min(geo().R * 1.05, stage.clientHeight * 0.5, 400);
    const G = () => Math.min(stage.clientHeight * 0.042, 40);    // height between cards on the spiral
    const LIFT = -24;                                            // spiral sits a little above centre
    // the dotted path
    const DOTS = 84, dots = [];
    for (let k = 0; k < DOTS; k++) { const d = document.createElement('i'); d.className = 'hx-dot'; d.setAttribute('aria-hidden', 'true'); hier.prepend(d); dots.push(d); }
    undo.push(() => dots.forEach(d => d.remove()));
    gsap.set(dots, { left: '50%', top: '50%' });
    const spiralAt = (t, spin) => {                              // t: position along the ranks (0..N-1)
      const th = (t * STEP + spin) * RAD, r = R();
      return { x: r * Math.sin(th), y: (t - (N - 1) / 2) * G() + LIFT, z: r * Math.cos(th), ry: t * STEP + spin };
    };
    let tiltTarget = 0, tilt = 0;
    addEventListener('pointermove', e => { tiltTarget = e.clientY / innerHeight - 0.5; }, { passive: true });
    const state = { p: 0 };
    const render = () => {
      const p = state.p, g = geo(), W = g.W, RX = g.R, RY = g.R;
      if (p > 0 && p < 0.995) { s.op = 1; s.px = g.dx / W; s.py = g.dy / g.H; }   // the H at full strength, at the ring's centre
      const spin = p * 560;                                      // the spiral turns as you scroll
      const U = ease(clamp((p - 0.5) / 0.3));                    // how far the spiral has unwound
      tilt += (tiltTarget - tilt) * 0.12;
      gsap.set(hier, { rotationX: (-10 - tilt * 14) * (1 - U) });
      cards.forEach((c, i) => {
        const q = outQ(clamp((p - 0.03 - i * 0.022) / 0.15));    // fly-in
        const u = ease(clamp((p - 0.5 - i * 0.008) / 0.2));      // unwind, a card at a time; the ring is whole by 0.8 and holds
        const h = spiralAt(i, spin);
        // fly in from the left edge onto the spiral
        let x = -(W / 2 + 240) + (h.x + g.dx + W / 2 + 240) * q, y = h.y + g.dy, z = h.z * q, rY = 90 + (h.ry - 90) * q;
        // unwind into the ring
        const a = angle.get(c) * RAD, fx = g.dx + RX * Math.cos(a), fy = g.dy + RY * Math.sin(a), fr = -Math.cos(a) * 10;
        let from = ((rY % 360) + 540) % 360 - 180;               // the spiral angle, between -180 and 180
        x += (fx - x) * u; y += (fy - y) * u; z += (0 - z) * u; rY = from + (fr - from) * u;
        const back = Math.cos(rY * RAD) < 0;                     // facing away: show the dark back
        const depth = (1 - u) * (h.z / R());                     // -1 behind the H, 1 in front
        gsap.set(c, { x, y, z, rotationY: rY, opacity: q === 0 ? 0 : 0.55 + 0.45 * (depth + 1) / 2 + 0.45 * u });
        c.classList.toggle('is-back', back);
      });
      const dotsOn = clamp(p / 0.12) * (1 - clamp((p - 0.48) / 0.1));
      dots.forEach((d, k) => { const h = spiralAt(k / (DOTS - 1) * (N - 1), spin); gsap.set(d, { x: h.x + g.dx, y: h.y + g.dy, z: h.z, opacity: dotsOn * (0.25 + 0.5 * (h.z / R() + 1) / 2) }); });
    };
    gsap.set(cards, { left: '50%', top: '50%', xPercent: -50, yPercent: -50, opacity: 0 });
    const team = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.team-stage', start: 'top top', end: '+=380%', pin: true, scrub: 1, invalidateOnRefresh: true, onRefresh: render } });
    team.fromTo('.team-head', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0);
    team.fromTo(state, { p: 0 }, { p: 1, duration: 1, onUpdate: render }, 0);
    gsap.ticker.add(() => { if (Math.abs(tiltTarget - tilt) > 0.002 && state.p > 0 && state.p < 0.9) render(); });
    // the H spins against the spiral, then comes back to face front as the ring settles
    team.fromTo(s, { ry: -0.2 + Math.PI * 4 }, { ry: -0.2 + Math.PI * 2.6, duration: 0.6, ease: 'sine.inOut', immediateRender: false }, 0.04)
      .to(s, { rx: 0.18, duration: 0.3, ease: 'sine.inOut' }, 0.1).to(s, { rx: 0.06, duration: 0.3, ease: 'sine.inOut' }, 0.45)
      .to(s, { ry: -0.2 + Math.PI * 2, duration: 0.26, ease: 'power2.out' }, 0.52)
      .fromTo(s, { op: 1, sc: ringScale, px: 0, py: 0 }, { op: 0, sc: 0.15, py: 0.55, duration: 0.1, ease: 'power2.in', immediateRender: false }, 1.02);
  } else if (cards.length) {
    /* CHANGED 15: smaller screens. The section pins and builds the team one person at a time:
       each card turns in big in the middle, holds, then shrinks and flies into its place in the
       grid, and the next one comes. The moving card is a copy drawn at the big size (CSS zoom),
       so it is sharp, and it only moves and shrinks with transforms, so it stays smooth. The
       whole sequence is one scrubbed timeline, so it eases with the scroll instead of jumping.
       If the grid cannot fit one screen, it falls back to the simple flip-in. */
    const stage = document.querySelector('.team-stage'), head = document.querySelector('.team-head'), grid = document.querySelector('.hier');
    stage.classList.add('is-deck');
    /* CHANGED 20: the grid always fits the screen. Phones show less height than their size says
       (the browser bar, the app around the page), so instead of giving up on short screens, the
       grid first tightens and then shrinks as a whole (CSS zoom, which redraws it sharp). */
    const fitGrid = () => {
      grid.style.zoom = ''; stage.classList.remove('is-tight');
      const room = () => { const sr = stage.getBoundingClientRect(); return sr.bottom - (parseFloat(getComputedStyle(stage).paddingBottom) || 0) - grid.getBoundingClientRect().top; };
      if (grid.getBoundingClientRect().height > room()) stage.classList.add('is-tight');
      const h = grid.getBoundingClientRect().height, r = room();
      if (h > r) grid.style.zoom = Math.max(0.55, Math.floor(r / h * 1000) / 1000);
    };
    fitGrid();
    const added = [];
    {
      const isChair = c => c.dataset.tier === '1';
      const flies = cards.map((c, i) => {
        if (isChair(c)) return null;
        const holder = document.createElement('div');
        holder.className = 'hier deck-fly'; holder.setAttribute('aria-hidden', 'true'); holder.style.zIndex = 5 + i;
        const f = c.cloneNode(true); f.removeAttribute('id'); f.querySelectorAll('a').forEach(a => a.remove());
        holder.appendChild(f); stage.appendChild(holder); added.push(holder);
        return { holder, card: f };
      });
      /* CHANGED 19: the chair arrives as an upright card like everyone else, then turns into the
         wide card as it settles: the box widens, the picture slides to the left and the name and
         role rise into the space beside it, shrinking as they go. The picture moves first, so the
         words never cross it. Each part is placed and sized for real on every
         frame (no stretching), so it stays sharp. */
      const chairCard = cards.find(isChair);
      let chair = null;
      if (chairCard) {
        const el = document.createElement('div');
        el.className = 'chair-fly'; el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '<span class="cf-box"></span><span class="hc-frame"><span class="hc-ph"></span></span><b></b><span class="cf-role"></span>';
        el.querySelector('b').textContent = chairCard.querySelector('b').textContent;
        el.querySelector('.cf-role').textContent = chairCard.querySelector('figcaption span').textContent;
        stage.appendChild(el); added.push(el);
        chair = { el, box: el.querySelector('.cf-box'), frame: el.querySelector('.hc-frame'), name: el.querySelector('b'), role: el.querySelector('.cf-role'), a: null, z: null };
      }
      const L = { slots: [], cx: 0, cy: 0 };
      const lerp = (p, q, t) => p + (q - p) * t;
      const measure = () => {
        fitGrid();
        const gz = parseFloat(grid.style.zoom) || 1;
        const sr = stage.getBoundingClientRect(), hr = head.getBoundingClientRect();
        const rel = r => ({ x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height });
        L.slots = cards.map(c => rel(c.getBoundingClientRect()));
        L.cx = sr.width / 2; L.cy = (hr.bottom - sr.top) + (sr.height - (hr.bottom - sr.top)) / 2;
        flies.forEach((fl, i) => {
          if (!fl) return;
          const sl = L.slots[i], k = Math.min(2.6, Math.max(1.25, Math.min(sr.width * 0.78, 320) / sl.w));
          sl.k = k; fl.card.style.width = (sl.w / gz) + 'px'; fl.card.style.zoom = k * gz;       // same layout as the card in the grid, drawn at the big size
        });
        if (chair) {
          // where each part ends: read from the real wide card
          const fr = chairCard.querySelector('.hc-frame'), nb = chairCard.querySelector('b'), rs = chairCard.querySelector('figcaption span');
          const nf = parseFloat(getComputedStyle(nb).fontSize) * gz, rf = parseFloat(getComputedStyle(rs).fontSize) * gz;
          const box = rel(chairCard.getBoundingClientRect()), f = rel(fr.getBoundingClientRect()), n = rel(nb.getBoundingClientRect()), r = rel(rs.getBoundingClientRect());
          const z = { box, f: f.w, fx: f.x, fy: f.y, nx: n.x, ny: n.y, nf, rx: r.x, ry: r.y, rf };
          chair.name.style.fontSize = nf + 'px'; chair.role.style.fontSize = rf + 'px'; chair.name.style.color = getComputedStyle(nb).color; chair.role.style.color = getComputedStyle(rs).color; chair.name.style.fontWeight = getComputedStyle(nb).fontWeight;
          const nw = chair.name.offsetWidth / nf, rw = chair.role.offsetWidth / rf;   // text width per pixel of font size
          // where each part starts: an upright card in the middle, the same shape as the others
          const bw = Math.min(sr.width * 0.74, 300), F = bw * 0.36, pad = bw * 0.09, NF = bw * 0.11, RF = bw * 0.058;
          const bh = pad + F + pad * 0.7 + NF * 1.15 + RF * 0.5 + RF * 1.3 + pad;
          const x0 = L.cx - bw / 2, y0 = L.cy - bh / 2;
          const a = { box: { x: x0, y: y0, w: bw, h: bh }, f: F, fx: L.cx - F / 2, fy: y0 + pad,
                      nf: NF, nx: L.cx - nw * NF / 2, ny: y0 + pad + F + pad * 0.7, rf: RF, rx: L.cx - rw * RF / 2, ry: y0 + pad + F + pad * 0.7 + NF * 1.15 + RF * 0.5 };
          chair.a = a; chair.z = z; chair.el.style.transformOrigin = L.cx + 'px ' + L.cy + 'px';
          drawChair(chair.m || 0);
        }
      };
      function drawChair (m) {
        if (!chair || !chair.a) return;
        chair.m = m;
        const { a, z } = chair, ease = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
        // the picture moves first (up and to the left), then the words rise into the space beside it,
        // so they never cross; the box's top and left follow the picture, its bottom and right the words
        const ef = ease(m / 0.55), et = ease((m - 0.25) / 0.75);
        const top = lerp(a.box.y, z.box.y, ef), left = lerp(a.box.x, z.box.x, ef);
        const bottom = lerp(a.box.y + a.box.h, z.box.y + z.box.h, et), right = lerp(a.box.x + a.box.w, z.box.x + z.box.w, et);
        Object.assign(chair.box.style, { left: left + 'px', top: top + 'px', width: (right - left) + 'px', height: (bottom - top) + 'px' });
        Object.assign(chair.frame.style, { left: lerp(a.fx, z.fx, ef) + 'px', top: lerp(a.fy, z.fy, ef) + 'px', width: lerp(a.f, z.f, ef) + 'px' });
        Object.assign(chair.name.style, { left: lerp(a.nx, z.nx, ef) + 'px', top: lerp(a.ny, z.ny, et) + 'px', fontSize: lerp(a.nf, z.nf, et) + 'px' });
        Object.assign(chair.role.style, { left: lerp(a.rx, z.rx, ef) + 'px', top: lerp(a.ry, z.ry, et) + 'px', fontSize: lerp(a.rf, z.rf, et) + 'px' });
      }
      measure();
      gsap.set(cards, { opacity: 0 });
      const STEP = 1, tl = gsap.timeline();
      cards.forEach((c, i) => {
        const t = i * STEP;
        if (!flies[i]) {                                          // the chair
          const pm = { m: 0 };
          tl.fromTo(chair.el, { visibility: 'visible', opacity: 0, y: 70, rotationY: -80, transformPerspective: 1100 },
                              { opacity: 1, y: 0, rotationY: 0, duration: 0.32, ease: 'power3.out', immediateRender: false }, t)
            .fromTo(pm, { m: 0 }, { m: 1, duration: 0.5, ease: 'none', immediateRender: false, onUpdate: () => drawChair(pm.m) }, t + 0.45)
            .set(c, { opacity: 1 }, t + 0.97)
            .set(chair.el, { visibility: 'hidden' }, t + 0.97);
          return;
        }
        const holder = flies[i].holder, sl = () => L.slots[i];
        const bx = () => L.cx - sl().w * sl().k / 2, by = () => L.cy - sl().h * sl().k / 2;
        tl.fromTo(holder, { visibility: 'visible', opacity: 0, x: bx, y: () => by() + 70, scale: 1, rotationY: -80, transformPerspective: 1100 },
                          { opacity: 1, y: by, rotationY: 0, duration: 0.32, ease: 'power3.out', immediateRender: false }, t)
          .to(holder, { x: () => sl().x, y: () => sl().y, scale: () => 1 / sl().k, duration: 0.45, ease: 'power2.inOut' }, t + 0.5)
          .set(c, { opacity: 1 }, t + 0.95)
          .set(holder, { visibility: 'hidden' }, t + 0.95);
      });
      tl.to({}, { duration: 0.4 });
      ScrollTrigger.create({ trigger: stage, start: 'top top', end: () => '+=' + Math.round(cards.length * 45) + '%', pin: true, scrub: 0.8, animation: tl, invalidateOnRefresh: true });
      ScrollTrigger.addEventListener('refreshInit', measure);
      undo.push(() => ScrollTrigger.removeEventListener('refreshInit', measure));
    }
    undo.push(() => {
      added.forEach(el => el.remove());
      stage.classList.remove('is-deck', 'is-tight');
      gsap.set(cards, { clearProps: 'opacity,transform' });
    });
  }

  /* CHANGED 16: the open seat becomes the way to join. As the "Join the team" panel scrolls in,
     the dashed "Could be you" card stretches into it: a shape moves from the card's place and size
     to the panel's, filling in as it goes, and the panel's words appear once it lands. */
  const openCard = document.querySelector('.hcard.is-open'), joinPanel = document.querySelector('.team-join .join-panel');
  if (openCard && joinPanel) {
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
