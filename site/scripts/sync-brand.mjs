// Copies the logo, pattern and favicon files from the brand kit into public/,
// so the kit stays the single source. Runs before dev and build.
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const kit = resolve(here, '../../brand/kit');
const pub = resolve(here, '../public');
const out = resolve(pub, 'brand');
mkdirSync(out, { recursive: true });

copyFileSync(resolve(kit, 'og.png'), resolve(pub, 'og.png'));
for (const name of ['hackrow-logo', 'hackrow-logo-on-ink', 'hackrow-icon-mark', 'hackrow-icon-mark-white']) {
  copyFileSync(resolve(kit, '01-logo', `${name}.svg`), resolve(out, `${name}.svg`));
}
for (const tone of ['paper', 'mint', 'ink']) {
  copyFileSync(
    resolve(kit, '04-pattern', `hackrow-pattern-bracket-rows-${tone}.svg`),
    resolve(out, `pattern-${tone}.svg`)
  );
}
for (const file of readdirSync(resolve(kit, '02-favicon'))) {
  copyFileSync(resolve(kit, '02-favicon', file), resolve(pub, file));
}
console.log('Brand assets synced from the kit.');
