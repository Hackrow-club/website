import { defineConfig, loadEnv } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTeam } from './scripts/render-team.js';

const root = dirname(fileURLToPath(import.meta.url));
const partial = (name) => readFileSync(resolve(root, 'src/partials', `${name}.html`), 'utf8');

/** "/", "/repo", "repo/" and "/repo/" all become "/" or "/repo/". */
function normaliseBase(value = '/') {
  const trimmed = String(value).trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

/**
 * Tiny build-time includes, so the header, drawer and footer live in one place.
 *   <!--include:header page=team-->   inserts src/partials/header.html
 *   {{cur:team}} inside a partial becomes aria-current="page" on that page
 *   <!--team-rows-->                  renders src/data/team.json
 *
 * It also puts the site's base path in front of root-absolute links (<a href="/team/">),
 * which Vite leaves alone. Vite already does that for src, link and CSS url() itself.
 * This is what lets the same source work at hackrow.club/ and at user.github.io/repo/.
 */
function htmlIncludes() {
  let base = '/';
  return {
    name: 'hackrow-html-includes',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace(/<!--include:([\w-]+)(?:\s+page=([\w-]+))?-->/g, (_, name, page = '') =>
            partial(name).replace(/\{\{cur:([\w-]+)\}\}/g, (_m, p) => (p === page ? 'aria-current="page"' : ''))
          )
          .replace('<!--team-rows-->', renderTeam())
          .replace(/(<a\b[^>]*?\shref=")\/(?!\/)/g, `$1${base}`);
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, 'VITE_');
  return {
    // GitHub Pages project sites live at /<repo>/. The deploy workflow sets VITE_BASE;
    // locally and on a custom domain it stays "/".
    base: normaliseBase(process.env.VITE_BASE || env.VITE_BASE || '/'),
    plugins: [htmlIncludes()],
    server: { fs: { allow: [resolve(root, '..')] } }, // the 3D H reads the brand kit's SVG directly
    build: {
      rollupOptions: {
        input: {
          home: resolve(root, 'index.html'),
          team: resolve(root, 'team/index.html'),
          sponsors: resolve(root, 'sponsors/index.html'),
          register: resolve(root, 'register/index.html'),
          schools: resolve(root, 'schools/index.html'),
          notFound: resolve(root, '404.html'),
        },
      },
    },
  };
});
