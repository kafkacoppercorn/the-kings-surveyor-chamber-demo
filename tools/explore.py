"""Inspect off-axis positions by sending keys through the normal controls."""
from capture import browser,Path
from PIL import Image
import base64

with browser(800) as page:
    page.add_init_script('''{
        let tick,now=0;
        window.requestAnimationFrame=f=>{tick=f;return 1}
        window.step=(seconds)=>{
          const end=now+seconds*1000
          do{tick(now=Math.min(now+1000/20,end))}while(now<end)
          return document.querySelector("canvas").toDataURL("image/jpeg",.96).split(",")[1]
        }
    }''')
    page.reload()
    page.wait_for_function('window.study!==undefined',polling=30)
    def jump(t):
        page.evaluate('t=>study.seek(t)',t)
    def move(keys,t,name=None):
        for k in keys.split():page.keyboard.down(k)
        f=page.evaluate('t=>step(t)',t)
        for k in keys.split():page.keyboard.up(k)
        if name:
            path=Path('.work')/(name+'.jpg')
            path.write_bytes(base64.b64decode(f))
            images.append(Image.open(path).resize((432,243)))
    images=[]
    jump(4)
    move('w',1,'close')
    jump(4)
    move('s',3,'edge')
    jump(8)
    move('d',2.45)
    move('ArrowLeft',.67,'right')
    jump(25)
    move('a',2.72)
    move('ArrowRight',.53,'upper')
    jump(4)
    move('w',1)
    move('a',1.45)
    move('ArrowRight',.84,'arches')
    jump(4)
    move('s',2)
    move('ArrowLeft',2.4,'nearwall')
    jump(21)
    move('w',2.3)
    move('q',.88,'lip')
    jump(17)
    move('f',2.4,'high')
    jump(4)
    move('d',1.85)
    move('ArrowLeft',.62)
    move('d',2.7)
    move('ArrowLeft',.69)
    move('w',2.4,'side')
    move('d',1.9)
    move('ArrowLeft',.83)
    move('w',2.1,'rear')
    sheet=Image.new('RGB',(864,243*5))
    for i,img in enumerate(images):sheet.paste(img,(i%2*432,i//2*243))
    sheet.save('.work/explore.jpg',quality=95)
