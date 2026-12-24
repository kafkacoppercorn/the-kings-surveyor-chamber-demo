"""Compare the packed offline game to the served modules at all eleven times."""
from capture import browser,Path,shots
from pack import package
assert Path('Play.html').read_text()==package(), 'Rebuild Play.html with tools/pack.py'
with browser() as p:
    served=[]
    for t in shots:
        p.evaluate('t=>study.seek(+t)',t)
        served.append(p.screenshot())
    p.context.set_offline(True)
    for i,t in enumerate(shots):
        url=Path('Play.html').resolve().as_uri()+'#shot='+t
        p.goto('about:blank')
        p.goto(url)
        p.wait_for_function('window.study!==undefined',timeout=8000)
        assert p.evaluate('study.snapshot().view')==int(t)
        assert p.screenshot()==served[i], t
    p.goto(Path('index.html').resolve().as_uri()+'#shot=4')
    p.wait_for_function('window.study!==undefined && study.snapshot().view===4',timeout=8000)
    assert p.screenshot()==served[1]
    p.goto(Path('Play.html').resolve().as_uri())
    p.wait_for_function('window.study!==undefined && study.snapshot().t>0',timeout=8000)
    p.keyboard.press('b')
    assert p.locator('aside').is_visible()
    print('All eleven offline shots matched pixel for pixel. Disk launch, redirect and B passed.')
