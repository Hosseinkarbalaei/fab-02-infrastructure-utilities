"""Independent arithmetic/geometry check of Class 2 model outputs, against exact/current JS.
No production parameters. Inputs are educational cases; no claim validating manufactured silicon.
"""
import itertools,json, math, pathlib, subprocess
import numpy as np
root=pathlib.Path(__file__).resolve().parents[1];module=(root/'src/models.mjs').as_uri()
js='''import * as m from %s;
let out={};out.die=[];for(let D of [100,150,200,300])for(let w of [5,10,17])for(let h of [6,11,22])for(let edge of [0,3,5]){let r=m.dieGrid(D,w,h,.5,edge);out.die.push({D,w,h,edge,counts:r.potential,centers:r.dies.map(d=>[d.x,d.y])})}
out.yield=[];for(let a of [0,.1,1,2.5,6])for(let d of [0,.05,.2,1,2])out.yield.push({a,d,y:m.poissonYield(a,d)});
out.dopant=[];for(let n of [5,10,20,40,100])for(let c of [1e15,1e17,1e19,1e20])out.dopant.push({n,c,...m.dopantStats(n,c)});
out.den=[];for(let k of [1,1.2,1.5,2,3,4])out.den.push({k,...m.den(k)});
out.wave=[];for(let f of [.1,1,5,10,20])for(let l of [.01,1,10,100])out.wave.push({f,l,...m.wave(f,l)});
out.rc=[];for(let l of [.25,.5,1,2,4])for(let w of [.25,.5,1,2,4])out.rc.push({l,w,...m.rc(l,w)});
out.scheil=[];for(let k of [.1,.3,.5,1,1.5,2])for(let f of [0,.1,.25,.5,.75,.9,.95])out.scheil.push({k,f,y:m.scheil(k,f)});
out.qc=[];for(let A of [0,.1,1,5,12])for(let B of [-5,0,5,17])for(let C of [0,1,3])out.qc.push({A,B,C,...m.qcMetrics(A,B,C,41)});
out.atoms=m.crystalAtoms(2);out.planes=[];for(let hkl of [[1,0,0],[1,1,0],[1,1,1],[2,1,1]])for(let t of [.5,1,1.5,2])out.planes.push({hkl,t,vertices:m.planePoints(hkl,t,1),projected:m.layerProjection(hkl,t,1),normal:m.planeNormal(hkl)});
console.log(JSON.stringify(out));'''%json.dumps(module)
x=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],text=True));nchecks=0;errors=[];maxdiff={}
def chk(label,a,b,tol=1e-9):
 global nchecks;nchecks+=1
 if isinstance(a,(float,int)) and isinstance(b,(float,int)):
  maxdiff[label]=max(maxdiff.get(label,0),abs(a-b))
  if not math.isclose(a,b,rel_tol=tol,abs_tol=tol):errors.append([label,a,b])
 elif a!=b:errors.append([label,a,b])
for d in x['die']:
 D,w,h,edge=(d[k] for k in ['D','w','h','edge']);r=D/2-edge;px=w+.5;py=h+.5
 # Different computation: enumerate a larger bounding square and test ALL FOUR explicit corners.
 coords=set()
 for i,j in itertools.product(range(-math.ceil(r/px)-1,math.ceil(r/px)+2),range(-math.ceil(r/py)-1,math.ceil(r/py)+2)):
  p,q=i*px,j*py
  if all(math.hypot(p+dx,q+dy)<=r+1e-10 for dx,dy in itertools.product([-w/2,w/2],[-h/2,h/2])):coords.add((p,q))
 chk('die-count',d['counts'],len(coords));chk('die-centers',set(map(tuple,d['centers']))==coords,True)
for d in x['yield']:chk('poisson_yield',d['y'],math.exp(-d['a']*d['d']))
for d in x['dopant']:
 v=d['n']**3/10**21;mu=d['c']*v
 for k,vv in [('mean',mu),('sigma',mu**.5),('cv',100/(mu**.5)),('p0',math.exp(-mu))]:chk('dopant_'+k,d[k],vv)
