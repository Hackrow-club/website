import { defineConfig, loadEnv } from 'vite';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTeam, renderTeamHierarchy } from './scripts/render-team.js';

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
  ['schools', 'schools'],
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

/** The home page's own description, reused as the club's description in structured data and llms.txt. */
const metaOf = (html) => ({
  title: (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '',
  description: (html.match(/<meta\s+name="description"\s+content="([^"]*)"/) || [])[1] || '',
});
const homeDescription = metaOf(readFileSync(resolve(root, 'index.html'), 'utf8')).description;

/**
 * Structured data (JSON-LD) for search engines and AI answer engines.
 * It is built from what each page already says (its title, its description and, on the
 * hackathon page, its FAQ), so it can never drift from the visible text.
 */
const CLUB_EMAIL = 'hello@hackrow.club';
const CLUB_SOCIAL = [
  'https://instagram.com/hackrow.club',
  'https://linkedin.com/company/hackrow',
  'https://x.com/hackrowclub',
  'https://youtube.com/@hackrow-club',
];
/** Plain facts for llms.txt. Keep them in step with the About and Hackathon pages when those change. */
const CLUB_FACTS = [
  'HackRow is a hackathon club run by students. It is open to students in school or college.',
  'HackRow is new and has not run an event yet. The first hackathon is being planned and will be free to enter. Its date, city and format are to be announced.',
  'A Chairman and a Vice Chairman lead the club. The work is shared between six departments: Partnerships and Outreach, Finance, Programs, Technology, Design and Marketing.',
  'Students run every part of the club. HackRow is recruiting team members: students, undergraduates included, who can give 3 or more hours a week.',
];
const CRUMBS = {
  about: 'About',
  hackathon: 'Hackathon',
  team: 'Team',
  sponsors: 'Sponsors',
  register: 'Get notified',
  schools: 'Schools',
  join: 'Join the team',
  conduct: 'Code of conduct',
  contact: 'Contact',
  privacy: 'Privacy',
};
const PAGE_TYPES = { about: 'AboutPage', contact: 'ContactPage' };

const decode = (s = '') =>
  String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const plainText = (s = '') => decode(String(s).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

/** Question and answer pairs from the accordion markup on the hackathon page. */
function faqItems(html) {
  const items = [];
  for (const [, id, question] of html.matchAll(/<button[^>]*\saria-controls="(a\d+)"[^>]*>([\s\S]*?)<span class="faq-sign"/g)) {
    const answer = html.match(
      new RegExp(`<div class="faq-a" id="${id}"[^>]*>\\s*<div class="faq-a-in">([\\s\\S]*?)</div>\\s*</div>`)
    );
    if (answer) {
      items.push({
        '@type': 'Question',
        name: plainText(question),
        acceptedAnswer: { '@type': 'Answer', text: plainText(answer[1]) },
      });
    }
  }
  return items;
}

function structuredData({ html, siteUrl, url, title, description }) {
  const org = `${siteUrl}/#organization`;
  const site = `${siteUrl}/#website`;
  const slug = url.slice(siteUrl.length).replace(/^\/+|\/+$/g, '').split('/')[0];
  const pageName = decode(title);

  const graph = [
    {
      '@type': 'Organization',
      '@id': org,
      name: 'HackRow',
      url: `${siteUrl}/`,
      description: decode(homeDescription),
      logo: { '@type': 'ImageObject', url: `${siteUrl}/icon-512.png`, width: 512, height: 512 },
      image: `${siteUrl}/og.png`,
      email: CLUB_EMAIL,
      contactPoint: { '@type': 'ContactPoint', email: CLUB_EMAIL, contactType: 'general enquiries', availableLanguage: 'en' },
      sameAs: CLUB_SOCIAL,
    },
    {
      '@type': 'WebSite',
      '@id': site,
      url: `${siteUrl}/`,
      name: 'HackRow',
      inLanguage: 'en',
      publisher: { '@id': org },
    },
  ];

  const page = {
    '@type': PAGE_TYPES[slug] || 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: pageName,
    description: decode(description),
    inLanguage: 'en',
    isPartOf: { '@id': site },
    about: { '@id': org },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${siteUrl}/og.png`, width: 1200, height: 630 },
  };
  graph.push(page);

  if (slug) {
    page.breadcrumb = { '@id': `${url}#breadcrumb` };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: CRUMBS[slug] || pageName, item: url },
      ],
    });
  }

  const faq = faqItems(html);
  if (faq.length) {
    graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, url, isPartOf: { '@id': `${url}#webpage` }, mainEntity: faq });
  }

  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

