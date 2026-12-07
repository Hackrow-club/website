import sys, os
K = sys.argv[1]
SRC = os.path.join(K, "source", "templates"); os.makedirs(SRC, exist_ok=True)
L = "../../01-logo/"
WEB = "hackrow.club"
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;600&family=Tektur:wght@700;800&display=swap" rel="stylesheet">'
PAPER, INK, GREEN, MINT, AMBER = "#FBFBF7", "#11261E", "#13805A", "#DDF1E6", "#F2B33D"
LB = "0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22"
RB = "118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22"
def mark(col, bar, style, bar_on=True):
    b = f'<rect x="46" y="39" width="26" height="22" fill="{bar}"/>' if bar_on else ""
    return f'<svg viewBox="0 0 118 100" style="position:absolute;{style}"><polygon points="{LB}" fill="{col}"/><polygon points="{RB}" fill="{col}"/>{b}</svg>'
def lbr(col, style):   # left bracket ] alone, flipped to read as [
    return f'<svg viewBox="0 0 46 100" style="position:absolute;{style}"><polygon points="{LB}" fill="{col}" transform="translate(46 0) scale(-1 1)"/></svg>'
def rbr(col, style):
    return f'<svg viewBox="0 0 46 100" style="position:absolute;{style}"><polygon points="{LB}" fill="{col}"/></svg>'
def markrow(n, col, lit, h, gap, style, litcol=AMBER):
    """a row of bracket marks; mark number `lit` has an amber body: the 'row' motif"""
    w = h * 1.18; items = ""
    for i in range(n):
        c = litcol if i == lit else col
        bar = INK if i == lit else AMBER if i == lit else col
        items += f'<svg viewBox="0 0 118 100" style="width:{w:.1f}px;height:{h}px;flex:none"><polygon points="{LB}" fill="{c}"/><polygon points="{RB}" fill="{c}"/><rect x="46" y="39" width="26" height="22" fill="{c if i!=lit else INK}"/></svg>'
    return f'<div style="position:absolute;display:flex;gap:{gap}px;{style}">{items}</div>'

BASE = f"""
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:Onest,sans-serif;color:{INK};background:#fff}}
.pg{{position:relative;overflow:hidden;background:{PAPER};break-after:page}}
.pg:last-child{{break-after:auto}}
.h{{font-family:Tektur,sans-serif;font-weight:800;letter-spacing:-.02em;line-height:.98}}
.a{{position:absolute}}
.m{{background:linear-gradient(transparent 60%,{AMBER} 60%,{AMBER} 90%,transparent 90%);padding:0 .05em}}
.mb{{background:{AMBER};color:{INK};padding:0 .08em}}
.ch{{clip-path:polygon(var(--c,28px) 0,100% 0,100% calc(100% - var(--c,28px)),calc(100% - var(--c,28px)) 100%,0 100%,0 var(--c,28px))}}
.lab{{font-weight:600;display:flex;align-items:center;gap:.5em}}
.lab:before{{content:"";width:.55em;height:.55em;background:{AMBER};display:inline-block}}
.dots{{background-image:radial-gradient(rgba(255,255,255,.13) 2px,transparent 2.5px);background-size:36px 36px}}
.dotsl{{background-image:radial-gradient(rgba(17,38,30,.10) 2px,transparent 2.5px);background-size:36px 36px}}
.gut{{position:absolute;font-family:Tektur;font-weight:700;text-align:right}}
"""
def doc(name, w, h, pages, px=True):
    size = f"@page{{size:{w*0.75}pt {h*0.75}pt;margin:0}}.pg{{width:{w}px;height:{h}px}}" if px else f"@page{{size:{w} {h};margin:0}}.pg{{width:{w};height:{h}}}"
    html = f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>HackRow {name}</title>{FONTS}<style>{size}{BASE}</style></head><body>{"".join(pages)}</body></html>'
    open(os.path.join(SRC, name + ".html"), "w", encoding="utf-8").write(html)
def P(label, body, bg=PAPER, cls=""):
    return f'<div class="pg {cls}" data-document-role="page" data-label="{label}" style="background:{bg}">{body}</div>'
