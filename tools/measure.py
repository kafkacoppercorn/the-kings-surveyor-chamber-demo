"""Frame delivery in Chromium. Does not read back the canvas during timing."""
from capture import browser
import sys
import numpy as np
for width in map(int,sys.argv[1:] or [960,1280]):
    with browser(width) as page:
        page.evaluate('study.seek(8)')
        page.keyboard.press('p')
        page.wait_for_timeout(800)
        for label in ('Stair','Ascent'):
            if label=='Ascent':
                page.evaluate('study.seek(10)')
                page.keyboard.press('c')
            times=page.evaluate('''() => new Promise(resolve=>{
              const a=[];
              function step(t){
                a.push(t);
                if(t-a[0]>5200)resolve(a);else requestAnimationFrame(step);
              }
              requestAnimationFrame(step);
            })''')
            d=np.diff(times)
            print(width,label,'frames',len(d),'fps',round(1000/np.mean(d),2),'ms p50,95',np.percentile(d,[50,95]).round(2),flush=True)
