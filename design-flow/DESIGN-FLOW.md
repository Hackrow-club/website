# HackRow website: design flow

**Start here.** This document says what hackrow.club looks like and how it moves, page by page, so the site can be built from it. It is a design reference, not code.

- **Status:** approved by Rishabh on 6 Dec 2026, with the A + B hero (section 5) and the styleframes. Read `BUILD-GUIDE.md` next: it says what is done and what to build, in order.
- **Built by:** Parth (lead) and Dwij on the frontend. Shubhra and Dheyay on the backend (registration, event listings, admin).
- **Brand:** everything follows the HackRow brand kit in `../../brand/kit/`. Read its `README.md` and `HackRow-brand-guidelines.pdf` first. If this document and the kit disagree, the kit wins.
- **Pictures:** `references/` has one board per reference site. Each element has an ID (O2, N6, H8…), and this document uses those IDs. `styleframes/` holds the approved still designs (PNG, with their HTML in `styleframes/src/`). `hero-preview/index.html` is a working prototype of the hero and the 3D H: open it in a browser.
- **Text in [square brackets] is a placeholder.** The Content team writes the real words, and Rishabh approves them. Never fill a gap with made-up numbers, quotes, photos or logos. No stock photos, no template data.

---

## 1. What the site must do

1. **Say what HackRow is.** This is the main job of the home page.
2. Send people on to **Register** and to **Sponsor us**. Both are clear buttons on every page, and neither takes over the home page.
3. **Show the team.**
4. Be light by default, feel premium and smooth, and use one 3D object well, rather than many.

---

## 2. What we take from each reference

Rishabh picked these. The IDs match the boards in `references/`.

| From | Element | Where it goes on HackRow |
|---|---|---|
| **E-Summit** (boards 5 and 7) | **The intro** (E1a, E3a, E3b). On load, a streak of light sweeps across the screen, then the title, the sponsor logos and the Register and Login buttons appear. On scroll, the title dims and big lines of text come in one at a time (E3). | Home intro. The amber bar of the H is our streak (section 6.1). The one-line-at-a-time statements become section 6.2. |
| **Celesta** (board 3) | **The team section** (C4): the team set out on a grid, with lines linking people. Rishabh liked the idea, not the planets. | The team page uses rows instead of planets: each team is one row of people, linked by brackets (section 7). |
| **Editorial New** (board 4) | **The structure.** A hairline grid frames the whole page. A slim top bar has an "Invert colours" switch. A left side rail opens a chapter drawer (N2). | Site-wide frame, header and navigation (section 4.4). |
| | N1: a small printed page tilts, grows and lands flat to become the site. | Hero option C (section 5). |
| | N3: a giant number with outlined copies of it behind. | The event date block (6.4). |
| | N4: a grid of small items, with a big circle showing the item under the cursor. | The sponsor page's "what you get" grid (8.3). |
| | N6: sections meet on a diagonal cut, not a straight edge. | Every change between a light and a dark section. It matches the cut corners in our logo and kit. |
| | N8: the page ends on one giant letter filling the screen. | Footer: a giant H mark cropped off the edge (6.7), which is already in the brand guidelines. |
| | N9: a round starburst sticker on top of a headline. | One amber "Register" sticker on the event block (6.4). Amber is used once. |
| | N10: pictures whose lower edge smears into vertical streaks. | Later, only when we have real event photos. Not in v1. |
| **Hack the North** (boards 6 and 7) | H9, the disc wheel on the right: eight discs with photos on them, set round a wheel mostly off the right edge, which turns as you scroll. | Home "Who runs HackRow" (6.5), with real team photos. |
| | H3: one card stays in place while its text and picture change for each point. | Not used. Oryzo's turning object (O2) does this job better with our 3D H. |
| | H7: a "Sponsor a special weekend" panel with a photo and one button. | Home sponsor call (6.6) and the sponsor page top (8.1). |
| | H8: a sponsor wall in tiers, where the biggest sponsor gets the widest box. | Sponsor page (8.4), only once sponsors have signed. |
| | H10: the FAQ, a two-column list of coloured cards that open in place. H11: the footer shows every organiser as a small photo, in rows. | FAQ structure on the register page (9.3). The rows of faces back up our team page idea. |
| **Oryzo** (oryzo.ai itself, board 1) | **The whole feel:** one object, smooth scrolling, calm pacing. | The whole site. |
| | O1: the object first appears as a line drawing with guide handles, then turns into the solid object. | Hero option A (section 5). |
| | O2/O3: the object sits in the centre and turns as you scroll, while short lines of text swap left and right. | Home "What HackRow is" (6.3). |
| | O5: a giant word across the screen, with the object passing in front of it. | Home 6.3, the last beat. |
| | O7: a card grows until it fills the screen and becomes the next scene. | The event card opening into the event block (6.4). |
| | O6: a photo rail (one big card, the rest sliding sideways). | Later, for event photos. Not in v1. |
| | O8: the line drawing becomes a letter of a giant wordmark, which then shrinks onto the object. | End of hero option A: the drawn H becomes the H of the full logo (6.1). |
| | O9: the page fades from dark to light in place as you scroll. | Leaving the ink statements section (6.2 into 6.3), as well as the diagonal cuts. |
| | O11/O12: tabs switch between three versions while the object changes, then a plain comparison table. | Sponsor tiers (8.4). |
| | O10: a train of wide cards moving sideways. | Later, for past events. Not in v1. |

