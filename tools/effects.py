"""Inspect the actual in-game switches, including their effect on the pixels.
Pass an output folder to keep individual captures. Requires Pillow and NumPy.
"""
from capture import browser,Path
import io,sys
import numpy as np
from PIL import Image

views={
    4: 'gold glare facets occlusion mask scan grain bleed coarse',
    8: 'patina fall',
    17: 'foam pool',
    21: 'haze relief'
}
dst=Path(sys.argv[1] if len(sys.argv)>1 else '.work/switches')
dst.mkdir(exist_ok=True,parents=True)
with browser(1280) as p:
    click=lambda s:p.locator(s).click(timeout=3500)
    key=p.keyboard.press
    state=lambda: p.evaluate('study.snapshot()')
    def snap(name=None):
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))')
        b=p.screenshot()
        if name:(dst/(name+'.png')).write_bytes(b)
        return np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype('int16')
    key('p')
    for t,controls in views.items():
        key('b')
        click('[data-at="%s"]'%t)
        key('b')
        before=state()
        assert before['view']==t and before['frozen']
        normal=snap(str(t))
        for name in controls.split():
            key('b');click('#'+name);key('b')
            diff=abs(normal-snap(name))
            print(name, 'MAE %.3f, max %d'%(diff.mean(),diff.max()),flush=True)
            assert diff.max()>0 and state()==before
            key('b');click('#'+name);key('b')
            assert np.array_equal(normal,snap()) and state()==before
    key('b')
    click('#speed')
    click('#freeze')
    t0=state()
    p.wait_for_timeout(240)
    t1=state()
    assert t1['time']>t0['time'] and t1['waterTime']==t0['waterTime']
    click('#speed')
    p.wait_for_timeout(240)
    assert state()['waterTime']>t1['waterTime']
    click('#freeze')
    # Check that a user-specified value survives a toggle. Reset must
    # restore both the underlying value and the exact frozen shot.
    click('[data-at="8"]')
    slider=p.locator('[data-key="gold"]')
    slider.focus()
    key('ArrowLeft')
    assert slider.input_value()=='0.95'
    click('#gold');click('#gold')
    assert slider.input_value()=='0.95'
    slider.focus()
    for _ in range(5):key('ArrowLeft')
    key('b')
    dim=snap('dim')
    key('b');click('#reset');key('b')
    normal=snap()
    assert slider.input_value()=='1' and not np.array_equal(normal,dim)
    assert np.array_equal(normal,np.array(Image.open(dst/'8.png')))
    print('Every still changed and restored, water clock isolated, slider and reset passed.')
