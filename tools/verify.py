"""Validate the local reading paths and excerpts, then inspect the disk editions."""
from capture import browser,Path
from reading import read_md,edition
from pack import package
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from PIL import Image
import re

class Resources(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.path=path
        self.links=0
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        for key in ('href','src'):
            if key not in attrs:continue
            u=urlsplit(attrs[key])
            if u.scheme or not u.path:continue
            target=self.path.parent/unquote(u.path)
            assert target.is_file() or (u.path.endswith('/') and target.is_dir()),(self.path,attrs[key])
            if tag=='img':
                assert attrs.get('alt')
                with Image.open(target) as im:im.verify()
            self.links+=1

def documents():
    assert Path('Play.html').read_text()==package()
    for name in ['RETROSPECTIVE','FIDELITY']:
        assert Path(name+'.html').read_text()==edition(name)
    for path in [*Path('.').glob('*.md'),Path('tools/README.md'),Path('RETROSPECTIVE.html'),Path('FIDELITY.html'),Path('docs/gallery.html'),Path('index.html')]:
        page=Resources(path)
        page.feed(read_md(path) if path.suffix=='.md' else path.read_text())
        print(path,page.links,'local links verified')
    source='\n'.join(f.read_text() for f in Path('src').glob('*.js'))
    excerpts=re.findall(r'```(?:glsl|js)\n(.*?)\n```',Path('RETROSPECTIVE.md').read_text(),flags=re.S)
    assert len(excerpts)==5
    strip=lambda s:'\n'.join(k.strip() for k in s.splitlines())
    for example in excerpts:
        assert strip(example) in strip(source),example
    print(len(excerpts),'excerpts verified in the game source')

def editions():
    with browser(1440) as p:
        p.context.set_offline(True)
        for name in ['RETROSPECTIVE','FIDELITY']:
            p.goto(Path(name+'.html').resolve().as_uri())
            p.wait_for_function('[...document.images].every(x=>x.complete && x.naturalWidth)')
            if name=='RETROSPECTIVE':
                assert p.locator('figure').count()==17
                assert p.locator('figcaption').count()==17
            for w,h in [(1440,940),(1024,768),(390,844)]:
                p.set_viewport_size({'width':w,'height':h})
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
                p.screenshot(path=f'.work/{name}-{w}.png')
            p.set_viewport_size({'width':1440,'height':940})
        p.goto(Path('RETROSPECTIVE.html').resolve().as_uri())
        p.locator('a[href="Play.html#shot=13"]').click()
        p.wait_for_function('window.study!==undefined && study.snapshot().view===13')
        p.keyboard.press('b')
        p.locator('#here').click()
        for key in ('p','e','Space'):p.keyboard.press(key)
        p.wait_for_function('study.snapshot().ride && study.snapshot().state.level>3.5')
        p.keyboard.press('Space')
        assert not p.evaluate('study.snapshot().ride')
        print('Reading editions render offline, article experiment passed.')

if __name__=='__main__':
    documents()
    editions()
