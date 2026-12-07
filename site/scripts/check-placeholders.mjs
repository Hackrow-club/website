// Fails if any [bracket] placeholder text is still in the built pages.
// Run after `npm run build`. Part of the "done means" list in BUILD-GUIDE.md.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) pages.push(p);
  }
})(dist);

let found = 0;
for (const file of pages) {
  const text = readFileSync(file, 'utf8')
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  for (const m of text.matchAll(/\[[^\]\n]{1,120}\]/g)) {
    found += 1;
    console.log(`${file.replace(dist, '')}: ${m[0]}`);
  }
}
if (found) {
  console.error(`\n${found} placeholder(s) left. Replace each with approved text, or hide its section.`);
  process.exit(1);
}
console.log('No placeholders left.');
