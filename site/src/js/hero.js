// The A + B intro (DESIGN-FLOW.md section 5):
// 1. the field of small H marks fades in from the centre
// 2. a light runs along the middle row and stops on the centre mark
// 3. the centre mark becomes a drawing: guides, outlines, handles
// 4. the amber bar streaks in and locks in the middle, the chip appears
// 5. ACKROW slides out, the line and the buttons come in
import gsap from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const q = (s, r = document) => r.querySelector(s);
const qa = (s, r = document) => [...r.querySelectorAll(s)];

// Construction lines of the chip that stands in for the H, in the logo's own units.
const GUIDE_Y = [-10, 14, 42, 60, 86, 110];
const GUIDE_X = [-14, 10, 33, 59, 82, 106];
const LOGO_W = 749.19; // viewBox width of the full logo
const H_CENTRE_X = 78; // centre of the chip, measured from the left edge of the viewBox
const LIT_COUNT = 12; // marks the light runs over, last one is the centre
const LIT_COUNT_PHONE = 6;
const PHONE_SECONDS = 1.6; // DESIGN-FLOW section 12: on phones the whole intro is this long

export function initHero({ reduced, onDone }) {
  const hero = q('#hero');
  const field = q('#field');
  const logo = q('#logo');
  const outlines = [q('#oL'), q('#oR')];
  let finished = false;
  let tl = null;
  let marks = [];
  let row = [];
  let centre = null;

  /* ----- drawing parts (guides + handles) ----- */
  const guides = q('#guides');
  const handles = q('#handles');
  const line = (x1, y1, x2, y2) => {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', x1);
    l.setAttribute('y1', y1);
    l.setAttribute('x2', x2);
    l.setAttribute('y2', y2);
    l.setAttribute('class', 'guide');
    guides.appendChild(l);
  };
  GUIDE_Y.forEach((y) => line(-300, y, 420, y));
  GUIDE_X.forEach((x) => line(x, -60, x, 160));
  [...outlines[0].getAttribute('points').trim().split(/\s+/), ...outlines[1].getAttribute('points').trim().split(/\s+/)].forEach((p) => {
    const [x, y] = p.split(',').map(Number);
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x - 1.6);
    r.setAttribute('y', y - 1.6);
    r.setAttribute('width', 3.2);
    r.setAttribute('height', 3.2);
    r.setAttribute('class', 'hd');
    handles.appendChild(r);
  });

  /* ----- field of marks ----- */
  function buildField() {
    field.textContent = '';
    const small = innerWidth <= 700;
    const w = small ? 22 : 28;
    const h = Math.round((w * 100) / 118);
    const gx = Math.round(w * 1.7);
    const gy = Math.round(h * 2.1);
    const box = hero.getBoundingClientRect();
    const cols = Math.ceil(box.width / gx) + 1;
    const rows = Math.ceil(box.height / gy) + 1;
    const lr = logo.getBoundingClientRect();
    const logoMidY = lr.top + lr.height / 2 - box.top;
    const midRow = Math.max(0, Math.min(rows - 1, Math.round((logoMidY - h / 2) / gy)));

    const frag = document.createDocumentFragment();
    marks = [];
    row = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const m = document.createElement('span');
        m.className = 'mark';
        const x = i * gx + (j % 2) * (gx / 2) - gx / 2;
        m.style.cssText = `left:${x}px;top:${j * gy}px;width:${w}px;height:${h}px`;
        m._x = x;
        frag.appendChild(m);
        marks.push(m);
        if (j === midRow) row.push(m);
      }
    }
    field.appendChild(frag);
    marks._grid = [rows, cols];

    const mid = box.width / 2;
    centre = row.reduce((a, b) => (Math.abs(b._x + w / 2 - mid) < Math.abs(a._x + w / 2 - mid) ? b : a), row[0]);

    // the lit marks are separate small drawings laid over the field
    row
      .filter((m) => m._x <= centre._x)
      .slice(-(small ? LIT_COUNT_PHONE : LIT_COUNT))
      .forEach((m) => {
        const s = document.createElementNS(NS, 'svg');
        s.setAttribute('viewBox', '0 0 118 100');
        s.setAttribute('class', 'lit');
        s.setAttribute('aria-hidden', 'true');
        s.style.cssText = `left:${m._x}px;top:${m.style.top};width:${w}px;height:${h}px`;
        s.innerHTML =
          '<polygon points="0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22" fill="#13805A"/>' +
          '<polygon points="118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22" fill="#13805A"/>' +
          '<rect x="46" y="39" width="26" height="22" fill="#F2B33D"/>';
        m._lit = s;
        field.appendChild(s);
      });
  }

  const shiftX = () => (logo.getBoundingClientRect().width * (LOGO_W / 2 - H_CENTRE_X)) / LOGO_W;

  /* ----- states ----- */
  function resetState() {
    gsap.set(['.hero .under', '.hero .cue', '.guide', '.hd'], { opacity: 0 });
    gsap.set('.fillg', { opacity: 0 });
    gsap.set('.out', { opacity: 0 });
    outlines.forEach((o) => (o.style.strokeDashoffset = o.getTotalLength()));
    gsap.set('#bar', { attr: { x: 33, width: 26 }, opacity: 0 });
    gsap.set('#ackrow', { opacity: 0, x: -40 });
    gsap.set(logo, { x: shiftX() });
    gsap.set(field, { opacity: 0 });
  }

  function showFinal() {
    gsap.set('.fillg', { opacity: 1 });
    gsap.set('.out, .guide, .hd', { opacity: 0 });
    gsap.set('#bar', { opacity: 0, attr: { x: 33, width: 26 } });
    gsap.set('#ackrow', { opacity: 1, x: 0 });
    gsap.set(logo, { x: 0 });
    gsap.set(['.hero .under', '.hero .cue'], { opacity: 1, y: 0 });
    gsap.set('.hero .under .btn', { opacity: 1, y: 0 });
    gsap.set(field, { opacity: 0.35 });
    gsap.set(marks, { opacity: 1 });
    gsap.set(marks.map((m) => m._lit).filter(Boolean), { opacity: 0, scale: 1 });
    gsap.set(centre, { opacity: 0 });
  }

  function done() {
    if (finished) return;
    finished = true;
    document.body.classList.add('hero-done');
    removeSkip();
    onDone?.();
  }

  /* ----- skip by scrolling ----- */
  const skipEvents = ['wheel', 'touchmove', 'keydown'];
  const skip = (e) => {
    if (e.type === 'keydown' && ![' ', 'ArrowDown', 'PageDown', 'End'].includes(e.key)) return;
    tl?.progress(1, false);
    showFinal();
    done();
  };
  const onScroll = () => { if (scrollY > 8) skip({ type: 'scroll' }); };
  const removeSkip = () => { skipEvents.forEach((n) => removeEventListener(n, skip)); removeEventListener('scroll', onScroll); };
  // safety nets: any kind of scroll (scrollbar drag, anchor jump) or a stalled timeline must never leave the header logo hidden
  addEventListener('scroll', onScroll, { passive: true });
  setTimeout(() => { if (!finished) skip({ type: 'timeout' }); }, 9000);

  /* ----- the timeline ----- */
  function play() {
    const lit = row.filter((m) => m._lit);
    const [rows, cols] = marks._grid;
    tl = gsap.timeline({ delay: 0.2, onComplete: done });

    // 1. field
    tl.to(field, { opacity: 1, duration: 0.3 }).fromTo(
      marks,
      { opacity: 0 },
      { opacity: 1, duration: 0.4, stagger: { amount: 0.5, grid: [rows, cols], from: 'center' }, ease: 'power2.out' },
      '<'
    );

    // 2. the row lights up, 0.07 s per mark, then stops on the centre mark
    const run = lit.slice(0, -1);
    tl.addLabel('run', '-=0.1');
    run.forEach((m, i) => {
      const t = `run+=${i * 0.07}`;
      tl.to(m._lit, { opacity: 1, duration: 0.08 }, t).to(m._lit, { opacity: 0, duration: 0.35 }, `${t}+=0.12`);
    });
    const tLit = `run+=${run.length * 0.07}`;

    // 3. the centre mark grows and goes, the field dims, the drawing starts
    tl.set(centre, { opacity: 0 }, tLit)
      .to(centre._lit, { opacity: 1, duration: 0.15 }, tLit)
      .to(centre._lit, { scale: 1.5, opacity: 0, duration: 0.4, ease: 'power2.out' }, `${tLit}+=0.45`)
      .to(field, { opacity: 0.35, duration: 0.6 }, `${tLit}+=0.45`)
      .addLabel('draw', `${tLit}+=0.55`)
      .set('.out', { opacity: 1 }, 'draw')
      .to('.guide', { opacity: 0.35, duration: 0.4, stagger: 0.02, ease: 'power2.out' }, 'draw')
      .to(outlines, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }, 'draw+=0.1')
      .to('.hd', { opacity: 1, duration: 0.2, stagger: 0.012 }, 'draw+=0.4');

    // 4. the amber bar streaks in and locks, the H fills
    tl.addLabel('streak', 'draw+=1.1')
      .fromTo(
        '#bar',
        { attr: { x: -700, width: 600 }, opacity: 1 },
        { attr: { x: 33, width: 26 }, duration: 0.6, ease: 'expo.out', immediateRender: false },
        'streak'
      )
      .to('.fillg', { opacity: 1, duration: 0.5, ease: 'power3.out' }, 'streak+=0.45')
      .to(['.out', '.hd', '#bar'], { opacity: 0, duration: 0.4 }, 'streak+=0.55')
      .to('.guide', { opacity: 0, duration: 0.5 }, 'streak+=0.6')
      .fromTo('#hg', { scale: 1, svgOrigin: '46 50' }, { scale: 1.04, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }, 'streak+=0.5');

    // 5. ACKROW slides out, the logo re-centres, the line and buttons come in
    tl.addLabel('out', 'streak+=0.95')
      .to(logo, { x: 0, duration: 0.7, ease: 'power3.inOut' }, 'out')
      .to('#ackrow', { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' }, 'out+=0.15')
      .fromTo('.hero .under', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 'out+=0.55')
      .fromTo('.hero .under .btn', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out' }, 'out+=0.6')
      .to('.hero .cue', { opacity: 1, duration: 0.4 }, 'out+=0.9');

    // Phones: the same sequence, played faster, so the buttons are there after about 1.6 s.
    if (innerWidth <= 700) {
      tl.delay(0.1);
      tl.timeScale(tl.duration() / PHONE_SECONDS);
    }
  }

  /* ----- go ----- */
  buildField();

  if (reduced) {
    showFinal();
    hero.classList.add('is-ready');
    done();
    return;
  }

  resetState();
  hero.classList.add('is-ready');
  skipEvents.forEach((n) => addEventListener(n, skip, { passive: true }));
  play();

  let timer;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!finished) return; // never rebuild mid-intro
      buildField();
      showFinal();
    }, 200);
  });
}
