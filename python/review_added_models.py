"""Independent Decimal reference for the new Rayleigh and resistor-noise kernels."""
from decimal import Decimal, getcontext
import json, subprocess, pathlib
getcontext().prec=40
root=pathlib.Path(__file__).resolve().parents[1]
cases=[]
for t in (250,273.15,300,400):
 for r in (1000,10000,20000):
  for b in (0,1000,20000,100000):
   ex=(Decimal(4)*Decimal('1.380649e-23')*Decimal(str(t))*Decimal(str(r))*Decimal(str(b))).sqrt()
   cases.append(('johnsonNoise',[t,r,b],float(ex)))
for l in (13.5,193):
 for n in (.2,.33,.55):
  for k in (.25,.4,.7):
   cases.append(('rayleighCD',[l,n,k],float(Decimal(str(l))*Decimal(str(k))/Decimal(str(n)))))
program="import * as M from './src/models.mjs';let s="+json.dumps(cases)+";console.log(JSON.stringify(s.map(([f,p])=>M[f](...p))))"
vals=json.loads(subprocess.check_output(['node','--input-type=module','-e',program],cwd=root,text=True))
bad=[];err=0
for (kind,args,expected),actual in zip(cases,vals):
 e=abs(actual-expected)/max(abs(expected),1e-30);err=max(err,e)
 if e>1e-12:bad.append((kind,args,expected,actual))
print(json.dumps({'checks':len(cases),'failures':bad,'max_relative_error':err,'scope':'Ideal formula regression, not measured semiconductor noise'},indent=2))
assert not bad
