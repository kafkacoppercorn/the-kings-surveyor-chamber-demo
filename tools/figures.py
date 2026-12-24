"""Lay out the article plates from actual browser images and measurements.

Run tools/effects.py and tools/explore.py first. The overlay labels, section
drawings and chart are HTML/SVG. All illustration paths resolve on localhost.
"""
from pathlib import Path
import subprocess
from math import sin,cos,pi
from capture import browser
from evidence import spectrum

out=Path('docs/figures')
out.mkdir(exist_ok=True)
gold='#f4c27e'
blue='#85ded0'
white='#f3f1df'

def plate(name,items,width=1600,cols=2,ratio='16/9',png=False):
    blocks=''
    for i,(label,src,*opts) in enumerate(items):
        color=gold if i%cols==0 else blue
        overlay,style=(opts+['',''])[:2]
        blocks+=f'<article><h2 style="color:{color}">{label}</h2><div class="frame"><img src="{src}" style="{style}">{overlay}</div></article>'
    markup=f'<div style="display:grid;grid-template-columns:repeat({cols},1fr);gap:6px;--ratio:{ratio}">{blocks}</div>'
    render(name,markup,width,png)

def render(name,markup,width=1440,png=True):
    p.set_content(f'''<base href="{url}"><style>
    *{{box-sizing:border-box}}body{{margin:0;color:{white};background:#080f12;font:24px/1.3 system-ui}}
    main{{width:{width}px;background:#091215}}article{{min-width:0;background:#0e1e21}}
    h2{{font:550 25px/1.14 system-ui;letter-spacing:.25px;margin:0;padding:17px 23px 18px}}
    .frame{{position:relative;overflow:hidden;aspect-ratio:var(--ratio)}}
    img,svg{{display:block;width:100%}}.frame svg{{position:absolute;inset:0}}
    svg text{{font-family:system-ui;fill:{white};font-size:23px}}
    svg .micro{{font-size:19px;fill:#9eb3b1}} svg .accent{{fill:{blue}}}svg .warm{{fill:{gold}}}
    svg .big{{font-size:28px;font-weight:600;letter-spacing:-.3px}}
    </style><main>{markup}</main>''')
    p.wait_for_function('[...document.images].every(x=>x.complete && x.naturalWidth)')
    p.locator('main').screenshot(path=out/(name+('.png' if png else '.jpg')),**({} if png else {'quality':96}))

def leader(x,y,w,label,points,color=gold):
    lines=''
    for ax,ay in points:
        ox=x if ax<x else x+w if ax>x+w else x+w/2
        lines+=f'<path d="M {ox} {y+25} L {ax} {ay}" stroke="#0a1318" stroke-width="7"/><path d="M {ox} {y+25} L {ax} {ay}" stroke="{color}" stroke-width="3"/><circle cx="{ax}" cy="{ay}" r="8" fill="{color}" stroke="#091418" stroke-width="3"/>'
    return lines+f'<rect x="{x}" y="{y}" width="{w}" height="51" rx="5" fill="#091418" stroke="{color}" stroke-width="2"/><text x="{x+14}" y="{y+34}" style="font-size:26px;font-weight:600;fill:{color}">{label}</text>'

def mark(*texts):
    return '<svg viewBox="0 0 960 540">'+''.join(texts)+'</svg>'

