# HackRow brand kit

Locked on 5 December 2026 from the team polls: Bracket H logo, Tektur + Onest fonts, Field Green palette, bracket-rows pattern.
Website: hackrow.club. Read `HackRow-brand-guidelines.pdf` first: it explains every rule in ten pages.
Version 2, 6 December 2026.

## What is where

| Folder | What | Use it for |
|---|---|---|
| `01-logo/` | Logo in five versions, SVG + PNG (1200 and 2400 px wide); icon tile and marks, SVG + PNG (512 and 1024 px) | Everything. SVG for any size, PNG for apps that do not take SVG |
| `02-favicon/` | favicon.ico, 16/32/48 px, apple-touch-icon, 192, 512, maskable | The website |
| `03-colours-and-fonts/` | hackrow-tokens.css and .json (colours, fonts, contrast) | The website and anyone building with code |
| `04-pattern/` | Bracket-rows pattern: 4 SVG tiles (paper, mint, green, ink), PNG tiles, and ready backgrounds for posts (1080 x 1350), stories (1080 x 1920) and slides (1920 x 1080) | Backgrounds for banners, posts, slides, merch |
| `05-social/` | Profile picture, WhatsApp group icon; `banners/` LinkedIn 1584 x 396, X 1500 x 500, YouTube 2560 x 1440; `highlight-covers/` six Instagram highlight covers | Ready to upload |
| `06-templates/` | PDF templates and their `previews/`, email signature | Posts, carousels, stories, link preview, slides, sponsor deck, certificates, letters |
| `07-editable/` | hackrow-slide-deck.pptx, hackrow-sponsor-deck.pptx, hackrow-certificates-a4.pptx, hackrow-letterhead-a4.docx | Editing in Google Slides / Docs, PowerPoint or Word |
| `08-event/` | Name badges (Participant, Mentor, Judge, Organiser), A4 sticker sheet, A3 signs, `t-shirt/` print files | Printing for the hackathon |
| `09-backgrounds/` | Video-call backgrounds, paper and ink, 1920 x 1080 | Google Meet, Zoom |
| `source/` | HTML the PDFs and images are built from, guideline source, `build/` scripts | Changing the master designs |

## Which logo file

- Light background: `hackrow-logo`
- Green background: `hackrow-logo-on-green`
- Ink (dark) background: `hackrow-logo-on-ink`
- One colour only: `hackrow-logo-one-colour-ink` or `-white`
- Small spaces and profile pictures: `hackrow-icon-tile` or `hackrow-icon-mark`

The letters in every logo file are shapes, not text, so the logo looks the same without the font installed. Never retype the logo in a font.

## Colours

| Name | Hex | Role |
|---|---|---|
| Paper | #FBFBF7 | Page background |
| Ink | #11261E | Text, dark areas |
| Green | #13805A | Brand colour, buttons, big blocks |
| Mint | #DDF1E6 | Soft fills, tags, cards |
| Amber | #F2B33D | One highlight per design. Never text on a light background |

## Fonts

- Headlines: **Tektur**, weight 700 or 800. https://fonts.google.com/specimen/Tektur
- Text: **Onest**, weight 400 to 600. https://fonts.google.com/specimen/Onest

Both are free Google Fonts. Install them on your computer before editing in PowerPoint or Word.

## Pattern

- Put text on a solid panel or a plain part of the page, never straight on the pattern.
- When you scale a tile, keep it a whole number of pixels (full 1056 x 608, half 528 x 304, quarter 264 x 152), or thin lines show where tiles meet.
- One pattern area per design.

## Templates (`06-templates/`, PDF)

| File | Size | Pages |
|---|---|---|
| instagram-posts-1080x1350.pdf | 1080 x 1350 | Announcement (ink), selected row (paper), big number (green), statement (mint) |
| instagram-carousel-1080x1350.pdf | 1080 x 1350 | Cover, point, end |
| instagram-story-1080x1920.pdf | 1080 x 1920 | Story (top 250 px and bottom 340 px kept clear for Instagram buttons and the link sticker) |
| link-preview-1200x630.pdf | 1200 x 630 | The image shown when hackrow.club is shared |
| slide-deck-1920x1080.pdf | 1920 x 1080 | Title, section, content, two columns, big number, end |
| sponsor-deck-1920x1080.pdf | 1920 x 1080 | Cover, about, the event, why sponsor, tiers, other ways to help, contact |
| certificate-a4-landscape.pdf | A4 landscape | Three designs: split (dark side panel), classic (green frame), award (green, for winners) |
| letterhead-a4.pdf | A4 | Letterhead |
| email-signature.html | | Email signature (instructions inside the file) |

Text in [square brackets] is a placeholder. Replace it, and delete what you do not need.

## Editing

- **Google Slides / Docs:** upload a file from `07-editable/` to Google Drive, then open it with Google Slides or Docs. If a font looks different, select the text and pick Tektur or Onest from the font list (More fonts, if they are not listed).
- **Canva:** upload a PDF from `06-templates/`, open it as a design, and check each text line is editable text. If Canva shows another font, choose Tektur or Onest.

## Printing (`08-event/`)

- Badges: 100 x 140 mm, one per page. Print on card at 100%, then cut.
- Stickers: A4 sheet, cut lines are the outer edges of each sticker. Print on sticker paper at 100%.
- Signs: A3. The arrow sign has a note: rotate it to point the way.
- T-shirt: transparent PNGs at 300 dpi: front chest logo (ink for light shirts, white for dark), 3600 x 1400 px, and back pattern in white, 3600 x 4200 px (12 x 14 in). Tell the printer the width you want on the shirt.

## Email signature

The logo in `06-templates/email-signature.html` loads from this folder, so it shows only on the computer that has the kit. Once hackrow.club is live, upload `01-logo/hackrow-logo-1200w.png` to the site and change the image address in the file to that web address, so everyone who receives the email sees it.
