"""Rebuild assets/app.js from the source parts:  python3 src/build.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent
js = (root / "_mvp_shared.js.txt").read_text().split("\n")
i18n = "\n".join(js[8:120]); docs = "\n".join(js[278:419]); pdf = "\n".join(js[447:514])
docs = docs.replace("q=quotes.find(x=>x.id===p.quote)||null", "q=QC[p.quote]||null")
docs = docs.replace(re.search(r"\nfunction drawThumbs\(\)\{.*?\n", docs).group(0), "\n")
P = lambda f: (root / f).read_text()
out = "\n".join([P("head.js"), i18n, P("data.js"), P("views.js"), docs, P("tail.js"), P("extra.js"), pdf, P("events.js")])
(root.parent / "assets" / "app.js").write_text(out)
print("assets/app.js", len(out), "bytes")
css = (root / "ui.css").read_text() + "\n" + (root / "doc.css").read_text()
(root.parent / "assets" / "app.css").write_text(css)
print("assets/app.css", len(css), "bytes")