for d in x['den']:
 k=d['k'];l=1/k;v=1/k;area=l*l;cap=area/l;curr=(v/l)*area* k;# current scaling from J=qnv_d ; n scales k, drift velocity fixed E; cross-section area scales 1/k².
 for key,val in {'length':l,'voltage':v,'doping':k,'field':v/l,'capacitance':cap,'current':curr,'delay':cap*v/curr,'power':curr*v,'density':1/area,'powerDensity':curr*v/area}.items():chk('dennard_'+key,d[key],val)
for d in x['wave']:
 lam=0.15/d['f']*1000;delay=d['l']/0.15 # v = 0.15 mm/ps
 for key,val in {'lambdaMm':lam,'delayPs':delay,'ratio':d['l']/lam}.items():chk('wave_'+key,d[key],val)
for d in x['rc']:
 R=d['l']/d['w'];C=d['l'];chk('rc_R',d['r'],R);chk('rc_C',d['c'],C);chk('rc_tau',d['tau'],R*C)
for d in x['scheil']:
 # Solve concentration formula through log-exponential rather than JS power implementation.
 chk('scheil',d['y'],d['k']*math.exp((d['k']-1)*math.log1p(-d['f'])))
for d in x['qc']:
 A,B,C=(d[k] for k in ['A','B','C']);g=np.linspace(-1,1,41);xx,zz=np.meshgrid(g,g);mask=xx**2+zz**2<=1+1e-9;u=xx[mask];v=zz[mask]
 # Compute explicit top and bottom surfaces before reconstructing thickness/center, then solve actual three support plane.
 m=B*(1-u*u-v*v)+C*(u*u-v*v);t=200+A*u*np.cos(2.4*v);top=m+t/2;bot=m-t/2
 mid=(top+bot)/2;th=top-bot
 uv=np.array([[math.cos(q),math.sin(q),1] for q in [0,2*math.pi/3,4*math.pi/3]]);h=[B*(1-u*u-v*v)+C*(u*u-v*v) for u,v,_ in uv];a,b,c=np.linalg.solve(uv,h);r=mid-(a*u+b*v+c)
 for key,val in {'ttv':np.ptp(th),'bow':B-c,'warp':np.ptp(r),'minThickness':th.min(),'maxThickness':th.max()}.items():chk('qc_'+key,d[key],float(val))
# Lattice nearest-neighbor lengths are checked at interior atoms (both sublattices).
coords=np.array([a['p'] for a in x['atoms']]);chk('atoms_unique',len({tuple(a) for a in coords})==len(coords),True)
# Conventional 2x2x2 half-open cells contain 8*8 = 64 lattice sites; inclusive boundary visualization has extra boundary points.
chk('atoms_half_open',int(np.sum(np.all((coords>=0)&(coords<2),axis=1))),64)
for p in coords[np.all((coords>=.5)&(coords<=1.5),axis=1)]:
 ds=np.linalg.norm(coords-p,axis=1);chk('nearest_distance',float(min(ds[ds>1e-10])),math.sqrt(3)/4);chk('nearest_count',int(np.sum(np.isclose(ds,math.sqrt(3)/4))),4)
for q in x['planes']:
 h=np.array(q['hkl']);t=q['t'];n=np.array(q['normal']);chk('normal_norm',float(np.linalg.norm(n)),1.)
 for vertex in q['vertices']:chk('plane_vertex_dot',float(np.dot(h,vertex)),t);chk('plane_vertex_in_cube',all(-1e-9<=v<=1+1e-9 for v in vertex),True)
 # Count projected actual sites via integer quarter-coordinate arithmetic independently.
 expected=sum(1 for atom in x['atoms'] if all(z<=1 for z in atom['p']) and abs(sum(a*b for a,b in zip(h,atom['p']))-t)<1e-9)
 chk('layer_occupied_count',len(q['projected']),expected)
report={'model_file':str(root/'src/models.mjs'),'checks':nchecks,'failures':errors,'maximum_absolute_difference':maxdiff,'scope':'Independent analytical and sampled numerical geometry regression, synthetic examples only'}
(root/'python/reference-model-audit.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2));assert not errors
