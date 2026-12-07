import sys, os, glob, subprocess, pathlib, pymupdf
K = sys.argv[1]
T = os.path.join(K, "06-templates"); PV = os.path.join(T, "previews"); os.makedirs(PV, exist_ok=True)
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
only = sys.argv[2] if len(sys.argv) > 2 else ""
for html in sorted(glob.glob(os.path.join(K, "source", "templates", "*.html"))):
    name = os.path.basename(html)[:-5]
    if only and only not in name: continue
    pdf = os.path.join(T, name + ".pdf")
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--no-pdf-header-footer",
                    "--virtual-time-budget=15000", f"--print-to-pdf={pdf}", pathlib.Path(html).as_uri()],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    d = pymupdf.open(pdf)
    for i, p in enumerate(d):
        z = 1000 / max(p.rect.width, p.rect.height)
        p.get_pixmap(matrix=pymupdf.Matrix(z, z)).save(os.path.join(PV, f"{name}-{i+1}.png"))
    fonts = sorted({f[3] for p in d for f in p.get_fonts()})
    print(name, len(d), "pages", [round(x) for x in d[0].rect[2:]], fonts)
