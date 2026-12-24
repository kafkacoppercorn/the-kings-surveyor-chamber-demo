"""Make a fixed-rate recording from WebGL. Use real browser key events.

Only the test page's animation clock is stepped. No scene values, asset data
or camera coordinates are supplied to the gameplay simulation.
"""
from capture import browser,Path
import base64,sys,subprocess
from math import ceil

# Times in seconds. A minus releases the key, a plus holds one down.
play={
    4.12:'e +s +f',4.42:'+ArrowDown',4.87:'-ArrowDown',5.26:'-s -f',
    5.57:'+d',6.06:'+ArrowLeft',6.31:'-ArrowLeft',6.57:'-d',
    7.07:'+w +q',7.23:'+ArrowUp',7.65:'-q',7.73:'-ArrowUp',8.19:'-w',
    8.33:'Space',18.74:'Space +a +ArrowRight +f',19.05:'-f',19.34:'-ArrowRight',
    19.83:'-a +s',20.54:'+ArrowDown',20.84:'-ArrowDown',
    21.64:'-s',22.16:'e',23.85:'+ArrowDown',23.99:'-ArrowDown',
    25.31:'+w',25.79:'-w',26.14:'+ArrowDown',26.27:'-ArrowDown'
}
def record(mode,dst,width,fps,duration):
    dst.parent.mkdir(exist_ok=True,parents=True)
    schedule=play if mode=='play' else {}
    inputs={}
    for t,keys in schedule.items():inputs.setdefault(round(t*fps),[]).extend(keys.split())
    with browser(width) as page:
        page.add_init_script('''{
          let tick,now=0;
          window.requestAnimationFrame=f=>{tick=f;return 1};
          window.advance=(dt,save)=>{
            tick(now+=dt);
            if(save)return document.querySelector("canvas").toDataURL("image/jpeg",.985).split(",")[1]
          }
        }''')
        page.reload()
        page.wait_for_function('window.study!==undefined',polling=30)
        page.keyboard.press('r')
        args=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(fps),'-i','-','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an','-c:v','libx264','-preset','fast','-threads','4','-crf','19' if mode=='play' else '16','-movflags','+faststart',str(dst)]
        with subprocess.Popen(args,stdin=subprocess.PIPE) as encoder:
            for i in range(ceil(duration*fps)):
                for key in inputs.get(i,[]):
                    if key.startswith('+'):page.keyboard.down(key[1:])
                    elif key.startswith('-'):page.keyboard.up(key[1:])
                    else:page.keyboard.press(key)
                frame=page.evaluate('dt=>advance(dt,true)',1000/fps if i else 0)
                encoder.stdin.write(base64.b64decode(frame))
                if i%fps==0:
                    s=page.evaluate('study.snapshot()')
                    print(i//fps,'yaw pitch pos',*(round(s['eye'][x],2) for x in 'apxyz'),'lift',round(s['state']['level'],2),round(s['state']['turn'],1),flush=True)
            encoder.stdin.close()
            assert encoder.wait()==0

if __name__=='__main__':
    mode,dst,*args=sys.argv[1:]
    assert mode in ('play','tour')
    record(mode,Path(dst),int(args[0]) if args else 1280,int(args[1]) if len(args)>1 else 60,
           float(args[2]) if len(args)>2 else 35.14 if mode=='tour' else 28)
