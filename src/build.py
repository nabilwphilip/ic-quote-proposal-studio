"""Rebuild assets/app.js from the source parts:  python3 src/build.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent
js = (root / "_mvp_shared.js.txt").read_text().split("\n")
i18n = "\n".join(js[8:120]); docs = "\n".join(js[278:419]); pdf = "\n".join(js[447:514])
docs = docs.replace("q=quotes.find(x=>x.id===p.quote)||null", "q=QC[p.quote]||null")
docs = docs.replace(re.search(r"\nfunction drawThumbs\(\)\{.*?\n", docs).group(0), "\n")
P = lambda f: (root / f).read_text()
out = "\n".join([P("head.js"), i18n, P("data.js"), P("views.js"), docs, P("tail.js"), P("extra.js"), P("crm.js"), P("import.js"), pdf, P("events.js")])
(root / ".bundle.js").write_text(out)
css = (root / "ui.css").read_text() + "\n" + (root / "doc.css").read_text()


# ---- production bundle: minify + content hash, then point index.html at the hashed files ----
import hashlib, subprocess, glob, os
ES = "/home/claude/tools/node_modules/.bin/esbuild"
A = root.parent / "assets"
for old in glob.glob(str(A / "app.*.min.*")): os.remove(old)
def bundle(src, ext, loader):
    r = subprocess.run([ES, "--minify", f"--loader={loader}", "--charset=utf8", "--legal-comments=none"] + (["--target=es2020"] if ext == "js" else []),
                       input=src, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)
    h = hashlib.sha256(r.stdout.encode()).hexdigest()[:10]
    name = f"app.{h}.min.{ext}"
    (A / name).write_text(r.stdout)
    print(name, len(r.stdout), "bytes")
    return name
jsn, cssn = bundle(out, "js", "js"), bundle(css, "css", "css")
ix = (root.parent / "index.html").read_text()
ix = re.sub(r'href="/assets/app[^"]*\.css"', f'href="/assets/{cssn}"', ix)
ix = re.sub(r'src="/assets/app[^"]*\.js"', f'src="/assets/{jsn}"', ix)
(root.parent / "index.html").write_text(ix)
