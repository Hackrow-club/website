import sys, os
K = sys.argv[1]
L = "../01-logo/"
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;600&family=Tektur:wght@700;800&display=swap" rel="stylesheet">'
CSS = """
@page{size:1440pt 810pt;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--paper:#FBFBF7;--ink:#11261E;--green:#13805A;--mint:#DDF1E6;--amber:#F2B33D;--muted:#3A4A43}
body{font-family:Onest,sans-serif;color:var(--ink)}
.pg{position:relative;width:1920px;height:1080px;overflow:hidden;background:var(--paper);padding:110px 120px;break-after:page}
.pg:last-child{break-after:auto}
.h{font-family:Tektur,sans-serif;font-weight:800;letter-spacing:-.01em;line-height:1.08}
h2{font-family:Tektur;font-weight:800;font-size:72px;letter-spacing:-.01em}
.sub{font-size:30px;color:var(--muted);margin-top:16px;max-width:1300px;line-height:1.45}
.n{position:absolute;right:120px;top:120px;font-size:24px;color:var(--muted)}
.m{background:linear-gradient(transparent 58%,var(--amber) 58%,var(--amber) 88%,transparent 88%);padding:0 .06em}
.grid{display:grid;gap:32px;margin-top:64px}
.box{border:1px solid #DCE3DE;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;position:relative}
.cap{font-size:24px;color:var(--muted);margin-top:14px;line-height:1.4}
.cap b{color:var(--ink)}
.no{position:absolute;left:20px;top:16px;font-size:22px;font-weight:600;color:#B3261E}
.ch{clip-path:polygon(28px 0,100% 0,100% calc(100% - 28px),calc(100% - 28px) 100%,0 100%,0 28px)}
li{margin-bottom:18px}
"""
P = []
def pg(n, body, style=""):
    P.append(f'<div class="pg" style="{style}">{"" if n is None else f"<div class=n>{n}</div>"}{body}</div>')

pg(None, f'''<img src="{L}hackrow-logo.svg" style="width:900px;margin-top:250px">
<div class="h" style="font-size:56px;margin-top:80px">Brand guidelines</div>
<div class="sub">How to use the HackRow logo, colours, fonts and templates. Version 2, December 2026.</div>''')

pg("Logo", f'''<h2>The logo</h2><div class="sub">The H is drawn as ] - [ , two code brackets joined by an amber bar. It is the first letter of the name, so the logo reads HACKROW. ACK is ink and ROW is green.</div>
<div class="grid" style="grid-template-columns:1fr 1fr">
<div><div class="box" style="height:480px;background:var(--paper)"><div style="position:relative;padding:60px;outline:3px dashed #9FD3B9"><img src="{L}hackrow-logo.svg" style="width:620px;display:block"></div></div>
<div class="cap"><b>Clear space.</b> Keep empty space around the logo at least half the logo's height on every side (the dashed line).</div></div>
<div><div class="box" style="height:480px;gap:60px">
<div style="text-align:center"><img src="{L}hackrow-logo.svg" style="width:150px"><div class="cap">120 px / 30 mm</div></div>
<div style="text-align:center"><img src="{L}hackrow-icon-tile.svg" style="width:48px"><div class="cap">Icon below that</div></div></div>
<div class="cap"><b>Minimum size.</b> The full logo is never smaller than 120 px wide on screen or 30 mm in print. Smaller than that, use the icon.</div></div></div>''')

vers = [("hackrow-logo","#FBFBF7","Primary. Use on paper, white and mint."),("hackrow-logo-on-green","#13805A","On green."),
        ("hackrow-logo-on-ink","#11261E","On ink."),("hackrow-logo-one-colour-ink","#fff","One colour. For stamps, print in one colour, engraving."),
        ("hackrow-logo-one-colour-white","#13805A","One colour, white. Over photos with a dark area.")]
vb = "".join(f'<div><div class="box" style="height:210px;background:{bg}"><img src="{L}{f}.svg" style="width:78%"></div><div class="cap">{c}</div></div>' for f,bg,c in vers)
pg("Versions", f'''<h2>Which logo where</h2><div class="sub">Pick the file by the background. All files are in the logo folder as SVG (any size) and PNG.</div>
<div class="grid" style="grid-template-columns:repeat(3,1fr)">{vb}
<div><div class="box" style="height:210px;gap:40px"><img src="{L}hackrow-icon-tile.svg" style="width:120px"><img src="{L}hackrow-icon-mark.svg" style="width:120px"></div><div class="cap">Icon. Profile pictures, favicons, small spaces.</div></div></div>''')

bad = [("transform:scaleX(1.45)","Do not stretch or squash it"),("filter:hue-rotate(160deg)","Do not change its colours"),
       ("transform:rotate(-12deg)","Do not rotate it"),("filter:drop-shadow(8px 8px 6px rgba(0,0,0,.5))","Do not add shadows or effects")]