def gutter(x, y, n, step, size, col, start=1, hl=None, hlcol=AMBER):
    out = ""
    for i in range(n):
        c = hlcol if (start+i) == hl else col
        out += f'<div class="gut" style="left:{x}px;top:{y+i*step}px;width:{size*2}px;font-size:{size}px;color:{c}">{start+i:02d}</div>'
    return out

# ======================= Instagram posts 1080 x 1350 =======================
# 1. Announcement on ink: a giant bracket H crops off the right edge
p1 = P("Announcement", f'''
{mark(GREEN, AMBER, "right:-290px;top:60px;width:640px;height:542px")}
<img class="a" src="{L}hackrow-logo-on-ink.svg" style="left:72px;top:72px;width:300px">
<div class="a lab" style="left:72px;top:580px;font-size:30px;color:{MINT}">[Label, for example Announcement]</div>
<div class="a h" style="left:72px;top:640px;width:900px;font-size:150px;color:#fff">Big news <span class="mb">here</span></div>
<div class="a ch" style="--c:32px;left:72px;right:72px;bottom:72px;height:300px;background:{MINT};padding:48px 56px;display:grid;grid-template-columns:1fr 1fr;gap:12px 40px">
<div><div style="font-size:26px;font-weight:600;color:{GREEN}">Date</div><div class="h" style="font-size:64px;margin-top:10px">[Date]</div></div>
<div><div style="font-size:26px;font-weight:600;color:{GREEN}">Where</div><div class="h" style="font-size:64px;margin-top:10px">[Place]</div></div>
<div style="grid-column:1/-1;font-size:28px;color:#3A4A43;align-self:end">[One line of detail, like time and time zone]</div></div>''', INK, "dots")

# 2. Selected row on paper: an editor, the headline sits on the highlighted line
lines = ""
for i, wpx in enumerate([520, 380, 0, 0, 0, 0, 0, 0, 560]):
    if wpx: lines += f'<div class="a" style="left:190px;top:{150+i*112+38}px;width:{wpx}px;height:30px;background:#DCE3DE;border-radius:4px"></div>'
p2 = P("Selected row", f'''
{gutter(48, 150, 3, 112, 34, "#9AA8A1", 1)}{gutter(48, 822, 4, 112, 34, "#9AA8A1", 7)}
{lines.replace("top:486px","top:-999px").replace("top:598px","top:-999px")}
<div class="a" style="left:0;right:0;top:470px;height:340px;background:{GREEN}"></div>
{gutter(48, 486, 1, 112, 34, MINT, 4)}
<div class="a h" style="left:190px;top:520px;width:860px;font-size:120px;color:#fff">Your headline<br>goes <span class="mb">here</span></div>
<div class="a" style="left:190px;top:850px;width:760px;font-size:34px;line-height:1.45;color:#3A4A43">A short line under the headline that says one useful thing.</div>
<img class="a" src="{L}hackrow-logo.svg" style="left:72px;bottom:72px;width:300px">
<div class="a" style="right:72px;bottom:80px;font-size:26px;font-weight:600;color:{GREEN}">{WEB}</div>''')

# 3. Big number on green: a date or a count fills the frame inside brackets
p3 = P("Big number", f'''
{lbr("#0E6A4A", "left:40px;top:150px;width:190px;height:420px")}{rbr("#0E6A4A", "right:40px;top:150px;width:190px;height:420px")}
<div class="a h" style="left:0;right:0;top:120px;text-align:center;font-size:440px;color:#fff;letter-spacing:-.04em">24</div>
<div class="a h" style="left:0;right:0;top:590px;text-align:center;font-size:72px;color:{AMBER}">[Days to go]</div>
<div class="a" style="left:0;right:0;top:720px;text-align:center;font-size:36px;color:{MINT}">[What the number means, in one line]</div>
<div class="a ch" style="--c:28px;left:72px;right:72px;bottom:72px;height:220px;background:{INK};display:flex;align-items:center;justify-content:space-between;padding:0 56px">
<img src="{L}hackrow-logo-on-ink.svg" style="width:330px"><span style="font-size:28px;font-weight:600;color:{MINT}">{WEB}</span></div>''', GREEN)

