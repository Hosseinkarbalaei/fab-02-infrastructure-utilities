from pathlib import Path
import base64,subprocess,os,json
r=Path(__file__).resolve().parent
a=r/'assets'
def b64(p):return base64.b64encode(p.read_bytes()).decode()
data={}
order=json.loads((r/'docs/build-asset-order.json').read_text())
expected={p.name for p in a.glob('*') if p.suffix in ['.jpg','.jpeg','.png','.svg','.webm','.mp4']}
assert expected==set(order['assets']), 'Asset manifest drift: update build-asset-order.json intentionally'
for p in (a/n for n in order['assets']):
 if p.suffix in ['.jpg','.jpeg','.png','.svg','.webm','.mp4']:
  mime={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webm':'video/webm','.mp4':'video/mp4'}[p.suffix]
  data[p.stem]=f'data:{mime};base64,{b64(p)}'
import json
(r/'src/embedded.js').write_text('export const assets='+json.dumps(data,ensure_ascii=False)+';\n')
subprocess.run([str(r/'deps/node_modules/.bin/esbuild'),str(r/'src/app.js'),'--bundle','--format=iife','--define:import.meta.url="https://offline.invalid/app.js"','--minify','--legal-comments=inline','--outfile='+str(r/'app.bundle.js')],check=True,env={**os.environ,'NODE_PATH':str(r/'deps/node_modules')})
fonts='@font-face{font-family:Atlas;src:url(data:font/ttf;base64,'+b64(a/'fonts/Vazirmatn.ttf')+') format("truetype");font-weight:100 900;font-display:swap}@font-face{font-family:AtlasEnglish;src:url(data:font/ttf;base64,'+b64(a/'fonts/BarlowCondensed-Bold.ttf')+') format("truetype");font-weight:700;font-display:swap}'
s=(r/'src/shell.html').read_text().replace('/*__FONTS__*/',fonts).replace('/*__CSS__*/',(r/'src/style.css').read_text()).replace('/*__SCRIPT__*/',(r/'app.bundle.js').read_text().replace('</script','<\\/script'))
notices=[(r/'deps/node_modules/three/LICENSE').read_text()]+[((a/'fonts')/n).read_text() for n in order['font_licenses']]
s+='\n<!-- THIRD PARTY LICENSES\n'+'\n'.join(notices).replace('--','—')+'\n-->'
out=r/'Fab-Start-02-Crystal-to-Wafer.html';out.write_text(s)
print(out.name,out.stat().st_size)
