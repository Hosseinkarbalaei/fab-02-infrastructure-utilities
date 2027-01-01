// Deliberately illustrative models, never manufacturing predictions or specifications.
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function dieGrid(diameter,width,height,street=0.5,edge=3){const r=diameter/2-edge,px=width+street,py=height+street;const dies=[];if(r<=0||width<=0||height<=0||px<=0||py<=0)return{dies,potential:0};for(let iy=-Math.ceil(r/py);iy<=Math.ceil(r/py);iy++)for(let ix=-Math.ceil(r/px);ix<=Math.ceil(r/px);ix++){let x=ix*px,y=iy*py;if((Math.abs(x)+width/2)**2+(Math.abs(y)+height/2)**2<=r*r+1e-9)dies.push({x,y,ix,iy})}return{dies,potential:dies.length}}
export function random(seed=1){let s=seed>>>0;return()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}}
export const poissonYield=(area,defect)=>Math.exp(-Math.max(0,area)*Math.max(0,defect));
export const dopantMean=(sideNm,concCm3)=>Math.max(0,concCm3)*(Math.max(0,sideNm)*1e-7)**3;
export const dopantStats=(side,conc)=>{let mean=dopantMean(side,conc);return{mean,sigma:Math.sqrt(mean),cv:mean?100/Math.sqrt(mean):Infinity,p0:Math.exp(-mean)}};
export function poissonSample(lambda,rng){if(lambda<=0)return 0;if(lambda>30){const groups=Math.ceil(lambda/25);let sum=0;for(let i=0;i<groups;i++)sum+=poissonSample(lambda/groups,rng);return sum}let l=Math.exp(-lambda),p=1,k=0;do{k++;p*=rng()}while(p>l);return k-1}
export const den=(s)=>({length:1/s,voltage:1/s,doping:s,field:1,capacitance:1/s,current:1/s,delay:1/s,power:1/s**2,density:s**2,powerDensity:1});
export const wave=(fGHz,lengthMm,v=1.5e8)=>({lambdaMm:v/(fGHz*1e9)*1000,delayPs:lengthMm*1e-3/v*1e12,ratio:lengthMm/(v/(fGHz*1e9)*1000)});
export const rc=(lengthFactor,widthFactor)=>({r:lengthFactor/widthFactor,c:lengthFactor,tau:lengthFactor**2/widthFactor});
export const scheil=(k,f)=>k*Math.pow(1-clamp(f,0,.95),k-1);
export const gaussian=(x,mean,sigma)=>Math.exp(-((x-mean)**2)/(2*sigma**2));
export const cumulative=(y,n)=>Math.pow(y,n);
export const cost=(wafer,nd,y)=>nd*y?wafer/(nd*y):Infinity;
export const surface=(x,z,thickAmp,bowAmp,saddle=0)=>{let rr=x*x+z*z,mid=bowAmp*(1-rr)+saddle*(x*x-z*z),thick=200+thickAmp*(x*Math.cos(z*2.4));return{mid,thick,top:mid+thick/2,bottom:mid-thick/2}};
export function qcMetrics(thickAmp,bowAmp,saddle=0,n=41){let thick=[],mid=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){let x=-1+2*i/(n-1),z=-1+2*j/(n-1);if(x*x+z*z<=1+1e-9){let q=surface(x,z,thickAmp,bowAmp,saddle);thick.push(q.thick);mid.push(q.mid)}}// Reference plane through 3 virtual equiangular edge points. For saddle, derive plane from points.
 const f0=surface(1,0,thickAmp,bowAmp,saddle).mid, f1=surface(-.5,Math.sqrt(3)/2,thickAmp,bowAmp,saddle).mid,f2=surface(-.5,-Math.sqrt(3)/2,thickAmp,bowAmp,saddle).mid;
 let a=(2*f0-f1-f2)/3,b=(f1-f2)/Math.sqrt(3),c=(f0+f1+f2)/3,d=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){let x=-1+2*i/(n-1),z=-1+2*j/(n-1);if(x*x+z*z<=1+1e-9)d.push(surface(x,z,thickAmp,bowAmp,saddle).mid-a*x-b*z-c)}
 return {ttv:Math.max(...thick)-Math.min(...thick),bow:surface(0,0,thickAmp,bowAmp,saddle).mid-c,warp:Math.max(...d)-Math.min(...d),minThickness:Math.min(...thick),maxThickness:Math.max(...thick),plane:{a,b,c}}}
