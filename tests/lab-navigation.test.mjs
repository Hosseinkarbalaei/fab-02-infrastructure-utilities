import assert from 'node:assert/strict';
import {STATIONS,ROOM,COLLIDERS,PLAYER_RADIUS,clear,move,route,approach,near,cameraPoint,clearCamera} from '../src/lab-navigation.mjs';
let checks=0;for(let x=-9;x<=9;x+=.37)for(let z=-6.5;z<=6.5;z+=.37){if(!clear(x,z))continue;for(let j=0;j<6;j++){let dx=Math.cos(j*Math.PI/3)*2.2,dz=Math.sin(j*Math.PI/3)*2.2;let q=move({x,z},dx,dz);assert(clear(q.x,q.z));checks++}}
for(let a of STATIONS){assert(clear(...Object.values(approach(a.i))));for(let b of STATIONS){let p=approach(a.i);for(let q of route(p,b.i)){let d=Math.hypot(q.x-p.x,q.z-p.z);for(let j=0;j<Math.ceil(d/.04);j++){let dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(l<.001)break;p=move(p,dx*Math.min(1,.04/l),dz*Math.min(1,.04/l));assert(clear(p.x,p.z));checks++}}assert(near(p,b.i));checks++}}
for(let p of [{x:-8.5,z:-6.5},{x:3.6,z:5.8},{x:-3.1,z:-6.0},{x:8.4,z:6.1}])for(let b of STATIONS){if(!clear(p.x,p.z))continue;let v={...p};for(let q of route(v,b.i)){let n=Math.ceil(Math.hypot(q.x-v.x,q.z-v.z)/.05);for(let j=0;j<n;j++){let dx=q.x-v.x,dz=q.z-v.z,l=Math.hypot(dx,dz);if(l<.001)break;v=move(v,dx*Math.min(1,.05/l),dz*Math.min(1,.05/l));assert(clear(v.x,v.z));checks++}}assert(near(v,b.i));checks++}
for(let s of STATIONS){let p=approach(s.i),q=cameraPoint(p,{x:s.x,y:2.1,z:s.z});assert(clearCamera(q.x,q.z,q.y,.1));checks++}
console.log('Navigation collision, route and camera checks',checks,'PASS');
import {concentrationField as C} from '../src/models.mjs';
for(let i=0;i<=100;i++){let x=i/100;assert(Math.abs(C(x,0,0)-C(x,1,0))<1e-12);assert(Math.abs(C(0,x,1)-C(1,x,1))<1e-12);assert(Math.abs(C(x,x,2)-(.65+.75*x))<1e-12)}console.log('303 independent synthetic concentration checks PASS');

assert(!clear(-3,1.64));assert(clearCamera(-3,1.64,2.5));assert(!clearCamera(-6,-4.8,2.5));console.log('Camera height/trolley occlusion regression PASS');
