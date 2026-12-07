"""HackRow kit, part 2: pattern PNGs and backgrounds, ready social banners, highlight covers,
Meet backgrounds, event kit and the sponsor deck. Run: python gen_kit2.py <kit folder>"""
import sys, os, subprocess, pathlib
K = sys.argv[1]
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
IMG_SRC = os.path.join(K, "source", "images"); os.makedirs(IMG_SRC, exist_ok=True)
TPL_SRC = os.path.join(K, "source", "templates")
PAPER, INK, GREEN, MINT, AMBER, MUTED = "#FBFBF7", "#11261E", "#13805A", "#DDF1E6", "#F2B33D", "#3A4A43"
WEB = "hackrow.club"
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&family=Tektur:wght@700;800&display=swap" rel="stylesheet">'
LB = "0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22"
RB = "118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22"
LOGO = "../../01-logo/"; PAT = "../../04-pattern/"
TILE = {"paper": (1056, 608), "mint": (1056, 608), "green": (1056, 608), "ink": (1056, 608)}
BASE = f"""*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:Onest,sans-serif;color:{INK};overflow:hidden}}
.h{{font-family:Tektur,sans-serif;font-weight:800;letter-spacing:-.01em;line-height:1.05}}
.a{{position:absolute}}
.pat{{background-repeat:repeat}}
.ch{{clip-path:polygon(var(--c,24px) 0,100% 0,100% calc(100% - var(--c,24px)),calc(100% - var(--c,24px)) 100%,0 100%,0 var(--c,24px))}}
.m{{background:linear-gradient(transparent 58%,{AMBER} 58%,{AMBER} 88%,transparent 88%);padding:0 .06em}}"""

def mark(col, bar, style):
    return (f'<svg viewBox="0 0 118 100" class="a" style="{style}"><polygon points="{LB}" fill="{col}"/>'
            f'<polygon points="{RB}" fill="{col}"/><rect x="46" y="39" width="26" height="22" fill="{bar}"/></svg>')

def pat(v, scale=0.5):
    w, h = TILE[v]
    return f"background-image:url({PAT}hackrow-pattern-bracket-rows-{v}.svg);background-size:{w*scale:.0f}px {h*scale:.0f}px"

def shot(path_png, w, h, body, bg=PAPER, extra_css=""):
    """write an html page and screenshot it at exactly w x h"""
    name = os.path.splitext(os.path.basename(path_png))[0]
    html = os.path.join(IMG_SRC, name + ".html")
    open(html, "w", encoding="utf-8").write(
        f'<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}<style>{BASE}body{{width:{w}px;height:{h}px;position:relative;background:{bg}}}{extra_css}</style></head><body>{body}</body></html>')
    os.makedirs(os.path.dirname(path_png), exist_ok=True)
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--virtual-time-budget=10000"] + (["--default-background-color=00000000"] if bg == "transparent" else []) + [ f"--window-size={w},{h}",
                    f"--screenshot={path_png}", pathlib.Path(html).as_uri()],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    print("png", os.path.relpath(path_png, K))