bb = "".join(f'<div><div class="box" style="height:240px;overflow:hidden"><span class="no">No</span><img src="{L}hackrow-logo.svg" style="width:62%;{s}"></div><div class="cap">{c}</div></div>' for s,c in bad)
bb += f'''<div><div class="box" style="height:240px;background:#8aa;overflow:hidden;background-image:repeating-linear-gradient(45deg,#6b8f7f 0 30px,#c9a46a 30px 60px)"><span class="no" style="background:#fff;padding:2px 8px;border-radius:6px">No</span><img src="{L}hackrow-logo.svg" style="width:62%"></div><div class="cap">Do not place it on busy photos or patterns</div></div>
<div><div class="box" style="height:240px"><span class="no">No</span><div class="h" style="font-size:64px">HackRow</div></div><div class="cap">Do not retype the logo in a font. Always use the files</div></div>'''
pg("Misuse", f'''<h2>Do not</h2><div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:48px">{bb}</div>''')

cols = [("Paper","#FBFBF7","#11261E","Page background"),("Ink","#11261E","#fff","Text and dark areas"),("Green","#13805A","#fff","Brand colour, buttons, big blocks"),
        ("Mint","#DDF1E6","#11261E","Soft fills, tags, cards"),("Amber","#F2B33D","#11261E","One highlight per design")]
cb = "".join(f'<div class="ch" style="height:300px;background:{h};color:{t};padding:36px;display:flex;flex-direction:column;border:1px solid #DCE3DE"><div class="h" style="font-size:40px">{n}</div><div style="font-size:26px;margin-top:8px">{h}</div><div style="font-size:22px;margin-top:auto">{r}</div></div>' for n,h,t,r in cols)
pairs = [("Ink on paper","#11261E","#FBFBF7","15.3","Any text"),("White on green","#fff","#13805A","4.9","Any text"),("Green on paper","#13805A","#FBFBF7","4.8","Any text"),
         ("Mint on green","#DDF1E6","#13805A","4.2","Headlines only, 24 px and up"),("Ink on amber","#11261E","#F2B33D","8.6","Any text"),("Amber on paper","#F2B33D","#FBFBF7","1.8","Never text, shapes only")]
pb = "".join(f'<div style="display:flex;align-items:center;gap:20px;font-size:24px"><span style="background:{b};color:{f};border:1px solid #DCE3DE;border-radius:8px;padding:8px 16px;font-weight:600;width:240px">{n}</span><b style="width:70px">{c}</b><span style="color:var(--muted)">{u}</span></div>' for n,f,b,c,u in pairs)
pg("Colours", f'''<h2>Colours: Field Green</h2><div class="grid" style="grid-template-columns:repeat(5,1fr);margin-top:48px">{cb}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px 60px;margin-top:56px">{pb}</div>
<div class="cap" style="margin-top:28px">Contrast is measured with the WCAG formula. Normal text needs 4.5 or more; large headlines need 3 or more.</div>''')

pg("Fonts", f'''<h2>Fonts</h2><div class="grid" style="grid-template-columns:1fr 1fr;margin-top:48px">
<div class="box" style="height:560px;flex-direction:column;align-items:flex-start;justify-content:flex-start;padding:56px">
<div class="cap" style="margin:0">Headlines: <b>Tektur</b>, weight 700 or 800</div>
<div class="h" style="font-size:120px;margin-top:30px">Aa Bb 123</div>
<div class="cap" style="margin-top:auto">Titles, numbers and short labels. Sentence case. Never for long paragraphs.</div></div>
<div class="box" style="height:560px;flex-direction:column;align-items:flex-start;justify-content:flex-start;padding:56px">
<div class="cap" style="margin:0">Text: <b>Onest</b>, weight 400 to 600</div>
<div style="font-size:120px;margin-top:30px;font-weight:600">Aa Bb 123</div>
<div class="cap" style="margin-top:auto">Paragraphs, captions, buttons. At least 24 px on a 1080 px post, 11 pt in print.</div></div></div>
<div class="cap" style="margin-top:36px">Both fonts are free on Google Fonts. Do not use other fonts in HackRow designs.</div>''')

