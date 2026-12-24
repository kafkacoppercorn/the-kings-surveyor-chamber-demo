"""Capture the same views in an isolated browser. Run from repository root."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,sys,threading
from pathlib import Path
from contextlib import contextmanager
from playwright.sync_api import sync_playwright
from PIL import Image

if Path('.work/bin').is_dir():
    os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(Path('.work/bin').resolve())
shots='0 4 8 13 17 20 21 25 27 31 34'.split()

class Local(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

@contextmanager
def browser(width=960):
    with ThreadingHTTPServer(('127.0.0.1',0),Local) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        backend=os.getenv('ANGLE','metal' if sys.platform=='darwin' else 'swiftshader')
        b=p.chromium.launch(timeout=15000,args=['--enable-gpu','--use-angle='+backend,'--disable-background-timer-throttling'])
        page=b.new_page(viewport={'width':width,'height':width*9//16})
        page.on('console',lambda msg:print(msg.text[:2400]) if msg.type in ['error','warning'] and 'ReadPixels' not in msg.text else None)
        page.on('pageerror',lambda e: print(e))
        page.goto('http://127.0.0.1:%s'%server.server_port)
        page.wait_for_function('window.study!==undefined',timeout=7000)
        print(b.version,page.evaluate('''()=>{let g=study.renderer.getContext();return g.getParameter(g.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)}'''),flush=True)
        yield page
        b.close()
        server.shutdown()

def pairs(dst,times):
    sheet=Image.new('RGB',(960,270*len(times)))
    for i,t in enumerate(times):
        for j,img in enumerate([Path('docs/ref')/(t+'.jpg'),dst/(t+'.png')]):
            if not img.exists() and not j:img=Path('.work')/(t+'.jpg')
            if img.exists():sheet.paste(Image.open(img).resize((480,270)),(j*480,i*270))
    sheet.save(str(dst)+'.jpg',quality=94)

if __name__=='__main__':
    dst=Path(sys.argv[1])
    dst.mkdir(parents=True,exist_ok=True)
    times=sys.argv[2:] or shots
    with browser() as page:
        for t in times:
            page.evaluate('t=>study.seek(+t)',t)
            page.screenshot(path=dst/(t+'.png'))
    pairs(dst,times)
