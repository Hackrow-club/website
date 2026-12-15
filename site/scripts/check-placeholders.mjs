// Fails if any [bracket] placeholder is still in the pages: in the text people read, and in
// what they do not see but search engines and link previews do (titles, descriptions,
// Open Graph tags, alt text, aria-labels and every other attribute).
//
//   node scripts/check-placeholders.mjs          checks the built pages in dist/ (run after `npm run build`)
//   node scripts/check-placeholders.mjs --src    checks the source: the pages, the shared partials and team.json
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fromSource = process.argv.includes('--src');
const SKIP = new Set(['node_modules', 'dist', 'public', 'scripts', 'schools']); // schools/ is not built (vite.config.js)

function walk(dir, keep, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP.has(name)) walk(p, keep, out);
    } else if (keep(p)) out.push(p);
  }
  return out;
}

let files;
if (fromSource) {
  files = walk(site, (p) => p.endsWith('.html') || p.endsWith('team.json'));
} else {
  const dist = resolve(site, 'dist');
  if (!existsSync(dist)) {
    console.error('dist/ not found. Run `npm run build` first, or use --src.');
    process.exit(1);
  }
  files = walk(dist, (p) => p.endsWith('.html'));
}

const BRACKET = /\[[^\]\n"]{1,120}\]/g;
const MARKDOWN_LINK = /\[[^\]\n"]{1,120}\]\([^) \n]+\)/g;
let found = 0;
const report = (file, where, text) => {
  found += 1;
  console.log(`${relative(site, file)}: ${where}: ${text}`);
};

for (const file of files) {
  const raw = readFileSync(file, 'utf8');

  if (file.endsWith('.json')) {
    // every string value in the data file (the "_how_to_use" note is for editors, not the page)
    JSON.stringify(JSON.parse(raw), (key, value) => {
      if (typeof value === 'string' && !key.startsWith('_')) for (const m of value.matchAll(BRACKET)) report(file, key, m[0]);
      return value;
    });
    continue;
  }

  const html = raw
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<template[\s\S]*?<\/template>/g, (t) => t.replace(/<\/?template[^>]*>/g, ' '));

  // attributes: content="[...]", alt="[...]", aria-label="[...]", data-title="[...]" and so on
  for (const tag of html.matchAll(/<[a-zA-Z][^>]*>/g)) {
    for (const attr of tag[0].matchAll(/\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      const value = attr[2] ?? attr[3] ?? '';
      for (const m of value.matchAll(BRACKET)) report(file, `${attr[1]} attribute`, m[0]);
    }
  }

  // text
  const visibleText = html
    .replace(/<[^>]+>/g, ' ')
    .replace(MARKDOWN_LINK, ' ');
  for (const m of visibleText.matchAll(BRACKET)) report(file, 'text', m[0]);
}

if (found) {
  console.error(`\n${found} placeholder(s) left. Replace each with approved text, or take its section out.`);
  process.exit(1);
}
console.log(`No placeholders left (${files.length} ${fromSource ? 'source' : 'built'} files checked).`);