/**
 * Tiny build-time includes, so the header, drawer and footer live in one place.
 *   <!--include:header page=team-->   inserts src/partials/header.html
 *   {{cur:team}} inside a partial becomes aria-current="page" on that page
 *   <!--team-rows-->                  renders src/data/team.json
 *   <!--team-hier-->                 the home page's ranked team cards (see renderTeamHierarchy)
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
      `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`,
      `<meta property="og:site_name" content="HackRow">`,
      `<meta property="og:locale" content="en">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:title" content="${escAttr(title)}">`,
      `<meta property="og:description" content="${description}">`,
      `<meta property="og:image" content="${siteUrl}/og.png">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta property="og:image:type" content="image/png">`,
      `<meta property="og:image:alt" content="HackRow. A hackathon club run by students, open to students.">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:site" content="@hackrowclub">`,
      `<meta name="twitter:title" content="${escAttr(title)}">`,
      `<meta name="twitter:description" content="${description}">`,
      `<meta name="twitter:image" content="${siteUrl}/og.png">`,
      `<meta name="twitter:image:alt" content="HackRow. A hackathon club run by students, open to students.">`,
    ].join('\n  ');
    const ld = structuredData({ html, siteUrl, url, title, description });
    return html
      .replace(/\s*<meta\s+(?:property="og:|name="twitter:|name="robots")[^>]*>/g, '')
      .replace(/\s*<link\s+rel="canonical"[^>]*>/g, '')
      .replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
      .replace('</head>', () => `  ${tags}\n  ${ld}\n</head>`);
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
          .replace('<!--team-hier-->', () => renderTeamHierarchy())
          .replace(/(<a\b[^>]*?\shref=")\/(?!\/)/g, `$1${base}`);
        return shareTags(out, ctx.path);
      },
    },
    generateBundle() {
      const lastmod = new Date().toISOString().slice(0, 10);
      const PRIORITY = { '': '1.0', hackathon: '0.9', about: '0.8', register: '0.8', schools: '0.6', join: '0.7', sponsors: '0.7', team: '0.6', contact: '0.5', conduct: '0.3', privacy: '0.3' };
      const urls = PAGES.map(
        ([, dir]) =>
          `  <url>\n    <loc>${siteUrl}/${dir ? `${dir}/` : ''}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${PRIORITY[dir] ?? '0.5'}</priority>\n  </url>`
      ).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
      // Search engines and AI assistants are welcome. The named agents are the main AI search and
      // answer crawlers; delete a line here if the club ever wants to opt one out.
      const aiAgents = [
        'GPTBot',
        'OAI-SearchBot',
        'ChatGPT-User',
        'ClaudeBot',
        'Claude-SearchBot',
        'Claude-User',
        'PerplexityBot',
        'Perplexity-User',
        'Google-Extended',
        'Applebot-Extended',
      ];
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source:
          `User-agent: *\nAllow: /\n\n` +
          `${aiAgents.map((a) => `User-agent: ${a}`).join('\n')}\nAllow: /\n\n` +
          `Sitemap: ${siteUrl}/sitemap.xml\n`,
      });

      // llms.txt: a plain-text map of the site for AI assistants, written from each page's own title and description.
      const OPTIONAL = new Set(['conduct', 'privacy']);
      const entry = ([, dir]) => {
        const { title, description } = metaOf(readFileSync(resolve(root, dir, 'index.html'), 'utf8'));
        return `- [${decode(title)}](${siteUrl}/${dir ? `${dir}/` : ''}): ${decode(description)}`;
      };
      const core = PAGES.filter(([, d]) => !OPTIONAL.has(d)).map(entry).join('\n');
      const optional = PAGES.filter(([, d]) => OPTIONAL.has(d)).map(entry).join('\n');
      const facts = CLUB_FACTS.map((f) => `- ${f}`).join('\n');
      // the hackathon page's own questions and answers, so they cannot drift from the page
      const hackathonFile = resolve(root, 'hackathon/index.html');
      const faq = existsSync(hackathonFile)
        ? faqItems(readFileSync(hackathonFile, 'utf8'))
            .map((q) => `- **${q.name}** ${q.acceptedAnswer.text}`)
            .join('\n')
        : '';
      const social = CLUB_SOCIAL.map((u) => `- ${u}`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source:
          `# HackRow\n\n> ${decode(homeDescription)}\n\n` +
          `## Key facts\n\n${facts}\n\n` +
          `## Pages\n\n${core}\n\n` +
          (faq ? `## Questions and answers\n\n${faq}\n\n` : '') +
          `## Contact\n\n- Email: ${CLUB_EMAIL}\n${social}\n\n` +
          `## Optional\n\n${optional}\n`,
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
          // blog/ is built the same way: not in PAGES (so not in the sitemap or llms.txt), linked from nowhere on the site,
          // noindex, and reached from the admin page, where its posts are written.
          ...(existsSync(resolve(root, 'blog/index.html')) ? { blog: resolve(root, 'blog/index.html') } : {}),
          // schools/ is built like every other page (it is in PAGES above).
        },
      },
    },
  };
});