export function roughness(amp,n=200){const v=Array.from({length:n},(_,i)=>amp*(0.68*Math.sin(i/n*Math.PI*8)+0.25*Math.sin(i/n*Math.PI*26)+0.12*Math.cos(i/n*Math.PI*74)));const mean=v.reduce((s,x)=>s+x,0)/n;const z=v.map(x=>x-mean);return{z,ra:z.reduce((s,x)=>s+Math.abs(x),0)/n,rq:Math.sqrt(z.reduce((s,x)=>s+x*x,0)/n)}}
export function crystalAtoms(cells=1){let basis=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0],[.25,.25,.25],[.25,.75,.75],[.75,.25,.75],[.75,.75,.25]],seen=new Map();for(let i=-1;i<=cells;i++)for(let j=-1;j<=cells;j++)for(let k=-1;k<=cells;k++)for(let n=0;n<8;n++){let a=[i+basis[n][0],j+basis[n][1],k+basis[n][2]];if(a.every(v=>v>=0&&v<=cells)){let key=a.join(',');seen.set(key,{p:a,kind:n<4?0:1})}}return [...seen.values()]}
export const planeNormal=(hkl)=>{let m=Math.hypot(...hkl);return hkl.map(x=>x/m)};
export function planePoints(hkl,t=1,size=1){let pts=[],edges=[];for(let axis=0;axis<3;axis++)for(let b of [0,size])for(let c of[0,size]){let a=[0,0,0],q=[0,0,0];a[(axis+1)%3]=q[(axis+1)%3]=b;a[(axis+2)%3]=q[(axis+2)%3]=c;q[axis]=size;edges.push([a,q])}for(let [a,b] of edges){let da=hkl.reduce((s,h,i)=>s+h*a[i],0)-t,db=hkl.reduce((s,h,i)=>s+h*b[i],0)-t;if(Math.abs(da)<1e-7)pts.push(a);if(Math.abs(db)<1e-7)pts.push(b);if(da*db<0){let l=da/(da-db);pts.push(a.map((x,i)=>x+(b[i]-x)*l))}}let p=[...new Map(pts.map(x=>[x.map(v=>v.toFixed(6)).join(','),x])).values()];if(p.length<3)return p;let mean=[0,1,2].map(i=>p.reduce((s,x)=>s+x[i],0)/p.length),n=planeNormal(hkl),u=unit(Math.abs(n[0])<.9?cross(n,[1,0,0]):cross(n,[0,1,0])),v=cross(n,u);return p.sort((a,b)=>Math.atan2(dot(sub(a,mean),v),dot(sub(a,mean),u))-Math.atan2(dot(sub(b,mean),v),dot(sub(b,mean),u)))}
export const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(v=>v/Math.hypot(...a));
export function layerProjection(hkl,t=1,size=1){let n=planeNormal(hkl),u=unit(Math.abs(n[0])<.9?cross(n,[1,0,0]):cross(n,[0,1,0])),v=cross(n,u);return crystalAtoms(size).filter(a=>Math.abs(dot(a.p,hkl)-t)<1e-7).map(a=>({u:dot(a.p,u),v:dot(a.p,v),kind:a.kind}))}

// Educational Rayleigh estimate; no process-node inference or tool specification.
export const rayleighCD=(lambdaNm,na,k1)=>[lambdaNm,na,k1].every(Number.isFinite)&&lambdaNm>0&&na>0&&k1>0?k1*lambdaNm/na:NaN;
// Ideal resistor in classical Johnson-Nyquist regime, one-sided bandwidth in Hz.
export const johnsonNoise=(T_K,R_Ohm,BW_Hz)=>[T_K,R_Ohm,BW_Hz].every(Number.isFinite)&&T_K>=0&&R_Ohm>=0&&BW_Hz>=0?Math.sqrt(4*1.380649e-23*T_K*R_Ohm*BW_Hz):NaN;
// Synthetic normalized concentration field for visual section scanning; deliberately no fitted physical/material parameters.
export function concentrationField(z,r,mode){z=clamp(z,0,1);r=clamp(r,0,1);return mode===0?.70+.60*z:mode===1?.85+.30*r:.65+.50*z+.25*r}
