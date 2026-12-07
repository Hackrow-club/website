# HackRow website: build guide

For Parth (frontend lead) and Dwij. Read this first, then `DESIGN-FLOW.md` for the detail of each section. Section numbers below (6.1, 7, 10…) point into `DESIGN-FLOW.md`.

Approved by Rishabh on 6 Dec 2026: the design flow, the A + B hero and the four styleframes.

---

## 1. What is already done

| What | Where | Use it for |
|---|---|---|
| The design flow: every page, section, motion, the 3D plan, mobile, asset mapping | `DESIGN-FLOW.md` | The spec. If it and the brand kit disagree, the kit wins. |
| Reference boards from the six sites, with element IDs (O2, N6, H9…) | `references/` | Seeing what each idea looked like on the original site |
| A working prototype of the hero (A + B) and the 3D H turning on scroll | `hero-preview/index.html` (open it in Chrome) | Timings, easing, the 3D H geometry and lighting. It is a prototype: rewrite it cleanly, don't paste it in. |
| Still designs of four screens, desktop and phone | `styleframes/*.png`, HTML in `styleframes/src/` | How the finished screens should look: spacing, type sizes, colours, cut corners |
| The brand kit: logos, favicons, tokens, pattern, templates | `../../brand/kit/` | Every logo, colour and font. Never retype the logo. |

The styleframes are:
1. `1-home-hero`: the end state of the hero, logo over the dimmed field of H marks (6.1).
2. `2-statements`: the ink section with a diagonal cut, one statement at a time (6.2).
3. `3-event-card`: the event card grown to full screen, giant date, amber sticker (6.4).
4. `4-team`: the team page as rows, the lead framed by green brackets (7).

---

## 2. Ground rules

- **Nothing made up goes live.** Text in [brackets] is a placeholder. Before launch, every bracket is either replaced with approved text or its section is hidden. No stock photos, no sample names, no invented numbers.
- **Sections without real data stay out:** the disc wheel (6.5) until team photos exist, the sponsor wall (8.4) until sponsors sign, the FAQ (9.3) until answers are approved, and any team member who hasn't sent the bios form.
- **Light by default.** One or two ink sections per page, plus the invert switch. Never all-dark.
- **Fonts:** Tektur and Onest only. **Amber:** the H's bar, plus one highlight per page.
- **Motion:** only `transform` and `opacity`. Every animation has a reduced-motion version (section 10).
- Show Rishabh a preview link at the end of each phase below, before moving on.

---

## 3. Build order

Rough days are for one person. They are estimates, not promises.

### Phase 0: setup (both, about 1 day)

1. Pick the stack (a static build is fine for v1: Vite, or Next.js with static export). Add GSAP + ScrollTrigger, Lenis and Three.js (or React Three Fiber).
2. Import `03-colours-and-fonts/hackrow-tokens.css` as is. Load Tektur 700 to 800 and Onest 400 to 600.
3. Set up a preview deploy, so every push gives a link Rishabh can open.
4. Agree the API shape for "Get notified" with Shubhra and Dheyay (name, email; success and error responses).

### Phase 1: in parallel

**Parth: the hero and the 3D H (about 3 to 4 days)**

1. Port the A + B intro from `hero-preview` (section 5): the H-mark field, the row lighting up, the draw-on with guides, the amber streak, the fill, ACKROW sliding out, the line and buttons. Use the kit's SVGs.
2. Make the outline copy of `hackrow-icon-mark.svg` for the draw-on (10).
3. Build the 3D H from the SVG with `SVGLoader` + `ExtrudeGeometry` (11). Matte material, no glow.
4. Drive the H with ScrollTrigger through 6.1, 6.3 (turning, text swapping sides, the giant word) and into the event card in 6.4.
5. Add the fallbacks: reduced motion shows the finished logo and a still PNG of the H; no WebGL or a slow phone shows the still frames (11).
6. Performance: DPR capped at 1.5, stop rendering off screen, 3D in its own chunk loaded after first paint.

**Dwij: the frame and the pages (about 4 to 6 days)**

1. The site frame (4.4): hairline grid, 56 px header, side rail and its drawer, the invert switch (saved in `localStorage`), footer with the giant H (6.7).
2. Home sections without 3D: statements on ink (6.2), the event card (6.4, using `styleframes/3-event-card` as the look), the sponsor call (6.6).
3. Team page (7): rows per team, tiles, the lead's bracket frame, the slide-in, the bio card on click. Build it data-driven from one JSON file, so adding a person is one entry.
4. Sponsors page (8): top panel, why sponsor, the "what you get" grid with the big circle (N4), tier tabs and the comparison table.
5. Register page (9): the open event card, the "Get notified" form with inline errors and a clear success message.

### Phase 2: join up (both, about 2 days)

1. Connect "Get notified" to the backend endpoint. Later, swap it for the registration form when the backend team has it.
2. Mobile pass at 375 px (section 12): drawer menu, stacked 6.3, swipe rows on the team page.
3. Swap placeholders for approved content as it arrives (list in section 4 below). Hide whatever is still missing.
4. Checks (section 5 below), then a preview link to Rishabh for final approval.

---

## 4. Waiting on other people

| What | From | Blocks |
|---|---|---|
| The one line on what HackRow is, the three statements, the three beats, the giant word | Content team, approved by Rishabh | 6.1, 6.2, 6.3 text |
| Event name, date, city, venue, eligibility | Programs team | Event card, register page |
| Team names, roles, photos, bios (bios form) | Raanesh (Content) | Team page, disc wheel |
| Sponsor deck content and tier names | Partnerships team | Sponsors page 8.2 to 8.4 |
| Approved FAQ answers | Programs team | FAQ on the register page |
| Social handles | Content team | Footer |
| "Get notified" and registration endpoints | Shubhra and Dheyay | Register page form |

Build with the brackets in place and keep going. Don't wait for content before building a section.

---

## 5. Done means

- Screenshots at 375 px and 1440 px, in light and inverted mode, look like the styleframes.
- Reduced motion on: no movement, nothing missing.
- Keyboard only: every link, button, drawer and card works, with a visible green focus ring.
- Contrast passes AA (use the token pairs).
- Largest Contentful Paint under 2.5 s on a mid-range phone, with the 3D loading after first paint.
- Each page has its own `<title>`, description, Open Graph image (from `06-templates/link-preview-1200x630.pdf`) and one `<h1>`.
- No [bracket] text anywhere on the live site.

---

## 6. Later (not in v1)

Event listings, school registration and admin are the backend team's work and are not designed here. Event photos with the streak effect (N10) come after the first event.
