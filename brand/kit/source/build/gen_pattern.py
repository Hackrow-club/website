import os, sys
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
LB="0,0 36,0 46,10 46,90 36,100 0,100 0,78 20,78 20,22 0,22"
RB="118,0 82,0 72,10 72,90 82,100 118,100 118,78 98,78 98,22 118,22"
def mark(x,y,s,col,bar):
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({s})"><polygon points="{LB}" fill="{col}"/>'
            f'<polygon points="{RB}" fill="{col}"/><rect x="46" y="39" width="26" height="22" fill="{bar}"/></g>')
# tile: 8 columns x 6 rows, brick offset, two lit marks
COLS,ROWS=12,8; H=40; S_=H/100; W=118*S_; PX=88; PY=76
TW=COLS*PX; TH=ROWS*PY
LIT={(2,1),(9,3),(5,6)}
VARIANTS={
 "paper": dict(bg="#FBFBF7", col="#DDF1E6", bar="#DDF1E6", lit="#13805A", litbar="#F2B33D"),
 "mint":  dict(bg="#DDF1E6", col="#C3E6D2", bar="#C3E6D2", lit="#13805A", litbar="#F2B33D"),
 "green": dict(bg="#13805A", col="#1A8F65", bar="#1A8F65", lit="#FBFBF7", litbar="#F2B33D"),
 "ink":   dict(bg="#11261E", col="#1C3A2E", bar="#1C3A2E", lit="#13805A", litbar="#F2B33D"),
}
def tile(v):
    g=[]
    for r in range(ROWS):
        off=(PX/2 if r%2 else 0)+20
        for c in range(-1,COLS+1):
            x=c*PX+off; y=r*PY+18
            lit=(c%COLS,r) in LIT
            g.append(mark(x,y,S_, v["lit"] if lit else v["col"], v["litbar"] if lit else v["bar"]))
    return g
for name,v in VARIANTS.items():
    body="".join(tile(v))
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" width="{TW}" height="{TH}" viewBox="0 0 {TW} {TH}">'
         f'<rect width="100%" height="100%" fill="{v["bg"]}"/>{body}</svg>')
    open(f"{OUT}/hackrow-pattern-bracket-rows-{name}.svg","w").write(svg)
print(TW,TH)