# 4. Statement on mint: giant brackets frame a quote or rule
p4 = P("Statement", f'''
{lbr(GREEN, "left:72px;top:250px;width:120px;height:700px")}{rbr(GREEN, "right:72px;top:250px;width:120px;height:700px")}
<div class="a h" style="left:230px;right:230px;top:330px;font-size:104px;line-height:1.02">A short statement that <span class="m">matters</span></div>
<div class="a" style="left:230px;right:230px;top:820px;font-size:32px;line-height:1.45;color:#3A4A43">[Who said it, or one line of context]</div>
{markrow(7, "#B9DCC9", 3, 70, 26, "left:72px;bottom:80px")}
<div class="a" style="right:72px;bottom:96px;font-size:26px;font-weight:600;color:{GREEN}">{WEB}</div>''', MINT)
doc("instagram-posts-1080x1350", 1080, 1350, [p1, p2, p3, p4])

# ======================= Carousel 1080 x 1350 =======================
def count(n, t, col): return f'<div class="a h" style="right:72px;top:80px;font-size:34px;color:{col}">{n:02d}/{t:02d}</div>'
c1 = P("Cover", f'''
{mark(GREEN, AMBER, "left:-150px;bottom:-120px;width:760px;height:644px")}
<img class="a" src="{L}hackrow-logo-on-ink.svg" style="left:72px;top:72px;width:280px">{count(1,5,MINT)}
<div class="a h" style="left:72px;top:250px;width:930px;font-size:136px;color:#fff">Carousel title over <span class="mb">two</span> lines</div>
<div class="a" style="right:72px;bottom:80px;font-size:32px;font-weight:600;color:{MINT}">Swipe</div>''', INK, "dots")
c2 = P("Point", f'''
{lbr(GREEN, "left:72px;top:150px;width:70px;height:300px")}{rbr(GREEN, "left:420px;top:150px;width:70px;height:300px")}
<div class="a h" style="left:150px;top:150px;width:262px;text-align:center;font-size:250px;line-height:1.2;color:{GREEN}">2</div>
{count(2,5,GREEN)}
<div class="a h" style="left:72px;top:560px;width:930px;font-size:96px">The point of this slide in a few words</div>
<div class="a" style="left:72px;top:860px;width:900px;font-size:36px;line-height:1.5;color:#3A4A43">Two or three short sentences that explain the point. One idea per slide.</div>
<div class="a" style="left:72px;right:72px;bottom:72px;height:12px;background:#DCE3DE"><div style="width:40%;height:100%;background:{GREEN}"></div></div>''')
c3 = P("End", f'''
{markrow(5, "#0E6A4A", 2, 150, 40, "left:72px;top:200px")}
<img class="a" src="{L}hackrow-logo-on-green.svg" style="left:72px;top:560px;width:820px">
<div class="a h" style="left:72px;top:820px;font-size:60px;color:#fff">{WEB}</div>
<div class="a" style="left:72px;top:920px;width:880px;font-size:34px;color:{MINT}">[Closing line]</div>{count(5,5,MINT)}''', GREEN)
doc("instagram-carousel-1080x1350", 1080, 1350, [c1, c2, c3])

# ======================= Story 1080 x 1920 (top 250, bottom 340 kept clear) =======================
st = P("Story", f'''
{mark(GREEN, AMBER, "right:-300px;top:380px;width:700px;height:593px")}
<img class="a" src="{L}hackrow-logo-on-ink.svg" style="left:72px;top:260px;width:320px">
<div class="a lab" style="left:72px;top:1000px;font-size:32px;color:{MINT}">[Label]</div>
<div class="a h" style="left:72px;top:1060px;width:940px;font-size:140px;color:#fff">Story headline <span class="mb">here</span></div>
<div class="a ch" style="--c:32px;left:72px;right:72px;top:1390px;height:180px;background:{MINT};padding:32px 56px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
<div><div style="font-size:28px;font-weight:600;color:{GREEN}">Date</div><div class="h" style="font-size:56px;margin-top:8px">[Date]</div></div>
<div><div style="font-size:28px;font-weight:600;color:{GREEN}">Where</div><div class="h" style="font-size:56px;margin-top:8px">[Place]</div></div></div>''', INK, "dots")
doc("instagram-story-1080x1920", 1080, 1920, [st])

