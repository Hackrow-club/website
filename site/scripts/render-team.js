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

/**
 * The home page's team: one flat list of cards, ranked into four tiers. home.js flies them in
 * round the H, tier by tier, so the order of the markup is the order of rank.
 *   tier 1  the person marked "lead" in the Leadership team (the President)
 *   tier 2  the rest of Leadership (the Vice Presidents)
 *   tier 3  each team's lead; in a team with no lead, everyone (each runs their own area)
 *   tier 4  everyone else
 * Edit team.json and the tiers follow. Within a tier, people stay in team.json order, except tier 3,
 * where the biggest teams come first (they take the places nearest the H).
 */
function hcard(p, team, tier) {
  const a = team.name.toLowerCase();
  const b = (p.role || '').toLowerCase();
  // the team's name is only worth printing when the role does not already say it
  const showTeam = tier >= 3 && !(a.includes(b) || b.includes(a));
  const mark = p.photo
    ? `<img class="hc-img" src="${esc(p.photo)}" alt="" width="56" height="56" loading="lazy">`
    : '<span class="hc-ph" aria-hidden="true"></span>';
  return `<figure class="hcard" data-tier="${tier}" data-team="${esc(team.id)}">${mark}<figcaption><b>${esc(p.name)}</b><span>${esc(
    p.role
  )}</span>${showTeam ? `<small>${esc(team.name)}</small>` : ''}</figcaption></figure>`;
}

export function renderTeamHierarchy() {
  const { teams } = JSON.parse(readFileSync(data, 'utf8'));
  const all = [];
  teams
    .filter((team) => team.people?.length)
    .forEach((team, order) => {
      const hasLead = team.people.some((p) => p.lead);
      team.people.forEach((p) => {
        let tier;
        if (team.id === 'leadership') tier = p.lead ? 1 : 2;
        else tier = !hasLead || p.lead ? 3 : 4;
        all.push({ p, team, tier, order, size: team.people.length });
      });
    });
  all.sort((x, y) => x.tier - y.tier || (x.tier === 3 ? y.size - x.size : 0) || x.order - y.order);
  // leads only: tier 4 (everyone else) is left out of the home page; the Team page lists them all
  return all
    .filter(({ tier }) => tier <= 3)
    .map(({ p, team, tier }) => hcard(p, team, tier))
    .join('\n');
}
