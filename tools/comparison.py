"""Pair a 60 Hz tour capture with the locally supplied footage. Video only."""
from pathlib import Path
import subprocess,sys
source=Path('references/the-kings-surveyor-chamber.mp4')
tour=Path(sys.argv[1] if len(sys.argv)>1 else '.work/tour.mp4')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'docs/motion.mp4')
# Keep both halves the same size as the gallery frames.
filters='[0:v]fps=60,scale=960:540:flags=lanczos:out_color_matrix=bt709,setsar=1[ref];[1:v]fps=60,scale=960:540,setsar=1[game];[ref][game]hstack=shortest=1'
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(source),'-i',str(tour),
    '-filter_complex',filters,'-c:v','libx264','-preset','medium','-crf','19',
    '-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-movflags','+faststart','-an',str(dst)],check=True)