# ======================= Banners =======================
def banner(name, w, h, logo_x, logo_y, logo_w, row_style, row_h, row_n, web_size, extra=""):
    pg = P(name, f'''{markrow(row_n, "#1E3A2F", max(row_n-2,0), row_h, int(row_h*0.36), row_style)}
<img class="a" src="{L}hackrow-logo-on-ink.svg" style="left:{logo_x}px;top:{logo_y}px;width:{logo_w}px">
<div class="a" style="left:{logo_x}px;top:{logo_y+logo_w*0.24+h*0.06:.0f}px;font-size:{web_size}px;font-weight:600;color:{MINT}">{WEB}</div>
<div class="a" style="left:0;right:0;bottom:0;height:{max(8,int(h*0.03))}px;background:{GREEN}"></div>{extra}''', INK, "dots")
    doc(name, w, h, [pg])
# profile pictures overlap the lower left on LinkedIn and X, so the logo sits right of centre
# YouTube: everything that matters inside the centre 1546 x 423
og = P("Link preview", f'''
{mark(GREEN, AMBER, "right:-160px;top:60px;width:600px;height:508px")}
<img class="a" src="{L}hackrow-logo-on-ink.svg" style="left:72px;top:80px;width:420px">
<div class="a h" style="left:72px;top:250px;width:640px;font-size:72px;color:#fff">Page title goes <span class="mb">here</span></div>
<div class="a" style="left:72px;bottom:64px;font-size:28px;font-weight:600;color:{MINT}">{WEB}</div>''', INK, "dots")
doc("link-preview-1200x630", 1200, 630, [og])

# ======================= Slide deck 1920 x 1080 =======================
def foot(col, logo):
    return f'<img class="a" src="{L}{logo}" style="left:110px;bottom:64px;width:64px"><div class="a" style="right:110px;bottom:72px;font-size:22px;color:{col}">{WEB}</div>'
d1 = P("Title", f'''
{mark(GREEN, AMBER, "right:-200px;top:90px;width:1050px;height:890px")}
<img class="a" src="{L}hackrow-logo-on-ink.svg" style="left:110px;top:100px;width:420px">
<div class="a h" style="left:110px;top:360px;width:900px;font-size:130px;color:#fff">Presentation title <span class="mb">here</span></div>
<div class="a" style="left:110px;top:780px;font-size:40px;color:{MINT}">[Subtitle, presenter, date]</div>''', INK, "dots")
d2 = P("Section", f'''
{lbr("#0E6A4A", "left:110px;top:250px;width:150px;height:440px")}{rbr("#0E6A4A", "left:700px;top:250px;width:150px;height:440px")}
<div class="a h" style="left:260px;top:250px;width:440px;text-align:center;font-size:380px;line-height:1.16;color:#fff">01</div>
<div class="a h" style="left:960px;top:400px;width:860px;font-size:110px;color:#fff">Section title</div>
<div class="a" style="left:960px;top:560px;width:800px;font-size:36px;color:{MINT}">[What this section covers]</div>''', GREEN)
d3 = P("Content", f'''
{gutter(40, 110, 8, 110, 30, "#9AA8A1", 1)}
<div class="a h" style="left:160px;top:96px;width:1600px;font-size:84px">Slide heading in one line</div>
<div class="a" style="left:160px;top:220px;width:140px;height:14px;background:{AMBER}"></div>
<div class="a" style="left:160px;top:330px;width:1500px;font-size:44px;line-height:1.4">
<div style="height:110px;display:flex;align-items:center;gap:28px"><span style="width:26px;height:26px;background:{GREEN};flex:none"></span>First point, in one plain sentence</div>
<div style="height:110px;display:flex;align-items:center;gap:28px"><span style="width:26px;height:26px;background:{GREEN};flex:none"></span>Second point, in one plain sentence</div>
<div style="height:110px;display:flex;align-items:center;gap:28px"><span style="width:26px;height:26px;background:{GREEN};flex:none"></span>Third point, in one plain sentence</div></div>
{foot("#3A4A43", "hackrow-icon-mark.svg")}''')
d4 = P("Two columns", f'''
<div class="a h" style="left:110px;top:96px;font-size:84px">Two things side by side</div>
<div class="a ch" style="--c:36px;left:110px;top:290px;width:830px;height:600px;background:{MINT};padding:64px">
<div class="h" style="font-size:180px;color:{GREEN}">[A]</div><div class="h" style="font-size:60px;margin-top:30px">[Left title]</div>
<div style="font-size:34px;line-height:1.5;margin-top:20px;color:#3A4A43">Short text for the left side.</div></div>
<div class="a ch" style="--c:36px;left:980px;top:290px;width:830px;height:600px;background:{INK};color:#fff;padding:64px">
<div class="h" style="font-size:180px;color:{AMBER}">[B]</div><div class="h" style="font-size:60px;margin-top:30px">[Right title]</div>
<div style="font-size:34px;line-height:1.5;margin-top:20px;color:{MINT}">Short text for the right side.</div></div>''')
d5 = P("Big number", f'''
<div class="a h" style="left:110px;top:120px;font-size:520px;color:{GREEN};letter-spacing:-.05em">120</div>
<div class="a h" style="left:110px;top:700px;width:1300px;font-size:84px">[What the number counts]</div>
<div class="a" style="left:110px;top:820px;font-size:36px;color:#3A4A43">[Source of the number]</div>
{markrow(4, "#DCE3DE", 3, 120, 40, "right:110px;top:160px;flex-direction:column")}
{foot("#3A4A43", "hackrow-icon-mark.svg")}''')
d6 = P("End", f'''
{markrow(9, "#0E6A4A", 4, 150, 50, "left:110px;top:150px")}
<img class="a" src="{L}hackrow-logo-on-green.svg" style="left:110px;top:520px;width:1000px">
<div class="a h" style="left:110px;top:800px;font-size:64px;color:#fff">{WEB}</div>''', GREEN)
doc("slide-deck-1920x1080", 1920, 1080, [d1, d2, d3, d4, d5, d6])

