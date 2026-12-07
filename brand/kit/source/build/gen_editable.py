"""Editable HackRow templates for Google Slides / PowerPoint (.pptx) and Google Docs / Word (.docx).
Native text boxes and shapes, so every word and colour can be changed. Images: logo and pattern PNGs from the kit.
usage: python gen_editable.py <kit folder>"""
import os, sys
from pptx import Presentation
from pptx.util import Emu, Pt, Mm
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from PIL import Image

K = sys.argv[1]
OUT = os.path.join(K, "07-editable"); os.makedirs(OUT, exist_ok=True)
L = lambda f: os.path.join(K, "01-logo", f)
BGP = lambda v: os.path.join(K, "04-pattern", "backgrounds", f"pattern-{v}-slide-1920x1080.png")
PAPER, INK, GREEN, MINT, AMBER, MUTED, WHITE = "FBFBF7", "11261E", "13805A", "DDF1E6", "F2B33D", "3A4A43", "FFFFFF"
HEAD, BODY = "Tektur", "Onest"

# ---------- pptx helpers (units: px on a 1920 x 1080 canvas, or mm for A4) ----------
class Deck:
    def __init__(self, w, h, unit):  # unit: EMU per design unit
        self.p = Presentation(); self.u = unit
        self.p.slide_width, self.p.slide_height = Emu(int(w * unit)), Emu(int(h * unit))
        self.w, self.h = w, h
    def E(self, v): return Emu(int(v * self.u))
    def slide(self, bg=PAPER, image=None):
        s = self.p.slides.add_slide(self.p.slide_layouts[6])
        s.background.fill.solid(); s.background.fill.fore_color.rgb = RGBColor.from_string(bg)
        if image: s.shapes.add_picture(image, 0, 0, self.p.slide_width, self.p.slide_height)
        return s
    def rect(self, s, x, y, w, h, fill, line=None, lw=0):
        r = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, self.E(x), self.E(y), self.E(w), self.E(h))
        if fill: r.fill.solid(); r.fill.fore_color.rgb = RGBColor.from_string(fill)
        else: r.fill.background()
        if line: r.line.color.rgb = RGBColor.from_string(line); r.line.width = self.E(lw)
        else: r.line.fill.background()
        r.shadow.inherit = False
        return r
    def text(self, s, x, y, w, h, runs, size, font=BODY, color=INK, bold=False, align=PP_ALIGN.LEFT,
             anchor=MSO_ANCHOR.TOP, spacing=1.15, bullets=False):
        """runs: str, or list of paragraphs; a paragraph is str or list of (text, colour, highlight)"""
        tb = s.shapes.add_textbox(self.E(x), self.E(y), self.E(w), self.E(h)); tf = tb.text_frame
        tf.word_wrap = True; tf.vertical_anchor = anchor
        for m in ("margin_left", "margin_right", "margin_top", "margin_bottom"): setattr(tf, m, 0)
        paras = runs if isinstance(runs, list) else [runs]
        for i, para in enumerate(paras):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.alignment = align; p.line_spacing = spacing
            if bullets: p.space_after = Pt(size * 0.6)
            parts = para if isinstance(para, list) else [(para, color)]
            for part in parts:
                t, c = part[0], part[1]
                r = p.add_run(); r.text = (("■  " if bullets and part is parts[0] else "") + t)
                f = r.font; f.name = font; f.size = Pt(size); f.bold = bold; f.color.rgb = RGBColor.from_string(c)
        return tb
    def pic(self, s, path, x, y, w=None, h=None):
        im = Image.open(path); ar = im.height / im.width
        if w and not h: h = w * ar
        if h and not w: w = h / ar
        return s.shapes.add_picture(path, self.E(x), self.E(y), self.E(w), self.E(h))
    def save(self, name): self.p.save(os.path.join(OUT, name)); print("wrote", name)

PX = 12700 * 0.75 * 0.5  # 1920 px canvas -> 13.333 in (1 px = 4762.5 EMU)
PX = 914400 * 13.333333 / 1920

# px font sizes on the 1920 canvas -> points on a 13.33 in slide
def F(px): return px * 0.5  # 1920 px = 960 pt

def footer(d, s, colour=GREEN, logo=True):
    d.text(s, 120, 990, 600, 40, "hackrow.club", F(26), BODY, colour, True)

