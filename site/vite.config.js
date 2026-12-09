import { defineConfig, loadEnv } from 'vite';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTeam } from './scripts/render-team.js';

const root = dirname(fileURLToPath(import.meta.url));
const partial = (name) => readFileSync(resolve(root, 'src/partials', `${name}.html`), 'utf8');

/** Every page of the site: [input name, folder ("" is the home page)]. A page that has no file yet is skipped. */
const PAGES = [
  ['home', ''],
  ['about', 'about'],
  ['hackathon', 'hackathon'],
  ['team', 'team'],
  ['sponsors', 'sponsors'],
  ['register', 'register'],
  ['join', 'join'],
  ['conduct', 'conduct'],
  ['contact', 'contact'],
  ['privacy', 'privacy'],
].filter(([, dir]) => existsSync(resolve(root, dir, 'index.html')));

/** "/", "/repo", "repo/" and "/repo/" all become "/" or "/repo/". */
function normaliseBase(value = '/') {
  const trimmed = String(value).trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

const escAttr = (s = '') => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;');

/**
 * Tiny build-time includes, so the header, drawer and footer live in one place.
 *   <!--include:header page=team-->   inserts src/partials/header.html
 *   {{cur:team}} inside a partial becomes aria-current="page" on that page
 *   <!--team-rows-->                  renders src/data/team.json
 *
 * It also puts the site's base path in front of root-absolute links (<a href="/team/">),
 * which Vite leaves alone. Vite already does that for src, link and CSS url() itself.
 * This is what lets the same source work at hackrow.club/ and at user.github.io/repo/.
 *
 * Sharing tags: a page only writes its own <title> and <meta name="description">.
 * The canonical link, Open Graph and Twitter tags are added here from those two,
 * (replacing any the page wrote itself), unless the page is marked noindex. The sitemap is written from the page list above.
 */
function htmlIncludes(siteUrl) {
  let base = '/';

  function shareTags(html, path) {
    if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) return html;
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
    const description = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/) || [])[1];
    if (!title || !description) return html;
    const url = siteUrl + path.replace(/index\.html$/, '');
    const tags = [
      `<link rel="canonical" href="${url}">`,
      `<meta property="og:site_name" content="HackRow">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:title" content="${escAttr(title)}">`,
      `<meta property="og:description" content="${description}">`,
      `<meta property="og:image" content="${siteUrl}/og.png">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta property="og:image:alt" content="HackRow. A hackathon club run by students, open to students.">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:site" content="@hackrowclub">`,
      `<meta name="twitter:title" content="${escAttr(title)}">`,
      `<meta name="twitter:description" content="${description}">`,
      `<meta name="twitter:image" content="${siteUrl}/og.png">`,
    ].join('\n  ');
    return html
      .replace(/\s*<meta\s+(?:property="og:|name="twitter:)[^>]*>/g, '')
      .replace(/\s*<link\s+rel="canonical"[^>]*>/g, '')
      .replace('</head>', `  ${tags}\n</head>`);
  }

  return {
    name: 'hackrow-html-includes',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const out = html
          // a page that still carries its own icon and theme-colour lines: the shared head partial has them
          .replace(/\s*<(?:meta\s+name="theme-color"|link\s+rel="(?:icon|apple-touch-icon)")[^>]*>/g, '')
          .replace(/<!--include:([\w-]+)(?:\s+page=([\w-]+))?-->/g, (_, name, page = '') =>
            partial(name).replace(/\{\{cur:([\w-]+)\}\}/g, (_m, p) => (p === page ? 'aria-current="page"' : ''))
          )
          .replace('<!--team-rows-->', () => renderTeam())
          .replace(/(<a\b[^>]*?\shref=")\/(?!\/)/g, `$1${base}`);
        return shareTags(out, ctx.path);
      },
    },
    generateBundle() {
      const urls = PAGES.map(([, dir]) => `  <url><loc>${siteUrl}/${dir ? `${dir}/` : ''}</loc></url>`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, 'VITE_');
  // The address the site is published at. Canonical links, share tags and the sitemap use it.
  const siteUrl = (process.env.VITE_SITE_URL || env.VITE_SITE_URL || 'https://hackrow.club').replace(/\/+$/, '');
  return {
    // GitHub Pages project sites live at /<repo>/. The deploy workflow sets VITE_BASE;
    // locally and on a custom domain it stays "/".
    base: normaliseBase(process.env.VITE_BASE || env.VITE_BASE || '/'),
    plugins: [htmlIncludes(siteUrl)],
    server: { fs: { allow: [resolve(root, '..')] } }, // the 3D H reads the brand kit's SVG directly
    build: {
      rollupOptions: {
        input: {
          ...Object.fromEntries(PAGES.map(([name, dir]) => [name, resolve(root, dir, 'index.html')])),
          notFound: resolve(root, '404.html'),
          // admin/ is built but kept out of PAGES, so it is not in the sitemap or linked from the site (it is also noindex).
          ...(existsSync(resolve(root, 'admin/index.html')) ? { admin: resolve(root, 'admin/index.html') } : {}),
          // schools/ is kept in the repo but is not built or linked: schools come later.
        },
      },
    },
  };
});