# ======================= Certificate, A4 landscape =======================
cert = P("Certificate, split", f'''
<div class="a dots" style="left:0;top:0;bottom:0;width:78mm;background-color:{INK}"></div>
{mark(GREEN, AMBER, "left:-14mm;bottom:22mm;width:92mm;height:78mm")}
<img class="a" src="{L}hackrow-logo-on-ink.svg" style="left:12mm;top:16mm;width:54mm">
<div class="a" style="left:12mm;top:30mm;font-size:9pt;color:{MINT}">{WEB}</div>

<div class="a h" style="left:96mm;top:36mm;width:180mm;font-size:40pt">Certificate of <span class="m">[participation]</span></div>
<div class="a" style="left:96mm;top:72mm;font-size:13pt;color:#3A4A43">This is to certify that</div>

<div class="a h" style="left:96mm;top:84mm;font-size:44pt;color:{GREEN};white-space:nowrap">[Participant name]</div>
<div class="a" style="left:96mm;top:116mm;width:175mm;font-size:14pt;line-height:1.5">took part in [event name], held [online] on [date].</div>
<div class="a" style="left:96mm;bottom:26mm;width:62mm;border-top:1.2pt solid {INK};padding-top:3mm;font-size:11pt"><b>[Name]</b><br><span style="color:#3A4A43">[Role], HackRow</span></div>
<div class="a" style="left:168mm;bottom:26mm;width:62mm;border-top:1.2pt solid {INK};padding-top:3mm;font-size:11pt"><b>[Name]</b><br><span style="color:#3A4A43">[Role], HackRow</span></div>
<div class="a" style="right:16mm;bottom:26mm;font-size:9pt;color:#3A4A43;text-align:right">Certificate ID<br><b style="color:{INK}">[HR-0000]</b></div>
<div class="a" style="left:78mm;right:0;bottom:0;height:5mm;background:{GREEN}"></div>''')