# ================= slide deck =================
d = Deck(1920, 1080, PX)
s = d.slide(INK)
d.pic(s, L("hackrow-logo-on-ink-1200w.png"), 120, 110, w=420)
d.text(s, 120, 330, 1000, 360, [[("Presentation", WHITE)], [("title ", WHITE), ("here", AMBER)]], F(120), HEAD, WHITE, True, spacing=1.0)
d.text(s, 120, 880, 1000, 60, "[Subtitle, presenter, date]", F(34), BODY, MINT)
d.pic(s, L("hackrow-icon-mark-1024.png"), 1180, 60, h=960)

s = d.slide(GREEN)
d.text(s, 120, 380, 560, 320, "01", F(300), HEAD, WHITE, True, anchor=MSO_ANCHOR.MIDDLE, spacing=0.9)
d.text(s, 760, 430, 1000, 140, "Section title", F(96), HEAD, WHITE, True)
d.text(s, 760, 580, 1000, 60, "[What this section covers]", F(34), BODY, MINT)

s = d.slide(PAPER)
d.text(s, 120, 110, 1680, 120, "Slide heading in one line", F(72), HEAD, INK, True)
d.rect(s, 120, 240, 120, 10, AMBER)
d.text(s, 120, 330, 1500, 500, ["First point, in one plain sentence", "Second point, in one plain sentence",
                                 "Third point, in one plain sentence"], F(40), BODY, INK, bullets=True)
footer(d, s)

s = d.slide(PAPER)
d.text(s, 120, 110, 1680, 120, "Two things side by side", F(72), HEAD, INK, True)
for i, (bg, fg, sub, k) in enumerate([(MINT, GREEN, MUTED, "A"), (INK, AMBER, MINT, "B")]):
    x = 120 + i * 860
    d.rect(s, x, 300, 820, 560, bg)
    d.text(s, x + 60, 360, 700, 160, f"[{k}]", F(140), HEAD, fg, True, spacing=1.0)
    d.text(s, x + 60, 560, 700, 80, ["[Left title]", "[Right title]"][i], F(48), HEAD, INK if i == 0 else WHITE, True)
    d.text(s, x + 60, 650, 700, 160, f"Short text for the {['left', 'right'][i]} side.", F(32), BODY, sub)
footer(d, s)

s = d.slide(PAPER)
d.text(s, 120, 200, 1400, 400, "120", F(380), HEAD, GREEN, True, spacing=0.9)
d.text(s, 120, 640, 1400, 100, "[What the number counts]", F(64), HEAD, INK, True)
d.text(s, 120, 760, 1400, 60, "[Source of the number]", F(32), BODY, MUTED)
d.pic(s, L("hackrow-icon-mark-512.png"), 1560, 160, h=240)
footer(d, s)

s = d.slide(GREEN, BGP("green"))
d.rect(s, 0, 360, 1920, 380, GREEN)
d.pic(s, L("hackrow-logo-on-green-2400w.png"), 120, 420, w=1000)
d.text(s, 120, 620, 900, 80, "hackrow.club", F(48), HEAD, WHITE, True)
d.save("hackrow-slide-deck.pptx")

# ================= sponsor deck =================
d = Deck(1920, 1080, PX)
def head(s, t, sub=None):
    d.text(s, 120, 110, 1680, 120, t, F(80), HEAD, INK, True)
    if sub: d.text(s, 120, 230, 1680, 60, sub, F(32), BODY, MUTED)
def cards(s, items, y, h):
    n = len(items); gap = 30; w = (1680 - gap * (n - 1)) / n
    for i, (t, sub, bg, fg) in enumerate(items):
        x = 120 + i * (w + gap)
        d.rect(s, x, y, w, h, bg, line=GREEN if bg == WHITE else None, lw=3)
        d.text(s, x + 40, y + 40, w - 80, 70, t, F(44), HEAD, fg, True)
        d.text(s, x + 40, y + 120, w - 80, h - 160, sub, F(28), BODY, MINT if bg == GREEN else MUTED)

s = d.slide(INK, BGP("ink"))
d.rect(s, 120, 300, 1100, 520, INK)
d.pic(s, L("hackrow-logo-on-ink-1200w.png"), 180, 360, w=640)
d.text(s, 180, 500, 1000, 220, [[("Sponsor ", WHITE), ("[event name]", AMBER)]], F(96), HEAD, WHITE, True, spacing=1.0)
d.text(s, 180, 730, 1000, 60, "[Date] · [City]", F(34), BODY, MINT)

