"""Generate local, browser-readable editions of the two Markdown documents."""
from pathlib import Path
import re,markdown

style="""
:root{color-scheme:dark;--base:#0b1417;--ink:#e7e9dc;--muted:#a8b8b2;--line:#364845;--amber:#f0c07e;--aqua:#92d8c9;--wide:min(100%,1240px)}
*{box-sizing:border-box}
body{max-width:1640px;margin:auto;padding:0 clamp(18px,4vw,86px);background:var(--base);color:var(--ink);font:20px/1.67 Georgia,serif}
a{color:var(--aqua);text-underline-offset:.2em;text-decoration-thickness:1px}
a:hover,a:focus{color:var(--amber)}
header,footer,nav{display:flex;align-items:center;justify-content:space-between;gap:12px 26px;flex-wrap:wrap;font:500 14px/1.4 system-ui,sans-serif}
header,footer{padding:21px 0;border-bottom:1px solid var(--line)}
footer{margin-top:72px;border:0;border-top:1px solid var(--line);padding-bottom:44px}
nav a,.label{text-decoration:none;color:var(--muted)}
.label{font-size:11px;text-transform:uppercase;letter-spacing:.18em;color:var(--amber)}
.play{background:var(--amber);color:#182322;padding:8px 14px;border-radius:4px}
.play:is(:hover,:focus){color:#071615;background:#ffdea8}
article{counter-reset:section}
article>*{margin:1em auto;width:min(100%,755px)}
article h1,figure,.table{width:var(--wide)}
h1,h2{font-weight:400;line-height:1.04;letter-spacing:-.035em;text-wrap:balance}
h1{font-size:clamp(40px,5.55vw,86px);max-width:1180px;text-align:center;margin:clamp(35px,5vw,74px) auto 45px;line-height:1.06}
h1 em{font-weight:400;color:var(--amber)}
h2{counter-increment:section;border-top:1px solid var(--line);padding-top:30px;font-size:clamp(34px,4vw,47px);margin:70px auto 28px}
h2:before{display:block;content:counter(section,decimal-leading-zero);font:500 14px/1.3 ui-monospace,monospace;letter-spacing:.1em;color:var(--amber);margin:0 0 15px}
figure{margin:40px auto}
figure:first-of-type{width:100%;margin-top:0}
figure img{display:block;width:100%;height:auto;background:#091215;cursor:zoom-in}
figcaption{font:15px/1.56 system-ui,sans-serif;color:var(--muted);max-width:820px;margin:14px auto 0}
figure:first-of-type+p{font:normal clamp(27px,3vw,34px)/1.34 Georgia,serif;letter-spacing:-.018em;color:#ffdfaa;margin-top:1.5em}
figure:first-of-type+p strong{font-weight:400}
blockquote{border-left:3px solid var(--amber);padding:17px 26px;background:#15282a;font:17px/1.6 system-ui,sans-serif}
blockquote p{margin:0}
strong{color:#ffdda8}
pre,code{font:15px/1.65 ui-monospace,SFMono-Regular,Menlo,monospace;color:#cbe9df}
pre{background:#122326;border:1px solid #2d4947;border-radius:5px;padding:17px 22px;overflow-x:auto}
code{overflow-wrap:anywhere}
pre code{font-size:14px}
.table{overflow-x:auto;margin:31px auto}
table{width:100%;min-width:720px;border-collapse:collapse;font:15px/1.52 system-ui,sans-serif;font-variant-numeric:tabular-nums}
td,th{border-bottom:1px solid #2c403e;padding:12px 16px;vertical-align:top}
th{color:var(--amber);text-align:left;background:#1a2c2d;font-weight:600}
td:first-child{width:23%}
tbody tr:nth-child(even){background:#101d20}
ul{padding-left:22px}
li{margin:10px auto}
@media(max-width:720px){
 body{font-size:18px}
 h1{text-align:left;margin-bottom:26px}
 h2{margin-top:44px}
 nav{gap:12px 14px;font-size:13px}
 figure{margin:26px auto}
 figcaption{font-size:14px}
 pre{padding:12px}
 .play{padding:7px 10px}
}
@media print{
 :root{--ink:#141a19;--base:white;--muted:#44524d;--amber:#8b5522;--aqua:#14675a;color-scheme:light}
 body{font-size:12pt;padding:0}
 header,footer{display:none}
 h1,h2{font-size:24pt}
 figure,pre,blockquote{break-inside:avoid}
 th,blockquote,pre,tbody tr:nth-child(even){background:#e8f3ed}
 table{min-width:0;font-size:9pt}
 pre{white-space:pre-wrap}
 strong,code{color:#26342f}
}
"""

def read_md(path):
    return markdown.markdown(Path(path).read_text(),extensions=['fenced_code','tables'])

def edition(name):
    article=name=='RETROSPECTIVE'
    body=read_md(name+'.md')
    title=re.search('<h1>(.*?)</h1>',body)[1]
    if article:
        body=body.replace('The King’s Surveyor in Three.js','<br><em>The King’s Surveyor</em> in Three.js',1)
    else:
        body=body.replace(' · Fidelity assessment','<br><em>Fidelity assessment</em>',1)
    body=body.replace('href="FIDELITY.md"', 'href="FIDELITY.html"').replace('href="RETROSPECTIVE.md"', 'href="RETROSPECTIVE.html"')
    def fig(m):
        image,caption=m.groups()
        src=re.search(r'src="([^"]+)"',image)[1]
        return f'<figure><a href="{src}" aria-label="Open full-size illustration">{image}</a><figcaption>{caption}</figcaption></figure>'
    body=re.sub(r'<p>(<img [^>]+>)</p>\s*<p><em>(.*?)</em></p>',fig,body)
    body=body.replace('<table>', '<div class="table"><table>').replace('</table>', '</table></div>')
    other='<a href="FIDELITY.html">Assessment</a>' if article else '<a href="RETROSPECTIVE.html">Retrospective</a>'
    nav=f'<nav><a href="docs/gallery.html">Gallery</a>{other}<a href="{name}.md">Markdown</a><a href="Play.html" class="play">Play chamber ↗</a></nav>'
    label='The chamber &nbsp; / &nbsp; '+('Technical retrospective' if article else 'Fidelity assessment')
    return f'''<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>{title}</title>
<style>{style}</style>
<header><span class="label">{label}</span>{nav}</header>
<main><article>
{body}
</article></main>
<footer><span class="label">{label}</span>{nav}</footer>
</html>
'''

if __name__=='__main__':
    for name in ['RETROSPECTIVE','FIDELITY']:
        Path(name+'.html').write_text(edition(name))