def pdfdoc(name, w, h, pages, unit="px"):
    if unit == "px":
        size = f"@page{{size:{w*0.75}pt {h*0.75}pt;margin:0}}.pg{{width:{w}px;height:{h}px}}"
    else:
        size = f"@page{{size:{w} {h};margin:0}}.pg{{width:{w};height:{h}}}"
    css = f"{BASE}body{{overflow:visible}}.pg{{position:relative;overflow:hidden;break-after:page}}.pg:last-child{{break-after:auto}}{size}"
    open(os.path.join(TPL_SRC, name + ".html"), "w", encoding="utf-8").write(
        f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>HackRow {name}</title>{FONTS}<style>{css}</style></head><body>{"".join(pages)}</body></html>')
    print("tpl", name)

def pg(body, bg=PAPER, style=""):
    return f'<div class="pg" style="background:{bg};{style}">{body}</div>'

P4 = os.path.join(K, "04-pattern"); P5 = os.path.join(K, "05-social"); P9 = os.path.join(K, "09-backgrounds")
LOGO_FOR = {"paper": "hackrow-logo.svg", "mint": "hackrow-logo.svg", "green": "hackrow-logo-on-green.svg", "ink": "hackrow-logo-on-ink.svg"}
BG = {"paper": PAPER, "mint": MINT, "green": GREEN, "ink": INK}

# ---------- 04 pattern: PNG tiles (2x) and plain backgrounds for posts, stories, slides ----------
for v, (w, h) in TILE.items():
    shot(os.path.join(P4, "tiles", f"hackrow-pattern-bracket-rows-{v}-tile.png"), w, h,
         f'<div class="a pat" style="inset:0;{pat(v, 1)}"></div>', BG[v])
for v in TILE:
    for (lab, w, h) in [("post-1080x1350", 1080, 1350), ("story-1080x1920", 1080, 1920), ("slide-1920x1080", 1920, 1080)]:
        shot(os.path.join(P4, "backgrounds", f"pattern-{v}-{lab}.png"), w, h,
             f'<div class="a pat" style="inset:0;{pat(v, 0.5)}"></div>', BG[v])

# ---------- 05 social: ready banners, logo and website on the right ----------
def banner(fname, w, h, box):
    """box = (right, top, logo width) for the logo plate; the profile picture covers the lower left"""
    r, t, lw = box
    body = (f'<div class="a pat" style="inset:0;{pat("ink", 0.5)}"></div>'
            f'<div class="a ch" style="--c:{int(lw*0.06)}px;right:{r}px;top:{t}px;background:{INK};padding:{int(lw*0.09)}px {int(lw*0.11)}px;">'
            f'<img src="{LOGO}hackrow-logo-on-ink.svg" style="width:{lw}px;display:block">'
            f'<div style="margin-top:{int(lw*0.07)}px;font-size:{int(lw*0.065)}px;font-weight:600;color:{MINT};text-align:right">{WEB}</div></div>'
            f'<div class="a" style="left:0;right:0;bottom:0;height:{max(8,int(h*0.025))}px;background:{GREEN}"></div>')
    shot(os.path.join(P5, "banners", fname), w, h, body, INK)
banner("linkedin-banner-1584x396.png", 1584, 396, (96, 74, 500))
banner("x-header-1500x500.png", 1500, 500, (96, 116, 500))
# YouTube safe area: the centre 1546 x 423 (x 507-2053, y 508-931); keep the plate inside it, right of centre
banner("youtube-banner-2560x1440.png", 2560, 1440, (2560-2013, 548, 560))

# Instagram highlight covers: the app crops a circle from the centre
HL = ["About", "Team", "Events", "Sponsors", "Updates", "FAQ"]
for i, word in enumerate(HL):
    lit = i == 0
    body = (f'<div class="a pat" style="inset:0;{pat("green", 0.75)}"></div>'
            f'<div class="a" style="left:190px;top:610px;width:700px;height:700px;border-radius:50%;background:{GREEN}"></div>'
            + mark("#FFFFFF", AMBER, "left:430px;top:760px;width:220px;height:186px")
            + f'<div class="a h" style="left:0;right:0;top:1000px;text-align:center;font-size:104px;color:#fff">{word}</div>')
    shot(os.path.join(P5, "highlight-covers", f"highlight-{word.lower()}-1080x1920.png"), 1080, 1920, body, GREEN)

# ---------- 09 backgrounds: video-call backgrounds (logo top right, centre kept quiet) ----------
for v in ["paper", "ink"]:
    body = (f'<div class="a pat" style="inset:0;{pat(v, 0.5)}"></div>'
            f'<div class="a" style="left:420px;right:420px;top:0;bottom:0;background:linear-gradient(90deg,transparent,{BG[v]} 30%,{BG[v]} 70%,transparent)"></div>'
            f'<div class="a ch" style="--c:18px;right:64px;top:56px;background:{BG[v]};padding:22px 28px"><img src="{LOGO}{LOGO_FOR[v]}" style="width:300px;display:block"></div>')
    shot(os.path.join(P9, f"video-call-background-{v}-1920x1080.png"), 1920, 1080, body, BG[v])

# ---------- 06 templates: sponsor deck, 1920 x 1080 ----------
def foot(col):
    return f'<div class="a" style="left:120px;bottom:64px;font-size:24px;font-weight:600;color:{col}">{WEB}</div>'
def head(t, sub=""):
    s = f'<div style="font-size:32px;color:{MUTED};margin-top:20px;max-width:1300px;line-height:1.45">{sub}</div>' if sub else ""
    return f'<div class="a" style="left:120px;top:110px;right:120px"><div class="h" style="font-size:84px">{t}</div>{s}</div>'
cards = lambda items, top: f'<div class="a" style="left:120px;right:120px;top:{top}px;display:grid;grid-template-columns:repeat({len(items)},1fr);gap:32px">' + "".join(
    f'<div class="ch" style="--c:24px;background:{bg};color:{fg};padding:44px 40px;min-height:{mh}px"><div class="h" style="font-size:44px">{t}</div><div style="font-size:28px;line-height:1.5;margin-top:20px;opacity:.92">{b}</div></div>'
    for (t, b, bg, fg, mh) in items) + '</div>'
s1 = pg(f'<div class="a pat" style="inset:0;{pat("ink", 0.75)}"></div>'
        + f'<div class="a ch" style="--c:40px;left:120px;top:250px;width:1100px;background:{INK};padding:70px 80px">'
        f'<img src="{LOGO}hackrow-logo-on-ink.svg" style="width:560px;display:block">'
        f'<div class="h" style="font-size:96px;color:#fff;margin-top:60px">Sponsor <span style="background:{AMBER};color:{INK};padding:0 .1em">[event name]</span></div>'
        f'<div style="font-size:34px;color:{MINT};margin-top:28px">[Date] · [City]</div></div>' + foot(MINT), INK)
s2 = pg(head("About HackRow", "[Two or three sentences: who we are, what we run, and for whom.]")
        + cards([("[Number]", "[members / events / schools]", MINT, INK, 280), ("[Number]", "[participants expected]", MINT, INK, 280), ("[Number]", "[countries or cities]", MINT, INK, 280)], 520)
        + foot(GREEN))
s3 = pg(head("The event", "[What happens, over how many hours, and what participants build.]")
        + cards([("When", "[Date and hours]", "#fff", INK, 300), ("Where", "[Venue, city]", "#fff", INK, 300), ("Who", "[Who can take part]", "#fff", INK, 300), ("Format", "[Teams, tracks, judging]", "#fff", INK, 300)], 500)
        + foot(GREEN), PAPER, f"{pat('paper', 0.5)}".replace("background-image:", f"background-image:linear-gradient({PAPER} 0 440px, transparent 440px),").replace("background-size:", "background-size:100% 100%,"))
s4 = pg(head("Why sponsor us", "[The reasons a company would care. Use facts, not adjectives.]")
        + f'<div class="a" style="left:120px;right:120px;top:500px;display:grid;grid-template-columns:1fr 1fr;gap:28px 60px;font-size:34px;line-height:1.4">'
        + "".join(f'<div style="display:flex;gap:24px"><span style="width:22px;height:22px;background:{AMBER};margin-top:12px;flex:none"></span><span>[Reason {i}]</span></div>' for i in range(1, 5))
        + '</div>' + foot(GREEN))
tiers = [("[Tier 1]", "[Amount]", "[What the sponsor gets]", GREEN, "#fff"), ("[Tier 2]", "[Amount]", "[What the sponsor gets]", MINT, INK), ("[Tier 3]", "[Amount]", "[What the sponsor gets]", "#fff", INK)]
s5 = pg(head("Sponsor tiers")
        + f'<div class="a" style="left:120px;right:120px;top:300px;display:grid;grid-template-columns:repeat(3,1fr);gap:32px">'
        + "".join(f'<div class="ch" style="--c:28px;background:{bg};color:{fg};padding:56px 48px;height:560px;border:2px solid {GREEN}"><div class="h" style="font-size:52px">{n}</div><div class="h" style="font-size:72px;margin-top:24px">{a}</div><div style="font-size:30px;line-height:1.5;margin-top:40px">{g}</div></div>' for (n, a, g, bg, fg) in tiers)
        + '</div>' + foot(GREEN))
s6 = pg(head("Other ways to help", "[Prizes, free credits or tools, food, swag, mentors and judges.]")
        + cards([("[Prizes]", "[What and how many]", MINT, INK, 320), ("[Credits or tools]", "[For participants]", MINT, INK, 320), ("[Mentors and judges]", "[From your team]", MINT, INK, 320)], 500)
        + foot(GREEN))
s7 = pg(f'<div class="a pat" style="inset:0;{pat("green", 0.75)}"></div>'
        + f'<div class="a ch" style="--c:40px;left:120px;top:300px;width:1000px;background:{GREEN};padding:70px 80px;color:#fff">'
        f'<div class="h" style="font-size:96px">Let\'s talk</div>'
        f'<div style="font-size:36px;margin-top:40px;line-height:1.6">[Name], [Role]<br>hello@hackrow.club<br>{WEB}</div></div>', GREEN)
pdfdoc("sponsor-deck-1920x1080", 1920, 1080, [s1, s2, s3, s4, s5, s6, s7])

# ---------- 08 event kit (print PDFs) ----------
ROLES = [("Participant", GREEN, "#fff"), ("Mentor", AMBER, INK), ("Judge", MINT, INK), ("Organiser", INK, "#fff")]
badges = []
for role, bg, fg in ROLES:
    badges.append(pg(
        f'<div class="a pat" style="left:0;right:0;top:0;height:42mm;{pat("ink", 0.25)}"></div>'
        f'<img class="a" src="{LOGO}hackrow-logo-on-ink.svg" style="left:8mm;top:14mm;width:54mm;background:{INK};padding:3mm 4mm">'
        f'<div class="a h" style="left:8mm;right:8mm;top:58mm;font-size:30pt">[First name]</div>'
        f'<div class="a" style="left:8mm;right:8mm;top:74mm;font-size:13pt;color:{MUTED}">[Last name]</div>'
        f'<div class="a" style="left:8mm;right:8mm;top:86mm;font-size:12pt;color:{MUTED}">[Team or organisation]</div>'
        f'<div class="a h" style="left:0;right:0;bottom:0;height:24mm;background:{bg};color:{fg};font-size:20pt;display:flex;align-items:center;padding-left:8mm">{role}</div>'))
pdfdoc("event-name-badges-100x140mm", "100mm", "140mm", badges, unit="mm")

st = pg(f'''<div class="a" style="left:15mm;top:15mm;font-size:11pt;color:{MUTED}">HackRow stickers. Cut lines are the outer edges. Print on sticker paper at 100%.</div>
<div class="a" style="left:15mm;top:28mm;display:grid;grid-template-columns:repeat(3,58mm);gap:8mm">
<div class="ch" style="--c:5mm;height:58mm;background:{GREEN};display:flex;align-items:center;justify-content:center"><img src="{LOGO}hackrow-icon-mark-white.svg" style="width:38mm"></div>
<div style="height:58mm;border-radius:50%;background:{INK};display:flex;align-items:center;justify-content:center"><img src="{LOGO}hackrow-icon-mark.svg" style="width:36mm"></div>
<div class="ch" style="--c:5mm;height:58mm;background:{MINT};display:flex;align-items:center;justify-content:center"><img src="{LOGO}hackrow-icon-mark.svg" style="width:38mm"></div>
<div class="ch" style="--c:5mm;grid-column:span 3;height:40mm;background:{INK};display:flex;align-items:center;justify-content:center"><img src="{LOGO}hackrow-logo-on-ink.svg" style="width:120mm"></div>
<div class="ch" style="--c:5mm;grid-column:span 2;height:40mm;background:{PAPER};border:0.6mm solid {INK};display:flex;align-items:center;justify-content:center"><img src="{LOGO}hackrow-logo.svg" style="width:96mm"></div>
<div class="ch" style="--c:5mm;height:40mm;background:{GREEN};color:#fff;display:flex;align-items:center;justify-content:center" ><span class="h" style="font-size:18pt">{WEB}</span></div>
<div class="ch" style="--c:5mm;grid-column:span 3;height:40mm;{pat("ink", 0.25)};display:flex;align-items:center;justify-content:center"><img src="{LOGO}hackrow-icon-tile.svg" style="width:26mm"></div>
</div>''')
pdfdoc("event-sticker-sheet-a4", "210mm", "297mm", [st], unit="mm")

SIGNS = [("Welcome to", "[Event name]", True), ("Registration", "→", False), ("Hacking area", "→", False), ("Food and drinks", "→", False), ("Help desk", "→", False), ("Quiet room", "→", False)]
signs = []
for top, big, welcome in SIGNS:
    if welcome:
        signs.append(pg(f'<div class="a pat" style="inset:0;{pat("ink", 0.6)}"></div>'
            f'<div class="a ch" style="--c:10mm;left:20mm;right:20mm;top:60mm;background:{INK};padding:22mm 20mm;color:#fff">'
            f'<img src="{LOGO}hackrow-logo-on-ink.svg" style="width:150mm;display:block">'
            f'<div class="h" style="font-size:44pt;margin-top:24mm;color:{MINT}">{top}</div><div class="h" style="font-size:64pt;margin-top:6mm">{big}</div>'
            f'<div style="font-size:20pt;margin-top:18mm;color:{MINT}">[Date] · {WEB}</div></div>', INK))
    else:
        signs.append(pg(f'<div class="a" style="left:0;right:0;top:0;height:60mm;{pat("green", 0.5)}"></div>'
            f'<img class="a" src="{LOGO}hackrow-logo.svg" style="left:20mm;bottom:20mm;width:90mm">'
            f'<div class="a h" style="left:20mm;right:20mm;top:110mm;font-size:84pt">{top}</div>'
            f'<div class="a" style="left:20mm;top:190mm"><svg viewBox="0 0 120 60" style="width:120mm;height:60mm"><path d="M0 24h86V4l34 26-34 26V36H0z" fill="{GREEN}"/></svg></div>'
            f'<div class="a" style="right:20mm;bottom:22mm;font-size:12pt;color:{MUTED}">Rotate the arrow to point the way</div>'))
pdfdoc("event-signs-a3", "297mm", "420mm", signs, unit="mm")

# T-shirt print files (transparent PNG, 3600 x 4200 = 30 x 35 cm at 300 dpi)
TS = os.path.join(K, "08-event", "t-shirt"); os.makedirs(TS, exist_ok=True)
shot(os.path.join(TS, "tshirt-front-chest-logo-ink.png"), 3600, 1400,
     f'<img class="a" src="{LOGO}hackrow-logo.svg" style="left:300px;top:300px;width:3000px">', "transparent", "html,body{background:transparent!important}")
shot(os.path.join(TS, "tshirt-front-chest-logo-white.png"), 3600, 1400,
     f'<img class="a" src="{LOGO}hackrow-logo-one-colour-white.svg" style="left:300px;top:300px;width:3000px">', "transparent", "html,body{background:transparent!important}")
rows = "".join(mark("#FFFFFF" if (r, c) != (2, 3) else AMBER, AMBER if (r, c) != (2, 3) else INK,
                    f"left:{300+c*560}px;top:{500+r*620}px;width:420px;height:356px;opacity:{1 if (r,c)==(2,3) else .9}") for r in range(5) for c in range(6))
shot(os.path.join(TS, "tshirt-back-bracket-rows-white.png"), 3600, 4200,
     rows + f'<div class="a h" style="left:0;right:0;bottom:250px;text-align:center;font-size:260px;color:#fff">{WEB}</div>',
     "transparent", "html,body{background:transparent!important}")
print("done")
