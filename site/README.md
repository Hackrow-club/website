# HackRow website (v1 frontend)

Vite multi-page site: Home, Team, Sponsors, Register. Built from `../design-flow/DESIGN-FLOW.md` and `BUILD-GUIDE.md`.

```
npm install
npm run dev            # copies logos, pattern and favicons from ../brand/kit into public/, then serves
npm run build
npm run check:content  # fails while any [bracket] placeholder is still in the built pages
```

Set `VITE_NOTIFY_ENDPOINT` in `.env` (see `.env.example`) to connect the "Get notified" form.

## Where things are

| What | Where |
|---|---|
| Header, drawer, footer (shared) | `src/partials/` (inserted at build time by `vite.config.js`) |
| Tokens (kit file, untouched) | `src/styles/hackrow-tokens.css` |
| Frame, header, rail, drawer, buttons, footer | `src/styles/base.css` |
| Hero intro (A + B) | `src/js/hero.js` |
| 3D H, built from the kit's SVG | `src/js/h3d.js` (own chunk, loaded after first paint) |
| Home scroll story | `src/js/home.js` |
| Team data (one entry per person) | `src/data/team.json` |

## Deploying to GitHub Pages

The repo root is the `website/` folder (the build reads `brand/kit/`, which sits next to `site/`). `.github/workflows/deploy.yml` builds `site/` and publishes `site/dist` on every push to `main`.

1. Push `website/` to GitHub, then Settings > Pages > Source: **GitHub Actions**.
2. Settings > Secrets and variables > Actions > Variables: add `VITE_API_BASE` (the Firebase functions URL).
3. Base path is automatic: `/<repo>/` for a project site, `/` for a custom domain. For a custom domain, put a `CNAME` file (one line, e.g. `hackrow.club`) in `site/public/`.

To test the Pages build locally: `VITE_BASE=/repo-name/ npm run build && npm run preview`.

## Left out on purpose (rules in BUILD-GUIDE.md section 2)

- Disc wheel on Home (6.5): waits for real team photos.
- FAQ on Register (9.3): waits for approved answers.
- Sponsor wall (8.4): waits for signed sponsors.
- `public/og.png`: export `06-templates/link-preview-1200x630.pdf` to PNG and save it there.

## Replacing placeholders

Every `[bracket]` is a placeholder. Replace it with approved text, or hide its section, then run `npm run check:content`.
