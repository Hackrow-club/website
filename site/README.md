# HackRow website

Vite multi-page site. Every fact and line of copy on it comes from the club's fact sheet; the look comes from `../design-flow/DESIGN-FLOW.md`, `BUILD-GUIDE.md` and the brand kit in `../brand/kit/`.

Pages: Home, About, Hackathon, Team, Sponsors, Get notified (`/register/`), Join the team, Code of conduct, Contact, Privacy, and a 404 page.

## Run it

```
npm ci
npm run dev            # copies logos, pattern and favicons from ../brand/kit into public/, then serves on localhost:5173
npm run build          # writes dist/
npm run preview        # serves dist/ on localhost:4173
npm run check:source   # fails while any [bracket] placeholder is in the pages, the partials or team.json
npm run check:content  # the same check on the built pages in dist/ (text, titles, descriptions, every attribute)
```

## Settings (`.env`, see `.env.example`)

| Name | What it does |
|---|---|
| `VITE_API_BASE` | Address of the Firebase functions in `../backend`, no trailing slash. **Leave it empty while there is no backend**: each form then opens the visitor's own email app with a message to hello@hackrow.club already written, and says so on the page. |
| `VITE_SITE_URL` | Where the site is published. Canonical links, share tags and the sitemap use it. Default `https://hackrow.club`. |
| `VITE_BASE` | Base path. `/` on a custom domain, `/<repo>/` on a GitHub Pages project site. The deploy workflow sets it. |

## Add or change a team member

Open `src/data/team.json`. One line per person, first names only:

```json
{ "name": "Parth", "role": "Lead", "lead": true },
{ "name": "Dwij", "role": "Tech" }
```

- To add someone, copy a line inside the right team's `people` list and change the name and role.
- To move or remove someone, move or delete their line. A team with nobody in it is left off the page.
- `"lead": true` draws the green bracket frame round that person.
- A photo is optional: put the file in `public/team/` and add `"photo": "/team/name.jpg"`. Without one, the branded tile shows.
- `"bio"` and `"links"` are optional too. With a bio, the tile opens a card.

The page is built from this file, so there is no HTML to edit.

## Where things are

| What | Where |
|---|---|
| Header, drawer, footer, and the `<head>` lines every page shares (fonts, icons, colour mode) | `src/partials/` (inserted at build time by `vite.config.js`) |
| The page list, the sitemap, canonical links and share tags | `vite.config.js` |
| Tokens (from the kit; fonts load from the `<head>`, not from CSS) | `src/styles/hackrow-tokens.css` |
| Frame, header, rail, drawer, buttons, footer, shared pieces (`.h-row`, `.h-steps`, `.bracket-panel`, `.consent`) | `src/styles/base.css` |
| Hero intro (A + B) | `src/js/hero.js` |
| 3D H, built from the kit's SVG | `src/js/h3d.js` (own chunk, loaded after first paint) |
| Home scroll story | `src/js/home.js` |
| Event card, used on Home and Get notified | `src/styles/event-card.css` |
| Forms: checks, backend or email | `src/js/forms.js` |
| Team data | `src/data/team.json` |
| Link preview picture (1200 x 630) | `public/og.png` |

A new page needs three things: its folder with an `index.html`, a line in the `PAGES` list in `vite.config.js`, and links in `src/partials/`. In its `<head>` it writes only its own `<title>` and `<meta name="description">`, then `<!--include:theme-script-->`; the build adds the canonical link and the share tags.

## Deploying to GitHub Pages

The repo root is the `website/` folder (the build reads `brand/kit/`, which sits next to `site/`). `.github/workflows/deploy.yml` checks for placeholders, builds `site/` and publishes `site/dist` on every push to `main`.

1. Settings > Pages > Source: **GitHub Actions**.
2. When a backend exists: Settings > Secrets and variables > Actions > Variables, add `VITE_API_BASE`. Until then leave it out.
3. Base path is automatic: `/<repo>/` for a project site, `/` for a custom domain. For a custom domain, put a `CNAME` file (one line: `hackrow.club`) in `site/public/`.

To test the Pages build locally: `VITE_BASE=/website/ npm run build && npm run preview`.

## Free tier setup (Firestore, no Cloud Functions)

The forms write to Firestore over REST and `/admin/` reads it after a Firebase sign-in. Nothing here needs the Blaze plan.

1. Firebase console: create a project, add a Firestore database, then Authentication > Sign-in method > **Email/Password**.
2. Authentication > Settings > User actions: turn **off** "Enable create (sign-up)", so only accounts you add exist.
3. Authentication > Users: add yourself and each admin.
4. Firestore: create a collection `admins` with one document per admin, **document id = that user's UID** (copy it from the Users tab). Fields can be empty.
5. Deploy the rules: `cd backend && firebase deploy --only firestore`.
6. Project settings > General: copy the project id and Web API key into GitHub Variables `VITE_FIREBASE_PROJECT_ID` and `VITE_FIREBASE_API_KEY` (and into `site/.env` for local work).
7. Authentication > Settings > Authorized domains: add your Pages domain (and `hackrow.club`).
8. Optional: in Google Cloud > APIs & Services > Credentials, restrict the API key to your site's address (HTTP referrers).

The admin page is at `/admin/`. It is not linked or in the sitemap, and it is `noindex`. What protects the data is the rules, not the hidden address.

Limits to know: there is no per-IP rate limit without functions (App Check is the free option if spam shows up). Free-tier quota is 50,000 reads and 20,000 writes a day. The admin counts use cheap aggregate queries, but opening a list reads every entry in it.

## Left out on purpose

- Disc wheel on Home: waits for real team photos.
- Sponsor tiers, the comparison table, the sponsor wall and the deck download: wait for real data from the Partnerships team.
- The registration form: comes back on `/register/` once the date is set. Until then the page collects a name and an email.
- `schools/`: kept in the repo, not built and not linked. Schools come later.

## Nothing made up

Every `[bracket]` is a placeholder and the deploy stops while one is left. Replace it with approved text, or take its section out.
