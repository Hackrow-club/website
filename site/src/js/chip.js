// The chip that turns through the scroll story: a loop of 40 pictures drawn on the fixed canvas.
// It reads the same state object the 3D H used, so the scroll timelines in home.js did not change.
import gsap from 'gsap';

const COUNT = 40;       // one full turn; picture 0 faces the viewer, and the last one leads back into it
const TURN = Math.PI * 2;
const FRONT = -0.2;     // the ry value home.js uses for "facing front"
const SIZE = 0.56;      // picture height as a share of the screen height at scale 1 (the chip fills about 70% of it)

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{op:number, sc:number, rx:number, ry:number, px:number, py:number}} state
 */
export function createChip(canvas, state) {
  const ctx = canvas.getContext('2d');
  const phone = matchMedia('(max-width: 700px)').matches;
  const folder = `${import.meta.env.BASE_URL}chip/${phone ? 's/' : ''}`;
  const frames = new Array(COUNT);
  let width = 0, height = 0, dpr = 1, last = '';

  // Spread out first (0, 8, 16...), then fill the gaps, so there is always a picture close to the right one.
  const order = [];
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < COUNT; i += step) if (!order.includes(i)) order.push(i);
  const loadNext = async () => {
    while (order.length) {
      const i = order.shift(), img = new Image();
      img.src = `${folder}${i}.webp`;
      try { await img.decode(); frames[i] = img; last = ''; } catch { /* a missing picture: the nearest one is used */ }
    }
  };
  for (let n = 0; n < 4; n++) loadNext();

  const nearest = i => {
    for (let d = 0; d <= COUNT / 2; d++) {
      const hit = frames[(i + d) % COUNT] || frames[(i - d + COUNT) % COUNT];
      if (hit) return hit;
    }
    return null;
  };

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    last = '';
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  // The drawn values ease toward the scroll-driven ones, so the chip stays smooth when scroll arrives in steps.
  const cur = { ...state }, KEYS = ['op', 'sc', 'rx', 'ry', 'px', 'py'];
  gsap.ticker.add((_time, deltaMs = 16.7) => {
    const k = 1 - Math.exp(-(Math.min(deltaMs, 100) / 1000) * 9);
    for (const key of KEYS) {
      const d = state[key] - cur[key];
      cur[key] = Math.abs(d) > 0.0004 ? cur[key] + d * k : state[key];
    }
    if (cur.op < 0.01) {
      if (canvas.style.opacity !== '0') canvas.style.opacity = '0';
      return;
    }
    const turn = (((cur.ry - FRONT) / TURN) % 1 + 1) % 1;
    const i = Math.round(turn * COUNT) % COUNT;
    const signature = `${i}|${cur.op}|${cur.sc}|${cur.rx}|${cur.px}|${cur.py}`;
    if (signature === last) return;
    const img = nearest(i);
    if (!img) return;
    last = signature;

    const narrow = width <= 700;
    const size = cur.sc * (narrow ? 0.62 : 1) * SIZE * height;
    canvas.style.opacity = String(cur.op);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.translate(width * (0.5 + cur.px), height * (0.5 + cur.py - (narrow ? 0.14 : 0)));
    ctx.rotate(cur.rx * 0.25);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
  });
}
