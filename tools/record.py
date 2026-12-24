"""Record the live browser canvas and a repeatable keyboard playthrough.

Run from repository root with tools/capture.py dependencies and FFmpeg.
"""
from capture import browser,Path
import sys,subprocess
mode=sys.argv[1]
dst=Path(sys.argv[2])
width=int(sys.argv[3]) if len(sys.argv)>3 else 1280
with browser(width) as page:
    page.evaluate('''() => {
      const canvas=document.querySelector("canvas")
      const stream=canvas.captureStream(60)
      window.capture=new MediaRecorder(stream,{mimeType:"video/webm;codecs=vp9",videoBitsPerSecond:16000000})
      const chunks=[]
      capture.ondataavailable=event=>chunks.push(event.data)
      capture.onstop=()=>{
        const a=document.createElement("a")
        a.href=URL.createObjectURL(new Blob(chunks,{type:"video/webm"}))
        a.download="chamber.webm"
        a.click()
      }
    }''')
    def key(k):page.keyboard.press(k)
    def wait(t):page.wait_for_timeout(t*1000)
    def hold(keys,seconds):
        for k in keys.split():page.keyboard.down(k)
        wait(seconds)
        for k in keys.split():page.keyboard.up(k)
    def jump(t):
        key('b')
        page.locator('[data-at="%s"]'%t).click()
        page.locator('#here').click()
    if mode=='ascent':page.evaluate('study.seek(9.2)')
    if mode=='free':page.evaluate('study.seek(0)')
    page.evaluate('capture.start()')
    if mode=='ascent':
        key('c')
        wait(7.25)
    elif mode=='tour':
        key('r')
        wait(35.3)
    elif mode=='free':
        key('p');key('e')
        wait(2)
        hold('s f',.82)
        hold('ArrowDown',.42)
        wait(1)
        key('Space')
        wait(4.5)
        key('e')
        wait(3)
    else: raise ValueError(mode)
    print(page.evaluate('study.snapshot()'))
    with page.expect_download() as downloading:
        page.evaluate('capture.stop()')
    src=Path('.work')/(mode+'.webm')
    downloading.value.save_as(src)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(src),'-an','-vf','fps=60,scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','16','-movflags','+faststart',str(dst)],check=True)
