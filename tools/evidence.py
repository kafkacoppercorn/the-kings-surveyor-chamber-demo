"""Reproduce the cut timings, screenshot luma and native display periods."""
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image

def decode(*args):
    raw=subprocess.check_output(['ffmpeg','-loglevel','error',*args,'-an','-f','rawvideo','-'])
    return np.frombuffer(raw,dtype='uint8')

def cuts():
    # 192 pixels per half is sufficient for detecting the five hard cuts.
    frames=decode('-i','docs/motion.mp4','-vf','scale=384:108','-pix_fmt','gray')
    frames=frames.reshape(-1,108,2,192).astype('int16')
    differences=abs(np.diff(frames,axis=0)).mean(axis=(1,3))
    for j,key in enumerate(('Footage','Prototype')):
        indices=np.flatnonzero(differences[:,j]>10)+1
        print(key,indices,'at',np.round(indices/60,4),'s')
        assert list(indices)==[313,551,993,1247,1903]

def luminance():
    print('Time    Footage   Prototype   Absolute pixel difference (mean)')
    for p in sorted(Path('docs/ref').glob('*.jpg'),key=lambda x:int(x.stem)):
        def luma(path):
            with Image.open(path) as im:
                assert im.size==(960,540)
                return np.asarray(im.convert('RGB'))@[.2126,.7152,.0722]
        a,b=luma(p),luma(Path('docs/match')/(p.stem+'.png'))
        print(f'{int(p.stem):02d} s    {a.mean():7.1f}    {b.mean():7.1f}   {abs(a-b).mean():7.1f}')

def spectrum(t):
    source='references/the-kings-surveyor-chamber.mp4'
    g=decode('-ss',str(t),'-i',source,'-frames:v','1','-pix_fmt','rgb24').reshape(1080,1920,3)[:,:,1]
    result=[]
    for axis in (1,0):
        # Exclude the broad variations due to the actual subject.
        v=abs(np.fft.rfft(g,axis=axis)).mean(axis=1-axis)/g.shape[axis]
        peak=np.argmax(v[55:])+55
        result.append(v)
        print(f'{t} s, axis {axis}   {peak} cycles, {g.shape[axis]/peak:.2f} px per cycle')
    return result

if __name__=='__main__':
    cuts()
    luminance()
    if Path('references/the-kings-surveyor-chamber.mp4').is_file():
        for t in (4,13,17,25,34):spectrum(t)