**Dropped:** Global AI Community (Rishabh: not needed; board 2 is kept only for the record, nothing on it is used). Celesta's planets and space look. E-Summit's orange glow on black, its ticker strips and its side "Passes" tab. Oryzo's dark brown scenes.

---

## 3. Sitemap

**Now (v1)**

```
hackrow.club
├── /            Home: what HackRow is, the first event, the team, sponsor call
├── /team        Team: every team as a row of people
├── /sponsors    Sponsor us: why, what you get, contact
└── /register    The first hackathon: details, "get notified" now, the registration form later
```

**Later** (not designed here): event listings, school registration, admin. The backend team owns these.

Every page has the same header, side rail and footer.

---

## 4. The look

### 4.1 Colours (from the kit, `03-colours-and-fonts/hackrow-tokens.css`)

| Name | Hex | Use on the site |
|---|---|---|
| Paper | #FBFBF7 | Default background |
| Ink | #11261E | Text, hairlines, dark sections, the dark mode background |
| Green | #13805A | Buttons, links, the 3D H's brackets, large green blocks |
| Mint | #DDF1E6 | Soft panels, tags, form fields, the pattern area |
| Amber | #F2B33D | The bar inside the H (logo and 3D H) is part of the mark and doesn't count. Beyond that, **one amber highlight per page**: on home and register it is the Register sticker on the event card. Never text on a light background. |
| Muted | #3A4A43 | Secondary text on paper |

Contrast is already measured in the tokens file. Ink on paper is 15.3 and white on green is 4.9. Mint on green is headlines only (24 px and up). Amber on paper is never used for text.

### 4.2 Light and dark

- **The site opens light.** It is never all-dark by default.
- One or two sections per page are **ink** (dark), for rhythm. They meet the light sections on a diagonal cut (N6).
- An **"Invert colours" switch** in the header turns the whole site dark: paper and ink swap, while green and amber stay. Remember the choice in `localStorage`, and respect `prefers-color-scheme` on the first visit.

### 4.3 Type (from the kit)

- **Tektur 700/800** for headlines, numbers and short labels, in sentence case.
- **Onest 400 to 600** for everything else: body, buttons, captions.
- Body text is 16 px or more, captions 13 px, and nothing goes below 12 px.
- Line height is 1.1 for display, 1.2 to 1.3 for headings and 1.5 to 1.6 for body. Lines are 60 to 75 characters long.
- Headings of 24 px and up get letter-spacing of −0.01 em.
- No other fonts, ever. Never retype the logo in a font: use the SVG files.

### 4.4 Frame, grid and shapes

- **Hairline grid frame (from Editorial New):** 1 px ink lines at 12% opacity mark the page edges, the side rail and the column lines. The grid shows, like a technical drawing.
- **Side rail (desktop):** 48 px wide on the left, holding a menu icon and the words "Contents" written vertically. Clicking it opens a drawer listing the page's sections by name (no numbers); a small green H mark sits beside the section you are on.
- **Header:** 56 px tall. Logo on the left (`hackrow-logo.svg`). Links: About, Team, Sponsors. On the right, the "Invert colours" switch and a green **Register** button.
- **Cut corners:** panels, cards and buttons are cut at the top left and bottom right (`clip-path`, cut size 12 px on buttons and 24 to 28 px on panels). This is the kit's shape; there are no rounded cards.
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64, 96 px only.
- **Pattern:** bracket rows (`04-pattern/`) as the background of a few chosen areas. Rishabh is fine with more than one per site. Text always sits on a solid panel, never straight on the pattern. Tile sizes stay whole pixels (528 × 304 or 264 × 152).

