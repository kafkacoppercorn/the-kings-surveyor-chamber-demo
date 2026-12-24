"""Check the local comparison page at desktop and smaller widths."""
from capture import browser,Path,shots

with browser(1440) as p:
    p.goto(Path('docs/gallery.html').resolve().as_uri())
    p.wait_for_function('document.images.length===13 && [...document.images].every(a=>a.naturalWidth===960)')
    p.screenshot(path='.work/gallery.png',full_page=True)
    for i,button in enumerate(p.locator('#strip button').all()):
        button.click()
        s=shots[i]
        p.wait_for_function('[...document.images].every(a=>a.complete && a.naturalWidth===960 && a.naturalHeight===540)')
        assert button.get_attribute('aria-current')=='true'
        assert p.locator('#ref').get_attribute('src')=='ref/'+s+'.jpg'
        assert p.locator('#match').get_attribute('src')=='match/'+s+'.png'
        assert p.locator('#launch').get_attribute('href')=='../Play.html#shot='+s
        assert p.locator('#match').bounding_box()['width']==p.locator('#ref').bounding_box()['width']
    p.keyboard.press('ArrowRight')
    assert p.locator('#heading').inner_text()=='Dormant'
    p.locator('#next').click()
    p.locator('#wipe').click()
    slider=p.locator('#slider')
    slider.focus()
    p.keyboard.press('Home')
    assert p.evaluate("document.getElementById('stage').style.getPropertyValue('--split')")=='0%'
    p.keyboard.press('End')
    assert p.evaluate("document.getElementById('stage').style.getPropertyValue('--split')")=='100%'
    slider.click(position={'x':330,'y':60})
    p.screenshot(path='.work/wipe.png',full_page=True)
    p.locator('#both').click()
    for w in [1280,960,720,390]:
        p.set_viewport_size({'width':w,'height':750})
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    with p.expect_popup() as popup:p.locator('#launch').click()
    game=popup.value
    game.wait_for_function('window.study!==undefined && study.snapshot().view===4',timeout=8000)
    game.keyboard.press('c')
    game.wait_for_function('study.snapshot().t>4.1')
    game.close()
    print('Gallery linked all 11 pairs, wipe, keyboard movement, responsive sizing, play from selected view and C passed.')
