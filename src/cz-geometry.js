/* Original Czochralski cutaway, based on primary manufacturer descriptions.
   Idealized dimensions and phase chronology; no equipment settings. */
import * as THREE from 'three';
export const CZ_PHASES=[
 'پلی‌سیلیکون در بوته؛ گرمایش بیرونی و ذوب ماده',
 'تماس بذر تک‌بلور با سطح مذاب؛ آغاز انجماد',
 'رشد گردن باریک برای کمک به محدودکردن نابجایی',
 'گسترش شانه و گذار به قطر بدنه',
 'رشد استوانه‌ای با کنترل شکل فصل مشترک و کشش',
 'باریک‌شدن دم مخروطی پیش از جداسازی',
 'جداسازی و سردشدن؛ آماده‌سازی شمش برای ارزیابی'
];
const M=(color,p={})=>new THREE.MeshStandardMaterial({color,roughness:.42,metalness:.17,side:THREE.DoubleSide,...p});
export function createCZGeometry(g,{crystalRadiusScale=1}={}){
 const steel=M(0x7996a5,{metalness:.66}),heater=M(0x9c4c33,{emissive:0xd85117,emissiveIntensity:.24,roughness:.55}),graphite=M(0x3c4750,{metalness:.17}),quartz=M(0xe5e3d6,{metalness:.01,roughness:.38}),liquid=M(0xf5ac4b,{emissive:0xdf6a20,emissiveIntensity:.40}),crystal=M(0x91a8b9,{metalness:.43,roughness:.22}),seed=M(0xc1d3d6),gold=M(0xe1a24c),poly=M(0x8a929b,{roughness:.8});
 const add=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
 const lathe=(pts,m,cut=false)=>add(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),80,cut?1.5:0,cut?4.25:Math.PI*2),m);
 const cyl=(r1,r2,h,m,y)=>add(new THREE.CylinderGeometry(r1,r2,h,64),m,0,y,0);
 const ring=(r,t,m,y,arc=2*Math.PI)=>{const o=add(new THREE.TorusGeometry(r,t,12,80,arc),m,0,y,0);o.rotation.x=Math.PI/2;return o};
 cyl(2.72,2.72,.19,steel,.05);cyl(1.8,1.9,.20,graphite,.24);
 lathe([[2.4,.18],[2.4,4.98],[2.48,4.98],[2.48,.18],[2.4,.18]],M(0xadc6ce,{transparent:true,opacity:.27,depthWrite:false}),true);
 lathe([[2.06,.45],[2.06,2.02],[2.18,2.02],[2.18,.45],[2.06,.45]],heater,true);
 for(let i=0;i<10;i++){const a=1.5+4.25*(i+.5)/10;add(new THREE.BoxGeometry(.13,1.49,.13),heater,2.03*Math.sin(a),1.24,2.03*Math.cos(a));}
 lathe([[1.35,.38],[1.68,.52],[1.86,1.85],[1.94,1.85],[1.88,.53],[1.43,.30],[1.35,.38]],graphite,true);
 lathe([[1.32,.46],[1.58,.59],[1.72,1.83],[1.80,1.83],[1.73,.51],[1.34,.40],[1.32,.46]],quartz,true);
 let melt=lathe([[0,.52],[1.50,.52],[1.65,1.32],[0,1.32]],liquid);
 const flakes=[];for(let i=0;i<37;i++){let a=i*2.39996,r=1.40*Math.sqrt((i+.5)/37);let f=add(new THREE.IcosahedronGeometry(.12+(i%4)*.02,0),poly,r*Math.cos(a),1.31+.18*Math.sin(i),r*Math.sin(a));f.rotation.set(i*.2,i*.4,i*.73);flakes.push(f);}
 let ing=lathe([[0,1.33],[.12,1.33],[.12,1.7],[0,1.7]],crystal),sd=cyl(.12,.12,.32,seed,1.89),chuck=cyl(.20,.16,.25,steel,2.17),shaft=cyl(.085,.085,1,steel,3.9);
 const top=cyl(1.95,1.95,.19,steel,4.99);top.material.transparent=true;top.material.opacity=.88;
 const state=[[0,0,0,1.32],[.12,.12,.20,1.32],[.14,.13,.68,1.32],[.72,.14,1.13,1.32],[1.18,.14,2.04,1.32],[1.15,.08,2.40,1.32],[1.14,.03,2.35,1.65]];
 function remake(o,pts){o.geometry.dispose();o.geometry=new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),64)}
 function setProgress(q){q=Math.max(0,Math.min(6,q));const i=Math.floor(q),j=Math.min(6,i+1),u=q-i,[body,tip,len,base]=state[i].map((x,n)=>x+(state[j][n]-x)*u);
  flakes.forEach((f,n)=>{f.visible=q<.95&&n/37>q;f.scale.setScalar(Math.max(.01,1-q));});
  ing.visible=q>.82;sd.visible=q>.75;
  if(ing.visible){const len2=Math.max(.05,len),y=base,br=body*Math.max(.3,Math.min(1,crystalRadiusScale));remake(ing,[[0,y],[q>=5?Math.max(.03,tip):br*.86,y],[br,y+Math.min(.37,len2*.28)],[br,y+len2*.64],[.14,y+len2*.91],[.12,y+len2],[0,y+len2]]);}
  const top=base+len+.16;sd.position.y=top+.05;chuck.position.y=top+.30;shaft.position.y=(top+.43+4.98)/2;shaft.scale.y=Math.max(.03,4.98-top-.43);melt.position.y=-.05*Math.min(1,q/5);
 }
 setProgress(0);return{setProgress};
}
