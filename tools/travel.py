"""Measure off-path discontinuities during deterministic keyboard travel."""
from capture import browser
from math import hypot

with browser(640) as p:
    p.add_init_script('''{
        let tick,now=0
        window.requestAnimationFrame=f=>{tick=f;return 1}
        window.trace=seconds=>{
            let last=study.snapshot().eye, largest=0, peak=null
            for(let i=0;i<Math.round(seconds*20);i++){
                tick(now+=50)
                let eye=study.snapshot().eye
                const dist=Math.hypot(eye.x-last.x,eye.y-last.y,eye.z-last.z)
                if(dist>largest){largest=dist;peak={last,eye}}
                last=eye
            }
            return {largest,peak,last}
        }
    }''')
    p.reload()
    p.wait_for_function('window.study!==undefined',polling=30)
    def jump(t):
        p.evaluate('t=>study.seek(t)',t)
    def move(keys,t):
        for k in keys.split():p.keyboard.down(k)
        sample=p.evaluate('t=>trace(t)',t)
        for k in keys.split():p.keyboard.up(k)
        def fmt(e):return [round(e[k],3) for k in 'xyz']
        d=sample['largest']
        print(keys or 'Lift',round(d,3),'end',fmt(sample['last']),flush=True)
        assert d<.4, sample['peak']
        return sample['last']
    jump(17)
    m=move('q',3)
    assert m['y']>12.4 and hypot(m['x'],m['z'])<.01
    move('w',2.45)
    move('f',3)
    jump(21)
    move('w',3.4)
    move('q',3)
    move('s',1.7)
    p.keyboard.press('p')
    p.keyboard.press('e')
    floated=move('',6.2)
    assert abs(floated['x'])>2.36 or floated['z']>=-4.1
    jump(21)
    move('w',2)
    move('q',1)
    move('a',1.95)
    move('f',3)
    move('s',3.4)
    jump(4)
    move('s',1.28)
    move('ArrowLeft',1.16)
    move('w',2.4)
    jump(8)
    move('w',1.25)
    gate=move('d',2.8)
    assert hypot(gate['x']-8.06,gate['z']+.802)>.2
    print('Passed overhead, bridge, flooded underpass, parapet, wall and pole checks.')
