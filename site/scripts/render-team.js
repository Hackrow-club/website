// Renders src/data/team.json to HTML at build time, so the team page is real text in the page.
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const data = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/team.json');

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function person(p, i, team) {
  const lead = i === 0 ? ' lead' : '';
  const photo = p.photo
    ? `<img src="${esc(p.photo)}" alt="" width="160" height="192" loading="lazy">`
    : '[photo]';
  const caption = `<figcaption><b>${esc(p.name)}</b><span>${esc(p.role)}</span></figcaption>`;
  if (p.placeholder || !p.bio) {
    return `<figure class="person${lead}"><div class="ph cut">${photo}</div>${caption}</figure>`;
  }
  const links = (p.links || []).map((l) => `<a href="${esc(l.href)}" rel="noopener">${esc(l.label)}</a>`).join('');
  return `<figure class="person${lead}">
    <button class="person-btn" type="button" data-bio aria-haspopup="dialog" aria-label="${esc(p.name)}, ${esc(p.role)}. Read bio">
      <div class="ph cut">${photo}</div>${caption}
    </button>
    <template data-bio-template><h3>${esc(p.name)}</h3><p class="bio-role">${esc(p.role)}</p><p>${esc(p.bio)}</p>${
      links ? `<p class="bio-links">${links}</p>` : ''
    }</template>
  </figure>`;
}

export function renderTeam() {
  const { teams } = JSON.parse(readFileSync(data, 'utf8'));
  return teams
    .map((team) => {
      const people =
        team.people ||
        Array.from({ length: team.placeholders || 0 }, (_, i) => ({
          name: '[Name]',
          role: i === 0 ? '[Lead]' : '[Role]',
          placeholder: true,
        }));
      if (!people.length) return '';
      return `<section class="row" id="${esc(team.id)}" data-row data-section data-title="${esc(team.name)}">
  <h2 class="row-name">${esc(team.name)}</h2>
  <div class="tiles"><div class="tiles-track">${people.map((p, i) => person(p, i, team)).join('')}</div></div>
</section>`;
    })
    .join('\n');
}