def section():
    # A schematic plan at left, a to-scale cut through one arch at right.
    shape='<svg viewBox="0 0 1440 603"><rect width="1440" height="603" fill="#0c1a1f"/>'
    shape+='<path d="M 680 40 V 565" stroke="#304441" stroke-width="2"/>'
    shape+='<text x="38" y="52" class="big">Why ten bays?</text><text x="720" y="52" class="big">Why do the scallops close?</text>'
    shape+='<g transform="translate(317,321)">'
    shape+='<circle r="235" fill="#344e47" stroke="#649589" stroke-width="2"/>'
    for j in range(10):
        a=pi*(2*j+1)/10
        x,y=188*cos(a),188*sin(a)
        shape+=f'<circle cx="{x}" cy="{y}" r="35.5" fill="#0e3039" stroke="#6b988a" stroke-width="2"/>'
    shape+='<circle r="188" fill="#0e3039"/><circle r="188" stroke="#8cbaad" stroke-dasharray="4 7" fill="none"/>'
    shape+='<path d="M -35 -239 V -135 H 35 V -239" fill="#4a6257" stroke="#b3c8aa" stroke-width="2"/><rect x="-14" y="-239" width="28" height="115" fill="#43a697"/>'
    shape+='<circle r="79" fill="none" stroke="#bd915b" stroke-width="5" stroke-dasharray="418 80" transform="rotate(224)"/>'
    shape+='<circle r="19" fill="#dca56b"/><path d="M -263 0 H 254" stroke="#8bb4ab" stroke-width="2" stroke-dasharray="7 6"/>'
    shape+=f'<path d="M 0 0 L 179 -58 M 0 0 L 179 58 M 179 -58 V 58" stroke="{gold}" fill="none" stroke-width="2.8"/><circle cx="179" cy="-58" r="6" fill="{gold}"/><circle cx="179" cy="58" r="6" fill="{gold}"/>'
    shape+='<text x="106" y="-6" class="warm">18°</text><text x="106" y="23" class="warm">18°</text>'
    shape+='<path d="M 182 -58 L 232 -110 H 300" stroke="#debb7b" stroke-width="2" fill="none"/>'
    shape+='<text x="214" y="-124" class="warm">0.31 r</text></g>'
    shape+='<text class="micro" x="37" y="580">Plan · the two centres straddle the diameter.</text>'
    # floor at 2.10, spring at 5.75, radius 1.93, wall at 9.40
    y=lambda metres:round(530-(metres-2.1)*56,2)
    s=y(5.75)
    shape+=f'<rect x="749" y="{y(9.4)}" width="365" height="{530-y(9.4)}" fill="#354d46" stroke="#7ea396" stroke-width="2"/>'
    shape+=f'<path d="M 823 530 V {s} a 108.08 108.08 0 0 1 216.16 0 V 530" fill="#091217" stroke="#9bc5b3" stroke-width="3"/>'
    for j in range(1,11):
        a=j*pi/11
        shape+=f'<path d="M {931-109*cos(a)} {s-109*sin(a)} l {-21*cos(a)} {-21*sin(a)}" stroke="#203835" stroke-width="3"/>'
    shape+=f'<rect x="728" y="{y(7.89)}" width="402" height="{530-y(7.89)}" fill="#3ba393" opacity=".19"/><rect x="728" y="{y(6.12)}" width="402" height="{530-y(6.12)}" fill="#3ba393" opacity=".32"/>'
    for level,text in [(7.89,'20 s   /   7.89'),(6.12,'17 s   /   6.12')]:
        h=y(level)
        shape+=f'<line x1="728" x2="1163" y1="{h}" y2="{h}" stroke="{blue}" stroke-width="4"/><text x="1180" y="{h+7}" class="accent">{text}</text>'
    shape+=f'<path d="M 931 {y(7.68)} L 1155 247 H 1162" stroke="{gold}" stroke-width="2" fill="none"/><circle cx="931" cy="{y(7.68)}" r="6" fill="{gold}"/><text x="1180" y="255" class="warm">Top   /   7.68</text>'
    shape+=f'<path d="M 1039 {s} L 1155 370 H 1162" fill="none" stroke="{gold}" stroke-width="2"/><circle cx="1039" cy="{s}" r="6" fill="{gold}"/><text x="1180" y="378" class="warm">Spring   /   5.75</text>'
    shape+='<text class="micro" x="720" y="580">Elevation · heights in the prototype’s own units.</text></svg>'
    render('section',shape)

def frequencies():
    v=spectrum(4)
    svg='<svg viewBox="0 0 1440 412"><rect width="1440" height="412" fill="#0d1d21"/>'
    for i,(array,title,peak,colour) in enumerate(zip(v,('Across a row','Down a column'),(320,135),(gold,blue))):
        x=lambda k:60+i*710+(k-55)*1.76
        y=lambda m:324-m*29
        svg+=f'<text x="{x(55)}" y="54" class="big">{title}</text>'
        for m in (0,2,4,6,8):
            svg+=f'<path d="M {x(55)} {y(m)} H {x(400)}" stroke="#344b4d" stroke-width="1.5"/><text class="micro" x="{x(55)-12}" text-anchor="end" y="{y(m)+7}">{m}</text>'
        for k in (55,100,200,300,400):
            svg+=f'<text class="micro" x="{x(k)}" text-anchor="middle" y="352">{k}</text>'
        pts=' '.join(f'{x(k):.2f},{y(array[k]):.2f}' for k in range(55,401))
        svg+=f'<polyline points="{pts}" fill="none" stroke="{colour}" stroke-width="2.5"/><circle cx="{x(peak)}" cy="{y(array[peak])}" r="6" fill="{colour}"/>'
        svg+=f'<text x="{x(peak)+(-21 if not i else 18)}" text-anchor="{"end" if not i else "start"}" y="{y(array[peak])+8}" style="fill:{colour};font-weight:550">{peak} cycles · {6 if not i else 8} pixels</text>'
    svg+='<text x="60" y="395" class="micro">Frequency in cycles per image dimension  /  Mean green-channel magnitude  /  Kindling, 1920 × 1080</text></svg>'
    render('periods',svg)

