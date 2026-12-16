// Draws some pages of a PDF inside a blog post, exactly as designed: the page itself on a canvas, the real
// text on top of it (so it can be selected, searched and read by a screen reader), and the links.
// Only the pages asked for are ever drawn, and only when they come near the screen. pdf.js is loaded the
// first time a post is opened, so the rest of the site never pays for it.

let pdfjsPromise = null;
const documents = new Map();

function loadPdfjs() {
  pdfjsPromise ??= (async () => {
    // the "legacy" build also runs on older phones and browsers
    const [lib, worker] = await Promise.all([
      import('pdfjs-dist/legacy/build/pdf.min.mjs'),
      import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
    ]);
    lib.GlobalWorkerOptions.workerSrc = worker.default;
    return lib;
  })();
  return pdfjsPromise;
}

function loadDocument(lib, url) {
  if (!documents.has(url)) {
    const task = lib.getDocument({ url });
    documents.set(url, task.promise.catch((err) => { documents.delete(url); throw err; }));
  }
  return documents.get(url);
}

/*  renderPdfPages(host, { url, from, to, pageToLink, isStopped })
    - from, to: first and last page to show, counted from 1
    - pageToLink(page): for a link inside the PDF that points at a page, returns { href, title } for the
      matching post on the site, or null
    Returns { destroy() }. */
export async function renderPdfPages(host, { url, from, to, pageToLink, isStopped = () => false }) {
  const lib = await loadPdfjs();
  const pdf = await loadDocument(lib, url);
  if (isStopped()) return { destroy() {} };

  const first = await pdf.getPage(from);
  const base = first.getViewport({ scale: 1 });

  host.replaceChildren();
  const boxes = [];
  for (let n = from; n <= to; n += 1) {
    const el = document.createElement('section');
    el.className = 'pdf-page';
    el.style.aspectRatio = `${base.width} / ${base.height}`; // the space is kept, so nothing jumps while it draws
    el.setAttribute('aria-label', `Page ${n - from + 1} of ${to - from + 1}`);
    host.append(el);
    boxes.push({ n, el, width: 0, run: 0 });
  }

  const destinationPages = new Map();
  async function pageOfDestination(dest) {
    const key = typeof dest === 'string' ? dest : JSON.stringify(dest);
    if (destinationPages.has(key)) return destinationPages.get(key);
    let found = null;
    try {
      const d = typeof dest === 'string' ? await pdf.getDestination(dest) : dest;
      if (Array.isArray(d)) found = typeof d[0] === 'object' ? (await pdf.getPageIndex(d[0])) + 1 : d[0] + 1;
    } catch {
      /* a link that cannot be followed is simply left out */
    }
    destinationPages.set(key, found);
    return found;
  }

  async function buildLinks(page, viewport) {
    const layer = document.createElement('div');
    layer.className = 'pdf-links';
    const annotations = await page.getAnnotations({ intent: 'display' });
    for (const a of annotations) {
      if (a.subtype !== 'Link') continue;
      let href = a.url || '';
      let title = a.url || '';
      const outside = Boolean(href);
      if (!href && a.dest) {
        const target = pageToLink?.(await pageOfDestination(a.dest));
        if (target) ({ href, title } = target);
      }
      if (!/^(https?:|#)/.test(href)) continue;
      const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(a.rect);
      const link = document.createElement('a');
      link.href = href;
      link.title = title;
      if (outside) { link.target = '_blank'; link.rel = 'noopener'; }
      Object.assign(link.style, { left: `${Math.min(x1, x2)}px`, top: `${Math.min(y1, y2)}px`, width: `${Math.abs(x2 - x1)}px`, height: `${Math.abs(y2 - y1)}px` });
      layer.append(link);
    }
    return layer;
  }

  async function draw(box) {
    const width = Math.round(box.el.clientWidth);
    if (!width || width === box.width || isStopped()) return;
    box.width = width;
    const run = (box.run += 1);

    const page = await pdf.getPage(box.n);
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    // at least 2x, up to 3x: on a phone the page is small, and pinch-zooming should stay sharp
    const ratio = Math.max(2, Math.min(window.devicePixelRatio || 1, 3));

    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width * ratio);
    canvas.height = Math.floor(viewport.height * ratio);
    canvas.setAttribute('aria-hidden', 'true');
    await page.render({ canvasContext: canvas.getContext('2d'), viewport, transform: ratio === 1 ? null : [ratio, 0, 0, ratio, 0, 0] }).promise;

    const text = document.createElement('div');
    text.className = 'pdf-text';
    text.style.setProperty('--scale-factor', viewport.scale);
    await new lib.TextLayer({ textContentSource: page.streamTextContent(), container: text, viewport }).render();

    const links = await buildLinks(page, viewport);
    if (run !== box.run || isStopped()) return; // a newer draw has started, or the visitor has left
    box.el.replaceChildren(canvas, text, links);
    box.el.classList.add('is-ready');
  }

  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const box = boxes.find((b) => b.el === entry.target);
      if (box) draw(box).catch((err) => console.warn('PDF page failed:', err));
    }
  }, { rootMargin: '900px 0px' });
  boxes.forEach((b) => watcher.observe(b.el));

  // the pages are drawn at the width they are shown at, so they stay sharp when the window changes
  let timer = 0;
  const sizer = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => boxes.filter((b) => b.width).forEach((b) => draw(b).catch(() => {})), 200);
  });
  sizer.observe(host);

  return {
    destroy() {
      clearTimeout(timer);
      watcher.disconnect();
      sizer.disconnect();
    },
  };
}
