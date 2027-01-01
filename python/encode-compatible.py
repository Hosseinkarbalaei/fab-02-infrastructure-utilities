"""Generate H.264 fallback copies of the project's original silent WebM films.
No network, external media or original music. Run with FFmpeg on PATH."""
from pathlib import Path
import subprocess
root=Path(__file__).resolve().parents[1]
for n in ('cz-growth-motion','fz-growth-motion','wafer-3d-motion','metrology-motion'):
    src=root/'assets'/(n+'.webm'); dst=root/'assets'/(n+'-compat.mp4')
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(src),'-an','-c:v','libx264','-preset','fast','-crf','21','-profile:v','baseline','-level','3.1','-pix_fmt','yuv420p','-movflags','+faststart',str(dst)],check=True)
    subprocess.run(['ffmpeg','-v','error','-i',str(dst),'-f','null','-'],check=True)