def figures():
    ref=lambda t:f'docs/ref/{t}.jpg'
    match=lambda t:f'docs/match/{t}.png'
    old=lambda name:f'docs/studies/{name}.png'
    fx=lambda name:f'.work/switches/{name}.png'
    plate('kindling',[('04 s   /   Footage',ref(4)),('04 s   /   Three.js',match(4))],width=1926)
    plate('landmarks',[
        ('17 s   /   Scallops · footage',ref(17),mark(
            leader(148,231,228,'Two openings',[(91,164),(91,382)]),
            leader(208,432,210,'Fingertips',[(417,312)],blue),
            leader(642,73,170,'Spillway',[(495,85)],blue))),
        ('20 s   /   Flood · footage',ref(20),mark(
            leader(142,72,194,'Rail gap',[(408,115)],blue),
            leader(178,348,192,'Fingertips',[(398,252)],blue),
            leader(574,339,207,'Closed rim',[(846,269)])))],width=1926)
    section()
    plate('shape',[('08 s   /   Scale model',old('structure')),('08 s   /   Finished',match(8))])
    moments=[]
    for source,x in [('Footage',0),('Three.js',960)]:
        for t in (9.5,13,16):
            image=f'.work/sweep-{x}-{t}.png'
            subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(t),'-i','docs/motion.mp4',
                '-frames:v','1','-vf',f'crop=960:540:{x}:0',image],check=True)
            moments.append((f'{source}   /   {t} s',image))
    plate('sweep',moments,width=1740,cols=3)
    plate('bays',[('Twelve bays',old('twelve')),('Ten · early phase',old('lag')),('Ten · corrected',match(17))],width=1740,cols=3)
    plate('lens',[('31 s   /   Footage',ref(31)),('47° lens · rejected',old('tele')),('66.5° lens · kept',match(31))],width=1740,cols=3)
    plate('carving',[('First carving',old('first-carving')),('Rolled pleats',old('pleats')),('Finished light',match(4))],width=1740,cols=3)
    plate('shade',[('Contact shade off',fx('occlusion')),('Contact shade on',fx(4))])
    plate('lamp',[('Lantern light off',fx('gold')),('Lamp halo off',fx('glare')),('Both on',fx(4))],width=1740,cols=3)
    plate('water',[('Spillway flow off',fx('fall')),('08 s   /   On',fx(8)),('Broken rings off',fx('foam')),('17 s   /   On',fx(17))])
    plate('stone',[('Early bridge',old('washed')),('Mortar &amp; chips off',fx('relief')),('21 s   /   On',fx(21))],width=1740,cols=3)
    frequencies()
    # Four nearest-neighbour crops of the identical 160 × 112 pixel region.
    detail='width:800%;transform:translate(-47.1875%,-39.583333%);image-rendering:pixelated'
    plate('mask',[(label,fx(image),'',detail) for label,image in [
        ('Stripes off','mask'),('Scan lines off','scan'),('Low resolution off','coarse'),('All on',4)]],width=1618,cols=4,ratio='160/112',png=True)
    plate('motion',[('Before   /   A jump between the third and fourth frames','docs/studies/jerk.jpg'),('After   /   Both cameras keep moving','docs/studies/smooth.jpg')],width=1280,cols=1,ratio='4/1')
    plate('profile',[('34 s   /   Footage',ref(34)),('34 s   /   Three.js',match(34))],width=1926)
    plate('offpath',[('Through the bars',old('rail')),('From the stairs','.work/right.jpg'),('Behind the mantle','.work/arches.jpg')],width=1740,cols=3)

if __name__=='__main__':
    with browser(1926) as p:
        url=p.url
        p.goto(url+'docs/gallery.html')
        figures()
