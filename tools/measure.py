"""Measure requestAnimationFrame delivery without reading back the canvas."""
from capture import browser
import sys
import numpy as np

def measure(page,label,seconds):
    times=page.evaluate('''duration => new Promise(resolve=>{
      const a=[];
      function step(t){
        a.push(t);
        if(duration?t-a[0]>duration:study.snapshot().t>=35.14)resolve(a);
        else requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    })''',seconds*1000)
    d=np.diff(times)
    print(width,label,'intervals',len(d),'fps',round(1000/np.mean(d),2),
          'ms p50,95,99,max',np.percentile(d,[50,95,99,100]).round(2),
          'over 25ms',int(sum(d>25)),flush=True)

for width in map(int,[a for a in sys.argv[1:] if a!='--tour'] or [960,1280]):
    with browser(width) as page:
        page.evaluate('study.seek(8)')
        page.keyboard.press('p')
        page.wait_for_timeout(800)
        print(page.evaluate('''()=>{
          const {render,memory}=study.renderer.info
          return {screen:[innerWidth,innerHeight],ratio:devicePixelRatio,
            geometries:memory.geometries,textures:memory.textures}
        }'''))
        measure(page,'Stair',5.2)
        page.evaluate('study.seek(10)')
        page.keyboard.press('c')
        measure(page,'Ascent',5.2)
        if '--tour' in sys.argv:
            page.keyboard.press('r')
            measure(page,'Full replay',0)
