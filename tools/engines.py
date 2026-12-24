"""Optional cross-engine smoke test, using clean Playwright browser profiles."""
from capture import sync_playwright,Local,ThreadingHTTPServer,threading,Path
import sys,io
import numpy as np
from PIL import Image

def check(engine,name,root):
    b=engine.launch(timeout=16000)
    print(name,b.version,flush=True)
    p=b.new_page(viewport={'width':960,'height':540})
    errors=[]
    p.on('console',lambda msg:errors.append(msg.text[:600]) if msg.type=='error' else None)
    p.on('pageerror',lambda e:errors.append(str(e)[:600]))
    for mode,url in [('file',Path('Play.html').resolve().as_uri()),('http',root)]:
        try:
            p.goto(url+'#shot=4',timeout=12000)
            p.wait_for_function('window.study!==undefined',timeout=8000)
            p.wait_for_timeout(500)
            rgb=np.asarray(Image.open(io.BytesIO(p.screenshot(path=f'.work/{name}-{mode}.png'))).convert('RGB'))
            print(mode,'mean RGB',rgb.mean(axis=(0,1)).round(1),'stdev',round(rgb.std(),1),flush=True)
            assert rgb.std()>19 and p.evaluate('study.snapshot().view')==4
            p.keyboard.press('b')
            assert p.locator('aside').is_visible()
            p.locator('[data-at="17"]').click(timeout=4000)
            p.locator('#foam').click(timeout=4000)
            p.locator('#reset').click(timeout=4000)
            p.locator('#back').click(timeout=4000)
            assert p.evaluate('study.snapshot().view')==4
            p.keyboard.press('c')
            p.wait_for_function('study.snapshot().t>4.1',timeout=4000)
            p.keyboard.down('w')
            p.wait_for_timeout(400)
            p.keyboard.up('w')
            assert not p.evaluate('study.snapshot().tour')
            print(mode,'control pass',flush=True)
        except Exception as e:
            print(mode,'failed',str(e)[:300],errors,flush=True)
            errors.append(str(e)[:160])
    b.close()
    assert not errors,errors

failed=[]
with ThreadingHTTPServer(('127.0.0.1',0),Local) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    for name in sys.argv[1:] or ['webkit','firefox']:
        try:check(getattr(pw,name),name,'http://127.0.0.1:%s/'%server.server_port)
        except Exception as e:
            print(name,str(e)[:900],flush=True)
            failed.append(name)
    server.shutdown()
assert not failed,failed
