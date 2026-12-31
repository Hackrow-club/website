import { defineConfig, loadEnv } from 'vite';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTeam, renderTeamHierarchy } from './scripts/render-team.js';

const root = dirname(fileURLToPath(import.meta.url));
const partial = (name) => readFileSync(resolve(root, 'src/partials', `${name}.html`), 'utf8');

/** Every blog post is a folder with its own index.html: blog/<name>/index.html. */
const blogDir = resolve(root, 'blog');
const POSTS = existsSync(blogDir)
  ? readdirSync(blogDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(resolve(blogDir, d.name, 'index.html')))
      .map((d) => d.name)
      .sort()
  : [];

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
  ['blog', 'blog'],
  ...POSTS.map((name) => [`blog-${name}`, `blog/${name}`]),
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
  'HackRow is new and has not run an event yet. The first hackathon is being planned. Entry: To be announced. Its date, city and format are to be announced.',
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
  blog: 'Blog',
};
const PAGE_TYPES = { about: 'AboutPage', contact: 'ContactPage', blog: 'CollectionPage' };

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

/** Question and answer pairs from a blog post's own FAQ section (each question is an h3, each answer the paragraph after it). */
function blogFaqItems(html) {
  const block = (html.match(/<section class="faq-block"[\s\S]*?<\/section>/) || [''])[0];
  return [...block.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map(([, question, answer]) => ({
    '@type': 'Question',
    name: plainText(question),
    acceptedAnswer: { '@type': 'Answer', text: plainText(answer) },
  }));
}

function structuredData({ html, siteUrl, url, title, description }) {
  const org = `${siteUrl}/#organization`;
  const site = `${siteUrl}/#website`;
  const parts = url.slice(siteUrl.length).replace(/^\/+|\/+$/g, '').split('/');
  const slug = parts[0];
  const isPost = slug === 'blog' && parts.length > 1; // blog/<name>/ is a post, blog/ is the list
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

  const heading = plainText((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '') || pageName;
  if (slug) {
    page.breadcrumb = { '@id': `${url}#breadcrumb` };
    const trail = isPost
      ? [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: CRUMBS.blog, item: `${siteUrl}/blog/` },
          { '@type': 'ListItem', position: 3, name: heading, item: url },
        ]
      : [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: CRUMBS[slug] || pageName, item: url },
        ];
    graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: trail });
  }

  if (isPost) {
    // the post says who wrote it and when in its own <meta> tags, so the structured data cannot drift from the page
    const meta = (name, attr = 'name') => decode((html.match(new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`)) || [])[1] || '');
    const published = meta('article:published_time', 'property');
    const text = plainText((html.match(/<article[\s\S]*?<\/article>/) || [''])[0]);
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      mainEntityOfPage: { '@id': `${url}#webpage` },
      url,
      headline: heading,
      description: decode(description),
      image: [`${siteUrl}/og.png`],
      datePublished: published,
      dateModified: meta('article:modified_time', 'property') || published,
      author: { '@type': 'Person', name: meta('author') },
      publisher: { '@id': org },
      isPartOf: { '@id': site },
      articleSection: meta('article:section', 'property'),
      inLanguage: 'en',
      wordCount: text.split(' ').length,
    });
  } else if (slug === 'blog') {
    // the list of guides on the blog page
    const posts = [...html.matchAll(/<a class="post-card[^"]*" href="[^"]*?\/blog\/([a-z0-9-]+)\/"[\s\S]*?<h2>([\s\S]*?)<\/h2>/g)];
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}#posts`,
      itemListElement: posts.map(([, name, heading2], i) => ({ '@type': 'ListItem', position: i + 1, url: `${siteUrl}/blog/${name}/`, name: plainText(heading2) })),
    });
  }

  const faq = isPost ? blogFaqItems(html) : faqItems(html);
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
    const isPost = /^\/blog\/[^/]+\/(index\.html)?$/.test(path);
    const tags = [
      `<link rel="canonical" href="${url}">`,
      `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`,
      `<meta property="og:site_name" content="HackRow">`,
      `<meta property="og:locale" content="en">`,
      `<meta property="og:type" content="${isPost ? 'article' : 'website'}">`,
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
      const PRIORITY = { '': '1.0', hackathon: '0.9', about: '0.8', register: '0.8', schools: '0.6', join: '0.7', sponsors: '0.7', team: '0.6', contact: '0.5', conduct: '0.3', privacy: '0.3', blog: '0.7' };
      // a blog post is dated by its own publish (or update) date, every other page by today
      const pageLastmod = (dir) => {
        if (!dir.startsWith('blog/')) return lastmod;
        const page = readFileSync(resolve(root, dir, 'index.html'), 'utf8');
        const found = page.match(/property="article:modified_time"\s+content="([^"]*)"/) || page.match(/property="article:published_time"\s+content="([^"]*)"/);
        return found ? found[1] : lastmod;
      };
      const urls = PAGES.map(
        ([, dir]) =>
          `  <url>\n    <loc>${siteUrl}/${dir ? `${dir}/` : ''}</loc>\n    <lastmod>${pageLastmod(dir)}</lastmod>\n    <priority>${PRIORITY[dir] ?? (dir.startsWith('blog/') ? '0.6' : '0.5')}</priority>\n  </url>`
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
      const isBlogPost = ([, d]) => d.startsWith('blog/');
      const core = PAGES.filter((p) => !OPTIONAL.has(p[1]) && !isBlogPost(p)).map(entry).join('\n');
      const blogPosts = PAGES.filter(isBlogPost).map(entry).join('\n');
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
          (blogPosts ? `## Blog posts\n\n${blogPosts}\n\n` : '') +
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
          // sponsor-deck/ goes to sponsors by link, so it is kept out of PAGES the same way (also noindex).
          sponsorDeck: resolve(root, 'sponsor-deck/index.html'),
          // tshirt/ goes to T-shirt sponsors by link, handled the same way.
          tshirt: resolve(root, 'tshirt/index.html'),
          // blog/ and every blog post (blog/<name>/) are in PAGES above, so they are in the sitemap and llms.txt.
          // schools/ is built like every other page (it is in PAGES above).
        },
      },
    },
  };
});
