"""Browser-level control, camera and reset checks."""
from capture import browser,Path
import hashlib

with browser(1280) as p:
    path=Path('.work')
    path.mkdir(exist_ok=True)
    state=lambda: p.evaluate('study.snapshot()')
    press=p.keyboard.press
    el=p.locator
    shot=lambda:hashlib.sha256(p.screenshot()).hexdigest()
    def click(s):
        el(s).click(timeout=3000)
    assert el('aside').is_hidden()
    p.evaluate('study.seek(4)')
    baseline=shot()
    original=state()
    press('b')
    assert el('aside').is_visible() and state()==original
    p.screenshot(path=path/'panel.png')
    click('[data-at="8"]')
    assert state()['view']==8
    for s in el('[data-at]').all():
        s.click()
        assert state()['view']==int(s.get_attribute('data-at'))
    click('#back')
    assert state()==original and shot()==baseline
    press('b')
    click('[data-at="13"]')
    click('#preview')
    p.wait_for_timeout(200)
    assert state()['tour'] and state()['t']>13 and el('aside').is_visible()
    t=state()['t']
    click('#occlusion')
    p.wait_for_timeout(200)
    assert state()['t']>t
    click('#preview')
    old=state()
    p.wait_for_timeout(200)
    assert state()['eye']==old['eye'] and state()['time']>old['time']
    click('#reset')
    click('#back')
    assert state()==original and shot()==baseline
    press('b')
    for s in el('input[type=checkbox]').all():
        assert s.is_checked()
        s.click()
        assert not s.is_checked()
    press('b')
    assert shot()!=baseline and state()==original
    press('b');click('#reset')
    for s in el('input[type=checkbox]').all(): assert s.is_checked()
    press('Escape')
    assert shot()==baseline and state()==original
    press('b')
    click('#freeze')
    p.wait_for_timeout(250)
    assert state()['time']>original['time'] and state()['eye']==original['eye']
    click('#freeze')
    hold=state()
    p.wait_for_timeout(250)
    assert state()==hold
    click('[data-at="21"]')
    click('#here')
    press('p')
    z=state()['eye']['z']
    p.keyboard.down('w')
    p.wait_for_timeout(580)
    p.keyboard.up('w')
    assert state()['eye']['z']>z+.05
    p.mouse.move(800,360)
    p.mouse.down()
    p.mouse.move(600,288,steps=6)
    p.mouse.up()
    assert state()['eye']['a']>185
    press('e')
    p.wait_for_timeout(350)
    y=state()['state']['level']
    press('e')
    p.wait_for_timeout(510)
    assert state()['state']['level']<y
    press('r')
    p.wait_for_timeout(300)
    assert state()['tour'] and state()['t']<2
    press('Space')
    p.wait_for_timeout(340)
    assert state()['ride'] and state()['eye']['y']>2.49
    print('Passed shortcut, views, saved state, all switches, reset, freeze, takeover, drag, reverse, replay and ride.')