s = d.slide(PAPER); head(s, "About HackRow", "[Two or three sentences: who we are, what we run, and for whom.]")
cards(s, [("[Number]", "[members / events / schools]", MINT, INK), ("[Number]", "[participants expected]", MINT, INK),
          ("[Number]", "[countries or cities]", MINT, INK)], 520, 300); footer(d, s)

s = d.slide(PAPER); head(s, "The event", "[What happens, over how many hours, and what participants build.]")
cards(s, [("When", "[Date and hours]", WHITE, INK), ("Where", "[Venue, city]", WHITE, INK),
          ("Who", "[Who can take part]", WHITE, INK), ("Format", "[Teams, tracks, judging]", WHITE, INK)], 500, 300); footer(d, s)

s = d.slide(PAPER); head(s, "Why sponsor us", "[The reasons a company would care. Use facts, not adjectives.]")
for i in range(4):
    x, y = 120 + (i % 2) * 870, 500 + (i // 2) * 110
    d.rect(s, x, y + 14, 22, 22, AMBER)
    d.text(s, x + 50, y, 760, 60, f"[Reason {i+1}]", F(34), BODY, INK)
footer(d, s)

s = d.slide(PAPER); head(s, "Sponsor tiers")
for i, (bg, fg, sub) in enumerate([(GREEN, WHITE, MINT), (MINT, INK, MUTED), (WHITE, INK, MUTED)]):
    x = 120 + i * 570
    d.rect(s, x, 330, 540, 560, bg, line=GREEN if bg == WHITE else None, lw=3)
    d.text(s, x + 40, 380, 460, 70, f"[Tier {i+1}]", F(44), HEAD, fg, True)
    d.text(s, x + 40, 460, 460, 80, "[Amount]", F(60), HEAD, fg, True)
    d.text(s, x + 40, 580, 460, 260, "[What the sponsor gets]", F(28), BODY, sub)
footer(d, s)

s = d.slide(PAPER); head(s, "Other ways to help", "[Prizes, free credits or tools, food, swag, mentors and judges.]")
cards(s, [("[Prizes]", "[What and how many]", MINT, INK), ("[Credits or tools]", "[For participants]", MINT, INK),
          ("[Mentors and judges]", "[From your team]", MINT, INK)], 520, 300); footer(d, s)

s = d.slide(GREEN, BGP("green"))
d.rect(s, 120, 330, 1000, 420, GREEN)
d.text(s, 180, 380, 900, 120, "Let's talk", F(96), HEAD, WHITE, True)
d.text(s, 180, 530, 900, 200, ["[Name], [Role]", "hello@hackrow.club", "hackrow.club"], F(36), BODY, MINT, spacing=1.4)
d.save("hackrow-sponsor-deck.pptx")

# ================= certificates (A4 landscape, units mm) =================
d = Deck(297, 210, 36000)
def sig(s, x, y, colour=INK, sub=MUTED, line=INK):
    for i in range(2):
        d.rect(s, x + i * 75, y, 60, 0.5, line)
        d.text(s, x + i * 75, y + 3, 60, 12, [[("[Name]", colour)], [("[Role], HackRow", sub)]], 8, BODY, colour)

def cid(s, x, y, colour=MUTED):
    d.text(s, x, y, 50, 12, ["Certificate ID", "[HR-0000]"], 7.5, BODY, colour, align=PP_ALIGN.RIGHT)

s = d.slide(PAPER)  # 1: ink side panel
d.rect(s, 0, 0, 80, 210, INK)
d.pic(s, L("hackrow-logo-on-ink-1200w.png"), 12, 16, w=56)
d.pic(s, L("hackrow-icon-mark-1024.png"), 2, 120, w=76)
d.rect(s, 80, 204, 217, 6, GREEN)
d.text(s, 100, 36, 180, 36, [[("Certificate of ", INK)], [("[participation]", INK)]], 30, HEAD, INK, True, spacing=1.0)
d.text(s, 100, 82, 180, 8, "This is to certify that", 10, BODY, MUTED)
d.text(s, 100, 92, 180, 20, "[Participant name]", 32, HEAD, GREEN, True)
d.text(s, 100, 116, 180, 10, "took part in [event name], held [online] on [date].", 12, BODY, INK)
sig(s, 100, 172); cid(s, 235, 175)

s = d.slide(PAPER)  # 2: green frame
d.rect(s, 10, 10, 277, 190, None, line=GREEN, lw=2.5)
d.pic(s, L("hackrow-logo-1200w.png"), 26, 26, w=60)
d.text(s, 200, 26, 70, 8, "hackrow.club", 8, BODY, GREEN, align=PP_ALIGN.RIGHT)
d.text(s, 26, 56, 230, 20, "Certificate of [participation]", 30, HEAD, INK, True)
d.text(s, 26, 86, 200, 8, "This is to certify that", 10, BODY, MUTED)
d.text(s, 26, 96, 230, 22, "[Participant name]", 36, HEAD, GREEN, True)
d.text(s, 26, 122, 230, 10, "took part in [event name], held [online] on [date].", 12, BODY, INK)
sig(s, 26, 172); cid(s, 220, 175)

s = d.slide(GREEN)  # 3: award
d.pic(s, L("hackrow-logo-on-green-1200w.png"), 113, 16, w=70)
d.text(s, 20, 36, 257, 8, "Certificate of achievement", 10, BODY, MINT, True, align=PP_ALIGN.CENTER)
d.text(s, 20, 50, 257, 24, "[1st place]", 40, HEAD, AMBER, True, align=PP_ALIGN.CENTER)
d.text(s, 20, 78, 257, 8, "awarded to", 10, BODY, MINT, align=PP_ALIGN.CENTER)
d.text(s, 20, 88, 257, 18, "[Team or participant name]", 28, HEAD, WHITE, True, align=PP_ALIGN.CENTER)
d.text(s, 20, 112, 257, 10, "for [project name] at [event name], [date].", 12, BODY, MINT, align=PP_ALIGN.CENTER)
d.rect(s, 38, 150, 221, 40, INK)
sig(s, 52, 170, WHITE, MINT, MINT); cid(s, 195, 172, MINT)
d.save("hackrow-certificates-a4.pptx")

# ================= letterhead (docx) =================
from docx import Document
from docx.shared import Mm as DMm, Pt as DPt, RGBColor as DRGB
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

# footer band: a strip cut from the ink pattern slide background
band = os.path.join(K, "source", "images", "letterhead-band-ink.png")
im = Image.open(BGP("ink")); im.crop((0, 0, 1920, 120)).save(band)

doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = DMm(210), DMm(297)
sec.left_margin = sec.right_margin = DMm(20); sec.top_margin = DMm(38); sec.bottom_margin = DMm(30)
sec.header_distance = DMm(14); sec.footer_distance = DMm(0)
st = doc.styles["Normal"]; st.font.name = BODY; st.font.size = DPt(11); st.font.color.rgb = DRGB.from_string(INK)
st.element.rPr.rFonts.set(qn("w:eastAsia"), BODY)
st.paragraph_format.line_spacing = 1.6; st.paragraph_format.space_after = DPt(8)

hdr = sec.header; t = hdr.add_table(1, 2, DMm(170)); t.alignment = WD_TABLE_ALIGNMENT.CENTER
c0, c1 = t.rows[0].cells
c0.paragraphs[0].add_run().add_picture(L("hackrow-logo-1200w.png"), width=DMm(48))
p = c1.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
for i, line in enumerate(["hackrow.club", "[email address]"]):
    r = p.add_run(line + ("\n" if i == 0 else "")); r.font.size = DPt(8.5); r.font.color.rgb = DRGB.from_string(MUTED)
hdr.paragraphs[0].text = ""

ftr = sec.footer; fp = ftr.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
fp.paragraph_format.left_indent = DMm(-20); fp.paragraph_format.right_indent = DMm(-20)
fp.add_run().add_picture(band, width=DMm(210))

for line in ["[Date]", "", "[Recipient name]\n[Organisation]", "", "Dear [name],",
             "Write the letter here. Body text is Onest at 11 pt with 1.6 line spacing.",
             "Yours sincerely,", "", "[Name]\n[Role], HackRow"]:
    doc.add_paragraph(line)
doc.save(os.path.join(OUT, "hackrow-letterhead-a4.docx")); print("wrote hackrow-letterhead-a4.docx")
