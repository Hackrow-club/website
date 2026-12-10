// Renders src/data/team.json to HTML at build time, so the team page is real text in the page.
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const data = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/team.json');

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function person(p) {
  const lead = p.lead ? ' lead' : '';
  // No photo yet: the branded tile (mint, cut corners, the H mark) stands in.
  const tile = p.photo
    ? `<div class="ph cut"><img src="${esc(p.photo)}" alt="" width="160" height="192" loading="lazy"></div>`
    : '<div class="ph ph--mark cut" aria-hidden="true"></div>';
  const caption = `<figcaption><b>${esc(p.name)}</b><span>${esc(p.role)}</span></figcaption>`;
  if (!p.bio) return `<figure class="person${lead}">${tile}${caption}</figure>`;
  const links = (p.links || []).map((l) => `<a href="${esc(l.href)}" rel="noopener">${esc(l.label)}</a>`).join('');
  return `<figure class="person${lead}">
    <button class="person-btn" type="button" data-bio aria-haspopup="dialog" aria-label="${esc(p.name)}, ${esc(p.role)}. Read bio">
      ${tile}${caption}
    </button>
    <template data-bio-template><h3>${esc(p.name)}</h3><p class="bio-role">${esc(p.role)}</p><p>${esc(p.bio)}</p>${
      links ? `<p class="bio-links">${links}</p>` : ''
    }</template>
  </figure>`;
}

/** `sections: false` is for the home page: the rows are not added to the page's contents list and their ids are dropped. */
export function renderTeam({ sections = true } = {}) {
  const { teams } = JSON.parse(readFileSync(data, 'utf8'));
  return teams
    .filter((team) => team.people?.length)
    .map(
      (team) => `<section class="row"${sections ? ` id="${esc(team.id)}" data-section data-title="${esc(team.name)}"` : ''} data-row>
  <div class="row-head">
    <h2 class="row-name">${esc(team.name)}</h2>
    <p class="row-hint" aria-hidden="true"><span>Swipe</span></p>
  </div>
  <div class="tiles"><div class="tiles-track">${team.people.map(person).join('')}</div></div>
</section>`
    )
    .join('\n');
}