---

## 5. Hero concept

**Chosen (6 Dec): A + B merged.** Open `hero-preview/index.html` in a browser and press **A + B** to see it play. In order:

1. **The field (from B).** The screen fills with rows of small pale-mint H marks, fading in from the centre outwards (about 0.9 s).
2. **The row lights up (from B).** A light runs along the middle row from the left: each mark turns green with an amber bar, then fades back (0.07 s per mark, last 12 marks). It stops on the centre mark, which stays lit.
3. **The drawing (from A).** The centre mark grows and fades out, and the field dims to 35%. The big H is drawn in its place: guide lines, ink outlines, square handles.
4. **Built (from A).** The amber bar streaks in from the left and locks between the brackets, and the H fills green with a small pulse.
5. **The name (shared ending).** ACKROW slides out beside the H, the logo re-centres, and the one line and the two buttons come in. The dimmed field stays behind as the hero's background.

The whole intro takes about 5 seconds. With reduced motion turned on, the finished logo shows over the dimmed field, with no movement. Hero A and Hero B stay in the preview only for comparison. The three original options are below, for the record.

### The three original options

All three use the same 3D object: **the H mark from the logo, ]-[, built in 3D.** It has two green brackets and an amber bar, and is extruded so it has depth, like a thick cut-out. Rishabh picks one.

**A. Drawn, then built (recommended).** The page opens on paper with the hairline grid. The H appears as a construction drawing: thin ink outlines, guide lines and small square handles (from Oryzo O1). The amber bar then sweeps in from the left edge as a streak of light, the way E-Summit's intro does, and locks between the brackets. The outlines fill in, and the H gains depth and turns slightly to show it is solid 3D. Then, like Oryzo O8, the rest of the logo (ACKROW) slides out beside it, so the drawing becomes the full HackRow logo. The logo is the kit's SVG, never retyped text. The Register and Sponsor buttons fade in underneath. When you scroll, the H stays in the centre and turns.
*Why:* it carries both intros Rishabh picked, it says "we build things", and it uses only our own shapes. *Weakness:* it is the most work of the three: about two days for the draw-on and the hand-off to 3D.

**B. The row lights up.** A full-width row of small H marks, like the pattern, stretches across the screen. A streak runs along the row, lighting one H amber. That H lifts out of the row, grows and turns into the 3D hero.
*Why:* it acts out the name. *Weakness:* the pattern and the logo do the same job, so it can feel repetitive.

**C. The printed page.** A small HackRow poster lies tilted on the paper, and on scroll it turns, grows and lands flat to become the site (Editorial New N1). The 3D H then rises off the poster.
*Why:* it is the most editorial of the three. *Weakness:* it is two ideas in a row, and the poster needs real design content we don't have yet.

---

## 6. Home page, section by section

The 3D H is the only 3D on the page. It lives in one fixed canvas behind the content and moves between sections.

### 6.1 Intro and hero (E-Summit intro + Oryzo O1)

- **On screen:** paper, the grid frame and the hero animation (option A unless Rishabh picks another). Underneath: the full logo, one line saying what HackRow is ([one line, Content team]), and two buttons: **Register** (green) and **Sponsor us** (ink outline).
- **On load:** the hero plays once, about 2.4 s in total (motion spec, section 10). It can be skipped by scrolling.
- **On scroll:** the logo and the buttons fade up and out. The H stays in the centre and starts to turn.

### 6.2 Statements, one at a time (E-Summit E3), ink section

- **On screen:** an ink section with a diagonal top edge. Three short statements about the club appear one at a time, in large Tektur, centred: [statement 1], [statement 2], [statement 3]. The Content team writes them, and Rishabh approves them.
- **Leaving it (Oryzo O9):** after the last statement, the ink background fades to paper in place, and the next section begins on paper.
- **On scroll:** the section stays in place for about three screen-heights of scrolling. Each statement fades and rises in (opacity 0 → 1, 24 px → 0), holds, then dims to 20% as the next one arrives. The H sits small and still behind the text at 30% opacity.

### 6.3 What HackRow is (Oryzo O2, O3, O5)

- **On screen:** back to paper. The 3D H is large in the centre. Short text blocks swap sides: a heading and 2 lines on the left, then on the right, then on the left. There are 3 beats: [what we run], [who it's for], [how to take part]. No numbers unless they are real.
- **On scroll:** the H turns about 120° per beat and tilts a little, so you see its depth. Each text block fades in as the last one fades out.
- **Last beat (O5):** one giant word in Tektur fills the width ([one word]). The H passes in front of it, then shrinks and moves into the event card below.

### 6.4 The first hackathon (Oryzo O7 + Editorial New N3)

- **On screen:** a mint card with cut corners: "[Event name]", "[date]", "[city]" (from the members' poll), "[venue]", "In person", and a Register button. One amber round sticker sits on the card's corner reading "Register" (the page's amber moment, after the H's bar).
- **On scroll:** the card grows until it fills the screen (O7). Inside, the date is set as a giant Tektur number, with two outlined copies of it offset behind (N3).
- **If the date is not fixed yet:** show "[month]" or "Date soon", never a made-up date.

### 6.5 Who runs HackRow (Hack the North disc wheel)

- **On screen:** text on the left: "[heading]", one line, and a "Meet the team" link to /team. On the right, the disc wheel: up to 8 round discs, each holding a team member's real photo, with name and role on hover. They are arranged round a wheel whose centre is off the right edge.
- **On scroll:** the wheel turns slowly (about 90° across the section), so discs roll up and away. On hover, a disc lifts to scale 1.05 and shows the name.
- **Photos:** only real photos from the team's bios form (Raanesh, Content). Until they arrive, leave this section out. Do not use placeholder faces.

### 6.6 Sponsor call (Hack the North H7), ink section, diagonal cut

- **On screen:** an ink panel. Heading "[Sponsor the first HackRow]", 2 lines on why ([Content/Partnerships team]), a **Sponsor us** button to /sponsors, and the email hello@hackrow.club. Behind the panel, the ink bracket-rows pattern fills the section's outer area. The text stays on the solid panel.
- **On scroll:** the panel rises in once (fade and 24 px).

### 6.7 Footer (Editorial New N8)

- **On screen:** paper. Link columns (Pages, Contact, Social: [handles]), hello@hackrow.club, the "Invert colours" switch again, and © HackRow [year]. A giant H mark (`hackrow-icon-mark.svg`) fills the bottom, cropped off the bottom and right edges.
- **On scroll:** the giant H rises 10% as the footer comes in.

---

## 7. Team page (Celesta C4, rebuilt as rows)

The idea: **HackRow is rows.** Each team is a row, like a line of code or a row in the pattern.

- **Top:** a heading, "[Team heading]", and one line.
- **Rows:** one row per team (Outreach, Operations, Design, Tech, Programs, Content, Partnerships, plus the leadership row). Each row has the team name on the left in Tektur and the people as tiles in a line.
- **A person tile:** a portrait (a rectangle with cut corners; the round discs are only for the home disc wheel), their name in Onest 600 and their role. The lead's tile has a green bracket frame ]  [ around it. Thin hairlines link each tile back to its row's lead, which is the Celesta "lines between people" idea in our grid style.
- **On scroll:** rows slide in from the right, one after another (80 ms apart). A row with more people than fit scrolls sideways as you scroll down.
- **On click or tap:** the tile grows into a card with their bio (from the bios form) and links. Escape or a tap outside closes it.
- **Data:** names, roles, photos and bios come only from the team's own bios form. Anyone who has not sent theirs is left off until they do.

---

## 8. Sponsors page

1. **Top (H7):** an ink section with "[Sponsor HackRow]", 2 lines and two buttons: **Email us** (mailto:hello@hackrow.club) and **[Download the sponsor deck]**, made from `06-templates/sponsor-deck-1920x1080.pdf` once it is filled in.
2. **Why sponsor:** 3 short blocks from the sponsor deck's "Why sponsor" page (Partnerships team). No audience numbers until they are real.
3. **What you get (Editorial New N4):** a grid of small items (logo on the site, booth, talk, prizes; whatever the deck says). Hovering one shows it large in a big circle at the side, with a line of detail. On mobile this becomes a plain list.
4. **Tiers (Oryzo O11/O12) and wall (H8):** tabs for each tier ([tier names]). Switching a tab swaps a flat drawing of the H mark stacked one, two or three layers deep, so a bigger tier is a taller stack, plus 3 lines on what the tier includes. Under the tabs is a plain comparison table, from the deck. The sponsor wall, where the biggest tier gets the widest box, appears only once sponsors have signed. Leave it out until then.
5. **Contact:** hello@hackrow.club, plus the footer.

---

## 9. Register page

1. **Event block:** the same mint card as home 6.4, open. It shows "[Event name]", "[date]", "[city]", "[venue]", "In person", and who can take part ([eligibility, Programs team]).
2. **Before registration opens:** a "Get notified" form with name and email, posted to the backend (Shubhra and Dheyay). It gives a clear success message and inline errors.
3. **FAQ (from Hack the North's FAQ):** two columns of cards that open in place, one open at a time. Only questions with approved answers go in. If there are none yet, leave the FAQ out.
4. **After registration opens:** the backend team's registration form replaces "Get notified". Same look: mint fields, ink labels, a green submit button.

---

## 10. Motion spec

**Tools:** GSAP with ScrollTrigger for everything tied to scroll, and Lenis for smooth scrolling (the Oryzo feel). Use one Lenis instance, synced to ScrollTrigger.

**Rules:** animate only `transform` and `opacity`. Never `transition: all`. Entrances ease out; things moving on screen ease in and out; never linear (except scroll-scrubbed motion) and never ease-in. Exits are faster than entrances.

| What | Trigger | Duration | Easing | Notes |
|---|---|---|---|---|
| Lenis smooth scroll | Always | `lerp: 0.1` | (Lenis) | Off for reduced motion |
| Hero draw-on (option A): outlines draw | Page load | 900 ms | `power2.out` | SVG `stroke-dashoffset`. The kit's mark is filled shapes, so make an outline (stroke-only) copy of `hackrow-icon-mark.svg` for this |
| Hero: amber bar streak sweeps in | After draw-on | 600 ms | `expo.out` | Motion blur done as a stretched gradient, about 2× its width while moving |
| Hero: H fills and gains depth | After streak | 600 ms | `power3.out` | Cross-fade from the SVG to the WebGL H |
| Hero: logo, line and buttons in | After fill, 60 ms stagger | 400 ms | `power2.out` | Opacity 0 → 1, y 16 → 0 |
| Statements (6.2) | Pinned, scrubbed over 300vh | Scrubbed | `scrub: 0.6` | Each line: in, hold, dim to 0.2 |
| H turns (6.3) | Scrubbed across the section | Scrubbed | `scrub: 0.8` | About 120° per beat, tilt ±12° |
| Text swaps left and right (6.3) | Each beat's start | 450 ms in, 300 ms out | `power2.out` | Opacity and y 24 px |
| Card grows to full screen (6.4) | Scrubbed over 100vh | Scrubbed | `scrub: 0.6` | Use `clip-path: inset()` or a scale transform, not width and height |
| Disc wheel (6.5) | Scrubbed across the section | Scrubbed | `scrub: 1` | Rotate the wheel about 90° |
| Section reveal (panels, rows) | Top of element at 80% of viewport | 500 ms | `power2.out` | Once only. Not on every block: titles and key panels only |
| Team rows slide in | As above, 80 ms stagger | 500 ms | `power2.out` | x 48 → 0 |
| Side drawer | Click | 300 ms in, 180 ms out | `power2.out` both ways | Focus moves into the drawer; Escape closes |
| Invert colours | Click | 250 ms | `ease-out` | Colour change on `:root` tokens |
| Buttons | Hover / press | 150 ms / 100 ms | `ease-out` | Press scale 0.97 |
| FAQ card open | Click | 250 ms | `power2.out` | Height via `grid-template-rows: 0fr → 1fr` |

**Reduced motion** (`prefers-reduced-motion: reduce`):
- No Lenis, no pinning, no scrubbing, no 3D turning.
- The hero shows the finished H as a still image (a PNG rendered from the 3D scene) with the logo and buttons. No draw-on.
- The statements show stacked, one after another.
- The card is shown open. The disc wheel becomes a static row.
- Fades of 200 ms or less stay; all movement goes.

---

## 11. 3D plan (realistic for two frontend developers)

**One object only: the 3D H.** No other 3D on the site.

- **Build it from the logo, not from a model file.** Load `01-logo/hackrow-icon-mark.svg` with Three.js `SVGLoader`, and extrude each shape with `ExtrudeGeometry` (depth about 20% of the H's height, a small bevel). That gives two green brackets and one amber bar, with nothing to model in Blender.
- **Library:** Three.js directly, or React Three Fiber if the site is in React. One `<canvas>`, fixed behind the page, transparent background.
- **Material:** `MeshStandardMaterial`, matte (roughness 0.6), with the brand green and amber. One soft key light, one fill light and a light paper-coloured environment. No glow, no bloom, no particles.
- **Movement:** the H's rotation and position are driven by ScrollTrigger progress for each section (6.1, 6.3, 6.4), so it is just a few numbers changing per frame.
- **Performance:**
  - Cap device pixel ratio at 1.5.
  - Stop rendering when the canvas is off screen, and when the tab is hidden.
  - Keep the 3D code in its own chunk, loaded after the first paint.
  - The first paint shows the SVG version, so the page is never empty.
  - Target: Largest Contentful Paint under 2.5 s on a mid-range phone.
- **Fallback:** if WebGL is not available, or the device is slow (`navigator.hardwareConcurrency <= 4` on mobile), show the pre-rendered PNG/WebP frames of the H instead.
- **Split:** Parth builds the 3D H and its scroll path. Dwij builds the pages, sections, forms and the non-3D motion. The backend team gives them the "Get notified" and registration endpoints.
- **Time estimate:** the 3D H and hero is about 3 to 4 days for one person. The rest of v1 is about 4 to 6 days for the second person, in parallel. This is a guess, not a promise.

---

## 12. Mobile (375 px and up)

- **Header:** logo, Register button and a menu button. The menu opens a full-screen drawer with the chapters, the links and the invert switch. No side rail.
- **Hero:** the same sequence, with the H at about 60% of the screen width. The draw-on is shortened to 1.6 s in total.
- **Statements (6.2):** still pinned, but over 200vh.
- **What HackRow is (6.3):** the H sits at the top half and the text blocks stack below it. Each beat is one screen. The H turns as before.
- **Disc wheel (6.5):** a horizontal swipe row of discs (scroll-snap). No wheel.
- **Team rows:** each row scrolls sideways with a swipe (scroll-snap). Tiles are 140 px wide.
- **Sponsor grid (8.3):** a plain list. No hover circle.
- **Touch:** targets are at least 44 × 44 px. Form inputs are 16 px so the page does not zoom. No hover-only information.
- **3D:** on by default on phones that pass the fallback check. Otherwise the still image.

---

## 13. Brand-kit assets: which file goes where

All paths are inside `../../brand/kit/`.

| Where | File |
|---|---|
| Header logo (light mode) | `01-logo/hackrow-logo.svg` |
| Header logo (dark mode, ink sections) | `01-logo/hackrow-logo-on-ink.svg` |
| On a green block | `01-logo/hackrow-logo-on-green.svg` |
| 3D H geometry and the hero draw-on outline | `01-logo/hackrow-icon-mark.svg` |
| Giant footer H | `01-logo/hackrow-icon-mark.svg` (light), `hackrow-icon-mark-white.svg` (dark) |
| Favicons, app icons | everything in `02-favicon/` (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-icon-512.png`) |
| Colours, fonts, contrast | `03-colours-and-fonts/hackrow-tokens.css` (import as is) |
| Pattern areas | `04-pattern/hackrow-pattern-bracket-rows-paper.svg`, `-mint.svg`, `-ink.svg` |
| Link preview (Open Graph) image | export `06-templates/link-preview-1200x630.pdf` to PNG |
| Sponsor deck download | `06-templates/sponsor-deck-1920x1080.pdf`, once filled in |

---

## 14. Build notes for Parth

- **Stack:** your choice. Whatever you pick needs GSAP, ScrollTrigger, Lenis and Three.js (or React Three Fiber). A static site (for example Vite, or Next.js with static export) is fine for v1, because the backend forms post to the backend team's API.
- **Accessibility:**
  - Contrast is AA everywhere (use the token pairs).
  - Every control has a visible focus ring: 2 px green, offset 2 px.
  - The drawer and tile cards trap focus and close on Escape.
  - The 3D canvas is `aria-hidden` and has a text equivalent in the page.
- **SEO basics:** a real `<title>` and description per page, Open Graph image, `lang="en"`, one `<h1>` per page, and text kept as text (not images).
- **Check before showing Rishabh:** screenshots at 375 px and 1440 px, both colour modes, reduced motion turned on, and keyboard-only navigation.

---

## 15. Still open

1. **Hero:** settled: A + B merged (section 5).
2. **Real words:** the one-line description, the three statements (6.2), the three beats (6.3) and the giant word. Content team writes them; Rishabh approves.
3. **Event facts:** name, date, city, venue, eligibility. None are final yet.
4. **Team bios and photos:** they come from the bios form. The disc wheel and team rows wait for them.
5. **Social handles** for the footer.
