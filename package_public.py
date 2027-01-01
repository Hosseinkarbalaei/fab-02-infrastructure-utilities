"""Reproducible rights-reviewed public archive packaging, v0.3.0."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import hashlib,json,sys
r=Path(__file__).resolve().parent;outdir=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else r.parent;outdir.mkdir(parents=True,exist_ok=True)
def sha(data):return hashlib.sha256(data).hexdigest()
deny={'node_modules','__pycache__','.git','app.bundle.js','embedded.js','speaker-measure.html','speaker-print.html','Fab-Start-02-Crystal-to-Wafer.html','wafer_reference','package_safe.py','MANIFEST.json','release-manifest.json'}
def pack(name,files):
 out=outdir/name
 entries={n:{'sha256':sha(p.read_bytes()),'bytes':p.stat().st_size} for n,p in files.items()}
 with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=6) as z:
  for n in sorted(entries):
   i=ZipInfo(n,date_time=(2027,1,1,0,0,0));i.compress_type=ZIP_DEFLATED;i.create_system=3;i.external_attr=0o100644<<16
   z.writestr(i,files[n].read_bytes(),compresslevel=6)
  i=ZipInfo('MANIFEST.json',date_time=(2027,1,1,0,0,0));i.compress_type=ZIP_DEFLATED
  z.writestr(i,json.dumps({'entrypoint':'index.html','edition':'public','release':'v0.3.0','files':entries},indent=2))
 with ZipFile(out) as z:
  assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
  for n,e in entries.items(): assert sha(z.read(n))==e['sha256'] and len(z.read(n))==e['bytes']
 print(name,out.stat().st_size,sha(out.read_bytes()),len(entries)+1)
 return {'bytes':out.stat().st_size,'sha256':sha(out.read_bytes())}
ready=['index.html','Fab-Start-02-Speaker-Script.pdf','OPEN-FIRST.txt','README.md','README.fa.md','LICENSE','LICENSE-SCOPE.md','docs/ASSET-LICENSES.md','docs/RELEASE-NOTES.md','assets/documentary/manifest.json','docs/media/mission.jpg','docs/media/workshop-cz-stage.jpg','docs/media/workshop-overview.jpg','docs/media/miller.jpg','docs/media/project-poster.svg','docs/media/fz-normal-1366.jpg','docs/media/waferfinish-normal-1366.jpg','docs/QA.md','docs/ARCHITECTURE.md','docs/CORRECTION-NOTES.md','docs/MEDIA-SHA256SUMS.txt']
readyfiles={n:r/n for n in ready}
for p in (r/'assets').glob('*-compat.mp4'):readyfiles['movies/'+p.name.replace('-compat','')]=p
source={p.relative_to(r).as_posix():p for p in r.rglob('*') if p.is_file() and not any(x in deny for x in p.relative_to(r).parts)}
archives={'Fab-Start-02-Public-Offline.zip':pack('Fab-Start-02-Public-Offline.zip',readyfiles),'Fab-Start-02-Public-Source.zip':pack('Fab-Start-02-Public-Source.zip',source)}
manifest={'release':'v0.3.0','offline_html_sha256':sha((r/'index.html').read_bytes()),'archives':archives}
(outdir/'release-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');(outdir/'SHA256SUMS.txt').write_text(''.join(f'{v["sha256"]}  {n}\n' for n,v in archives.items()))