pg("Graphic elements", f'''<h2>Graphic elements</h2><div class="sub">Four shapes, all taken from the logo. Use one or two per design. A fifth move: crop a giant H mark off the edge of the frame on covers and dark posts.</div>
<div class="grid" style="grid-template-columns:repeat(4,1fr)">
<div><div class="box" style="height:360px"><div class="h" style="font-size:54px">Build it <span class="m">now</span></div></div><div class="cap"><b>Amber bar.</b> The bar from the H, behind one word. Once per design.</div></div>
<div><div class="box" style="height:360px;flex-direction:column;gap:20px"><div style="display:flex;align-items:center;gap:16px"><span style="font-family:Tektur;font-weight:800;font-size:110px;color:var(--green)">[</span><span class="h" style="font-size:90px">24</span><span style="font-family:Tektur;font-weight:800;font-size:110px;color:var(--green)">]</span></div></div><div class="cap"><b>Brackets.</b> A left and right bracket around one number or one statement.</div></div>
<div><div class="box" style="height:360px"><div class="ch" style="width:300px;height:200px;background:var(--green)"></div></div><div class="cap"><b>Cut corners.</b> Panels cut at the top left and bottom right, like the corners of the brackets.</div></div>
<div><div class="box" style="height:360px;gap:12px"><svg viewBox="0 0 118 100" style="width:71px;height:60px"><polygon points="0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22" fill="#B9DCC9"/><polygon points="118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22" fill="#B9DCC9"/><rect x="46" y="39" width="26" height="22" fill="#B9DCC9"/></svg><svg viewBox="0 0 118 100" style="width:71px;height:60px"><polygon points="0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22" fill="#B9DCC9"/><polygon points="118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22" fill="#B9DCC9"/><rect x="46" y="39" width="26" height="22" fill="#B9DCC9"/></svg><svg viewBox="0 0 118 100" style="width:71px;height:60px"><polygon points="0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22" fill="#B9DCC9"/><polygon points="118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22" fill="#B9DCC9"/><rect x="46" y="39" width="26" height="22" fill="#B9DCC9"/></svg><svg viewBox="0 0 118 100" style="width:71px;height:60px"><polygon points="0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22" fill="#F2B33D"/><polygon points="118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22" fill="#F2B33D"/><rect x="46" y="39" width="26" height="22" fill="#11261E"/></svg><svg viewBox="0 0 118 100" style="width:71px;height:60px"><polygon points="0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22" fill="#B9DCC9"/><polygon points="118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22" fill="#B9DCC9"/><rect x="46" y="39" width="26" height="22" fill="#B9DCC9"/></svg></div><div class="cap"><b>The row.</b> A row of H marks with one in amber. For footers, banners and end slides.</div></div></div>''')

pg("Writing the name", f'''<h2>Writing the name</h2>
<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:56px;font-size:34px;line-height:1.5">
<div><div class="h" style="font-size:40px;color:var(--green)">Write</div><ul style="margin:24px 0 0 36px"><li><b>HackRow</b>, one word, capital H and R</li><li><b>hackrow.club</b> for the website, all lower case</li></ul></div>
<div><div class="h" style="font-size:40px;color:#B3261E">Not</div><ul style="margin:24px 0 0 36px"><li>Hackrow, Hack Row, Hack-Row</li><li>HACKROW in text (the logo only)</li></ul></div></div>''')

TILE = {"paper": (1056, 608), "mint": (1056, 608), "green": (1056, 608), "ink": (1056, 608)}
pb2 = "".join(f'''<div><div class="box" style="height:300px;background-image:url(../04-pattern/hackrow-pattern-bracket-rows-{v}.svg);background-size:528px 304px"></div><div class="cap"><b>{v.capitalize()}.</b> {d}</div></div>''' for v, d in [
    ("paper", "Quiet backgrounds: cards, slides, the website."), ("mint", "Light sections and stickers."),
    ("green", "Covers, end slides, banners."), ("ink", "Social banners, badges, dark posts.")])
pg("Pattern", f'''<h2>The pattern: bracket rows</h2><div class="sub">Rows of H marks, with three lit in amber or green. Ready backgrounds for posts, stories and slides are in the pattern folder.</div>
<div class="grid" style="grid-template-columns:repeat(4,1fr)">{pb2}</div>
<ul style="margin:48px 0 0 36px;font-size:28px;line-height:1.45;color:var(--ink)"><li>Put text on a solid panel or a plain part of the page, never straight on the pattern.</li>
<li>Scale the tile to a whole number of pixels (half size is 528 x 304), or thin lines show where tiles meet.</li><li>One pattern area per design.</li></ul>''')

kit = [("01-logo", "Logo and icon, SVG and PNG"), ("02-favicon", "Website icons"), ("03-colours-and-fonts", "Colour and font codes (CSS, JSON)"),
       ("04-pattern", "Bracket-rows tiles and ready backgrounds"), ("05-social", "Profile picture, group icon, LinkedIn, X and YouTube banners, Instagram highlight covers"),
       ("06-templates", "PDFs: posts, carousel, story, link preview, slide deck, sponsor deck, certificates, letterhead; email signature"),
       ("07-editable", "Google Slides and Docs (pptx, docx): slide deck, sponsor deck, certificates, letterhead"),
       ("08-event", "Name badges, sticker sheet, signs, T-shirt prints"), ("09-backgrounds", "Video-call backgrounds")]
pg("What is in the kit", f'''<h2>What is in the kit</h2><div class="sub">Text in square brackets is a placeholder: replace it, and delete what you do not need.</div>
<div style="display:grid;grid-template-columns:380px 1fr;gap:20px 40px;margin-top:48px;font-size:28px;line-height:1.35">{"".join(f'<div class="h" style="font-size:28px;color:var(--green)">{f}</div><div>{d}</div>' for f, d in kit)}</div>
<div class="cap" style="margin-top:40px">To edit in Google Slides or Docs, upload the file to Drive and open it. If a font looks different, select the text and pick Tektur or Onest.</div>''')

html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>HackRow brand guidelines</title>{FONTS}<style>{CSS}</style></head><body>{"".join(P)}</body></html>'
open(os.path.join(K, "source", "brand-guidelines.html"), "w", encoding="utf-8").write(html)
print(len(P), "pages")