# Classic: chamfered green frame on paper (the first design)
cert_classic = P("Certificate, classic", f"""
<div class="a ch" style="--c:10mm;inset:8mm;background:{GREEN}"></div>
<div class="a ch" style="--c:8mm;inset:11mm;background:{PAPER}"></div>
<img class="a" src="{L}hackrow-logo.svg" style="left:26mm;top:24mm;width:62mm">
<div class="a" style="right:26mm;top:27mm;font-size:11pt;font-weight:600;color:{GREEN}">{WEB}</div>
<div class="a h" style="left:26mm;top:56mm;font-size:40pt">Certificate of <span class="m">[participation]</span></div>
<div class="a" style="left:26mm;top:84mm;font-size:15pt;color:#3A4A43">This is to certify that</div>
<div class="a h" style="left:26mm;top:94mm;font-size:54pt;color:{GREEN};white-space:nowrap">[Participant name]</div>
<div class="a" style="left:26mm;top:126mm;width:200mm;font-size:16pt;line-height:1.5">took part in [event name], held [online] on [date].</div>
<div class="a" style="left:26mm;bottom:28mm;width:74mm;border-top:1.2pt solid {INK};padding-top:3mm;font-size:12pt"><b>[Name]</b><br><span style="color:#3A4A43">[Role], HackRow</span></div>
<div class="a" style="left:112mm;bottom:28mm;width:74mm;border-top:1.2pt solid {INK};padding-top:3mm;font-size:12pt"><b>[Name]</b><br><span style="color:#3A4A43">[Role], HackRow</span></div>
<div class="a" style="right:26mm;bottom:30mm;font-size:10pt;color:#3A4A43;text-align:right">Certificate ID<br><b style="color:{INK}">[HR-0000]</b></div>
{mark("#E4EEE8", "#FBEBC8", "right:30mm;top:72mm;width:60mm;height:51mm")}""")

# Award: for winners, on green, place inside brackets
cert_award = P("Certificate, award", f"""
<div class="a dots" style="inset:0"></div>
{lbr("#0E6A4A", "left:14mm;top:58mm;width:30mm;height:66mm")}{rbr("#0E6A4A", "right:14mm;top:58mm;width:30mm;height:66mm")}
<img class="a" src="{L}hackrow-logo-on-green.svg" style="left:0;right:0;margin:auto;top:18mm;width:62mm">
<div class="a" style="left:0;right:0;top:40mm;text-align:center;font-size:13pt;font-weight:600;color:{MINT}">Certificate of achievement</div>
<div class="a h" style="left:0;right:0;top:52mm;text-align:center;font-size:64pt;color:{AMBER}">[1st place]</div>
<div class="a" style="left:0;right:0;top:86mm;text-align:center;font-size:14pt;color:{MINT}">awarded to</div>
<div class="a h" style="left:0;right:0;top:95mm;text-align:center;font-size:38pt;color:#fff">[Team or participant name]</div>
<div class="a" style="left:0;right:0;top:122mm;text-align:center;font-size:15pt;color:#fff">for [project name] at [event name], [date].</div>
<div class="a ch" style="--c:6mm;left:40mm;right:40mm;bottom:16mm;height:36mm;background:{INK};display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;padding:0 12mm;color:#fff;font-size:11pt">
<div><b>[Name]</b><br><span style="color:{MINT}">[Role], HackRow</span></div><div><b>[Name]</b><br><span style="color:{MINT}">[Role], HackRow</span></div>
<div style="text-align:right;color:{MINT}">Certificate ID<br><b style="color:#fff">[HR-0000]</b></div></div>""", GREEN)

doc("certificate-a4-landscape", "297mm", "210mm", [cert, cert_classic, cert_award], px=False)

# ======================= Letterhead, A4 =======================
lh = P("Letterhead", f'''
<img class="a" src="{L}hackrow-logo.svg" style="left:20mm;top:18mm;width:50mm">
<div class="a" style="right:20mm;top:18mm;text-align:right;font-size:9pt;line-height:1.6;color:#3A4A43">{WEB}<br>[email address]</div>
<div class="a" style="left:20mm;top:38mm;width:170mm;font-size:11pt;line-height:1.6">[Date]<br><br>[Recipient name]<br>[Organisation]<br><br>Dear [name],<br><br>Write the letter here. Body text is Onest at 11 pt with 1.6 line spacing.<br><br>Yours sincerely,<br><br><br>[Name]<br><span style="color:#3A4A43">[Role], HackRow</span></div>
<div class="a" style="left:0;right:0;bottom:0;height:16mm;background:{INK}"></div>
{markrow(12, "#1E3A2F", 5, 34, 14, "left:20mm;bottom:3.2mm")}''', "#fff")
doc("letterhead-a4", "210mm", "297mm", [lh], px=False)
print("ok")
