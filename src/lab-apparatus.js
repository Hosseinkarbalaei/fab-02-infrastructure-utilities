/*
   Wafer engineering lab • original educational Three.js apparatus, 2027-01.
   References for scientific and equipment context (not geometry copied from vendor tools):
   Rigaku FSAS III / II — X-ray crystal orientation, cut plane/notch verification:
     https://rigaku.com/products/semiconductor-metrology/near-fab/fsas-iii
     https://rigaku.com/products/semiconductor-metrology/near-fab/fsas-ii
   PVA TePla — industrial CZ pulling and vertical float-zone apparatus:
     https://www.pvatepla.com/products-technologies/crystal-growth/czochralski-process/
     https://www.pvatepla.com/products-technologies/crystal-growth/float-zone/fz-35/
   SUMCO — wafer process from ingot preparation through slicing, lapping and polish:
     https://www.sumcosi.com/english/products/process/
   NIST — IR interferometry and reference-wafer thickness/flatness metrology:
     https://www.nist.gov/publications/interferometric-thickness-calibration-300mm-silicon-wafers
     https://www.nist.gov/publications/optical-flatness-metrology-300-mm-silicon-wafers
   KLA / NIST — automated patterned-wafer imaging and die-to-die inspection:
     https://bbp.kla.com/
     https://www.nist.gov/publications/fundamental-limits-optical-patterned-defect-metrology
   Onto Innovation — separate defect-map viewer:
     https://ontoinnovation.com/products/discover-review/
   Schematic pedagogic cutaways and motions. NOT industrial CAD, operating instructions,
   real optical rays, metrology results, hazard interlocks, specified recipes, or vendor claims.
   "Open" is a virtual cutaway; actual chambers must not be opened while in operation.
*/
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createCZGeometry,CZ_PHASES} from './cz-geometry.js';
import {createFZGeometry,FZ_PHASES} from './fz-geometry.js';
import {makeWaferProcess,WAFER_PHASES} from './wafer-process-geometry.js';

const TAU=2*Math.PI, V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const C={white:0xeaf0ed,ivory:0xf4f3e9,silver:0x9fb5be,steel:0x7896a4,ink:0x2b4858,deep:0x456572,teal:0x228f91,cyan:0x88ccd2,blue:0x547d9b,mint:0x9acdc1,copper:0xc78249,gold:0xd4a65d,purple:0x806aa5,red:0xc56e51,black:0x243b44};
const mt=(c,p={})=>new THREE.MeshStandardMaterial({color:c,roughness:.43,metalness:.16,...p});
const add=(g,geo,mat,x=0,y=0,z=0)=>{let q=new THREE.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;g.add(q);return q;};
const bx=(g,w,h,d,m,x=0,y=0,z=0)=>add(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cy=(g,r,h,m,x=0,y=0,z=0,r2=r)=>add(g,new THREE.CylinderGeometry(r,r2,h,32,1),m,x,y,z);
const tor=(g,r,t,m,x=0,y=0,z=0,arc=TAU)=>add(g,new THREE.TorusGeometry(r,t,10,56,arc),m,x,y,z);
const gr=(g,x=0,y=0,z=0)=>{let a=new THREE.Group();a.position.set(x,y,z);g.add(a);return a};
const rod=(g,a,b,r,m)=>{let d=b.clone().sub(a),q=cy(g,r,d.length(),m);q.position.copy(a.clone().lerp(b,.5));q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q};
const ball=(g,r,m,x,y,z)=>add(g,new THREE.SphereGeometry(r,16,10),m,x,y,z);
const line=(g,m,color)=>{let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(6),3));let obj=new THREE.Line(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity:.88}));obj.frustumCulled=false;g.add(obj);return obj};
function moveLine(o,a,b){let p=o.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,b.x,b.y,b.z);p.needsUpdate=true}
function disposeTree(g){let gs=new Set(),ms=new Set(),ts=new Set();g.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(let m of [].concat(o.material||[])){ms.add(m);for(let t of Object.values(m))if(t?.isTexture)ts.add(t)}});gs.forEach(q=>q.dispose());ms.forEach(q=>q.dispose());ts.forEach(q=>q.dispose());g.clear()}
function materialSet(accent){return {
 skin:mt(C.white,{roughness:.36,metalness:.15}),light:mt(C.ivory),steel:mt(C.steel,{metalness:.68,roughness:.29}),
 brushed:mt(C.silver,{metalness:.65,roughness:.32}),dark:mt(C.ink,{roughness:.42,metalness:.40}),
 rubber:mt(C.black,{metalness:0,roughness:.82}),accent:mt(accent,{roughness:.36,metalness:.26}),
 wafer:mt(0x91b2c4,{metalness:.76,roughness:.23}),glass:mt(0x9dc6cd,{transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide,roughness:.16,metalness:.05}),
 copper:mt(C.copper,{metalness:.72,roughness:.31}),orange:mt(C.gold,{emissive:0x9b5127,emissiveIntensity:.16}),lamp:mt(0x50b6a0,{emissive:0x238d77,emissiveIntensity:.55}),red:mt(C.red,{emissive:C.red,emissiveIntensity:.12}),screen:mt(0x263f4b,{metalness:.13,roughness:.30}),
 dashed:mt(0xe9f1ed,{transparent:true,opacity:.15,depthWrite:false,side:THREE.DoubleSide})
}}
function textSurface(g,w,h,x,y,z,draw,mfallback){
 let mat=mfallback,canvas=null,ctx=null,tex=null;
 if(typeof document!=='undefined'&&document.createElement){canvas=document.createElement('canvas');canvas.width=1024;canvas.height=Math.max(128,Math.floor(1024*h/w));ctx=canvas.getContext('2d');if(ctx){tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;mat=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide})}}
 let p=add(g,new THREE.PlaneGeometry(w,h),mat,x,y,z);p.castShadow=false;p.receiveShadow=false;
 function paint(fn=draw){if(!ctx||!fn)return;fn(ctx,canvas.width,canvas.height);tex.needsUpdate=true;}
 paint();return {object:p,paint};
}
function nameplate(g,w,h,x,y,z,name,en,accent,M){
 return textSurface(g,w,h,x,y,z,(c,W,H)=>{c.fillStyle='#f6faf7';c.fillRect(0,0,W,H);c.fillStyle='#'+accent.toString(16).padStart(6,'0');c.fillRect(0,0,22,H);c.fillStyle='#173f4d';c.textAlign='right';c.direction='rtl';c.font='700 '+Math.round(H*.43)+'px Atlas,Vazirmatn,sans-serif';c.fillText(name,W-35,H*.44);c.textAlign='left';c.direction='ltr';c.font='600 '+Math.round(H*.24)+'px Arial,sans-serif';c.fillStyle='#506f77';c.fillText(en,45,H*.82);},M.light);
}
function drawScreen(c,W,H,s,i,n){
 c.fillStyle='#203e4b';c.fillRect(0,0,W,H);c.fillStyle='#2e6673';c.fillRect(0,0,W,H*.23);c.fillStyle='#e3f3ef';c.font='bold '+Math.round(H*.105)+'px Arial,sans-serif';c.direction='ltr';c.textAlign='left';c.fillText('VIRTUAL LAB  /  '+String(i+1).padStart(2,'0'),W*.045,H*.16);
 c.fillStyle='#e6f3ed';c.direction='rtl';c.textAlign='right';c.font='700 '+Math.round(H*.22)+'px Atlas,Vazirmatn,sans-serif';c.fillText(s.title,W*.94,H*.54,W*.88);
 c.font='600 '+Math.round(H*.10)+'px Arial,sans-serif';c.direction='ltr';c.textAlign='left';c.fillStyle='#a9d5cd';c.fillText(s.en||'EDUCATIONAL VIEW',W*.045,H*.72,W*.91);
 for(let j=0;j<n;j++){c.fillStyle=j<=i?'#76c5af':'#5d7680';let ww=W*.88/n;c.fillRect(W*.06+j*ww,H*.87,ww*.77,H*.055)}
}
function controlPanel(g,x,y,z,M,stages){
 let a=gr(g,x,y,z);bx(a,.48,.64,.13,M.dark);bx(a,.425,.385,.024,M.screen,0,.10,.08);
 const surface=textSurface(a,.40,.29,0,.112,.094,(c,W,H)=>drawScreen(c,W,H,stages[0],0,stages.length),M.screen);
 for(let i=0;i<3;i++)cy(a,.031,.035,[M.lamp,M.orange,M.red][i],-.14+i*.14,-.21,.088).rotation.x=Math.PI/2;
 bx(a,.37,.028,.03,M.brushed,0,-.277,.076);rod(a,V(.015,-.32,0),V(.015,-.53,-.12),.028,M.steel);
 return j=>surface.paint((c,W,H)=>drawScreen(c,W,H,stages[j],j,stages.length));
}
function bolts(g,M,xs,ys,z){for(let x of xs)for(let y of ys){const q=cy(g,.028,.014,M.brushed,x,y,z);q.rotation.x=Math.PI/2;}}
function vent(g,M,x,y,z,w=.68,n=7){bx(g,w,.31,.026,M.dark,x,y,z);for(let i=0;i<n;i++)bx(g,w-.07,.015,.033,M.brushed,x,y-.12+.24*i/(n-1),z+.008)}
function feet(g,M,w,d){for(let x of[-w/2+.28,w/2-.28])for(let z of[-d/2+.27,d/2-.27]){cy(g,.105,.10,M.rubber,x,.06,z);cy(g,.043,.105,M.steel,x,.14,z)}}
function sideShell(g,M,w,h,d,base=.72){
 feet(g,M,w,d);bx(g,w,.18,d,M.dark,0,.22,0);bx(g,w-.08,base-.28,d-.10,M.skin,0,(base+.28)/2,0);
 bx(g,w,.09,d,M.brushed,0,base,0);
 for(let x of [-w/2+.064,w/2-.064]){bx(g,.128,h-base-.08,d-.08,M.skin,x,(h+base)/2,0);bx(g,.045,h-base-.09,d-.09,M.steel,x+(x<0?.065:-.065),(h+base)/2,0)}
 bx(g,w-.12,h-base-.08,.11,M.skin,0,(h+base)/2,-d/2+.055);
 bx(g,w,.10,d,M.skin,0,h-.05,0);bx(g,w-.12,.20,.11,M.accent,0,h-.17,d/2-.03);
 // Seams, recessed lower utility doors, fastener rows and service vent.
 for(let x of[-w*.25,w*.25]){bx(g,w*.45,base-.37,.022,M.light,x,(base+.25)/2,d/2-.02);bx(g,.28,.044,.048,M.steel,x,(base+.25)/2+.10,d/2+.011)}
 vent(g,M,0,.36,d/2+.008,w*.42,6);
 for(let x of[-w/2+.09,w/2-.09])bolts(g,M,[x],[base+.07,h-.27],d/2+.024);
}
function doorSet(g,M,{width,height,x=0,y,z,mode='hinge',split=true}){
 let leaves=[],count=split?2:1,leafW=width/count;
 for(let i=0;i<count;i++){
  const left=i===0,sign=left?1:-1,pivot=gr(g,x+(split?(left?-width/2:width/2):-width/2),y,z),center=split?sign*leafW/2:leafW/2;
  bx(pivot,leafW-.015,.075,.055,M.accent,center,height/2,0);
  bx(pivot,leafW-.015,.075,.055,M.brushed,center,-height/2,0);
  for(let dx of[-1,1])bx(pivot,.070,height,.062,M.steel,center+dx*(leafW/2-.042),0,0);
  bx(pivot,leafW-.15,height-.15,.018,M.glass,center,0,-.008);
  let handleX=split?sign*(leafW-.11):leafW-.11;
  bx(pivot,.05,.27,.095,M.dark,handleX,0,.048);bx(pivot,.025,.20,.055,M.brushed,handleX,0,.106);
  let hingeX=left?.035:-.035;for(let yy of[-height*.34,height*.34])cy(pivot,.035,.18,M.dark,hingeX,yy,.001);
  leaves.push({pivot,sign,baseX:pivot.position.x,baseY:pivot.position.y,baseZ:z});
 }
 return f=>{for(let {pivot,sign,baseX,baseY,baseZ} of leaves){if(mode==='lift'){const a=f*Math.PI/2;/* rigid top-jointed overhead cutaway, no shrinking */pivot.rotation.x=a;pivot.position.y=baseY+height*.5*(1-Math.cos(a));pivot.position.z=baseZ-height*.5*Math.sin(a);}else if(mode==='slide'){/* original rigid virtual in-swing side-pocket reveal */pivot.rotation.y=sign*f*1.47;pivot.position.x=baseX-sign*f*.04;}else{pivot.rotation.y=-sign*f*1.36;}}};
}
function notchWafer(g,r,h,m,x=0,y=0,z=0,notch=true){
 const shape=new THREE.Shape(),n=96;
 for(let i=0;i<=n;i++){let a=-Math.PI/2+i*TAU/n,delta=Math.abs(Math.atan2(Math.sin(a+Math.PI/2),Math.cos(a+Math.PI/2))),rr=notch?r*(1-.10*Math.max(0,1-delta/.095)):r,xx=rr*Math.cos(a),yy=rr*Math.sin(a);if(i===0)shape.moveTo(xx,yy);else shape.lineTo(xx,yy)}
 const q=add(g,new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:1,steps:1}),m,x,y,z);q.rotation.x=-Math.PI/2;return q;
}
function benchRails(g,M,half=.9,y=1.1,z=.0){for(let x of[-half,half]){bx(g,.06,.06,1.6,M.brushed,x,y,z);for(let zz of[-.65,.65])bx(g,.19,.065,.22,M.steel,x,y-.05,z+zz)}}
function signalTower(g,M,x,y,z){cy(g,.06,.20,M.dark,x,y,z);cy(g,.057,.079,M.lamp,x,y+.12,z);cy(g,.056,.065,M.orange,x,y+.192,z);cy(g,.055,.056,M.red,x,y+.255,z);cy(g,.065,.025,M.dark,x,y+.298,z)}
function lightBar(g,M,x,y,z,w){bx(g,w,.045,.075,M.dark,x,y,z);let m=mt(0xdfece6,{emissive:0xcbe4d7,emissiveIntensity:.22});bx(g,w-.08,.022,.06,m,x,y-.03,z);}

const S0=[
 {title:'بارگذاری نمونه',en:'LOAD SAMPLE',detail:'ویفر و بذر روی نگه‌دارنده قرار می‌گیرند. جهت ظاهری شیار به‌تنهایی صفحهٔ بلوری را تعیین نمی‌کند.'},
 {title:'هم‌راستایی هندسی',en:'ALIGN NOTCH',detail:'موقعیت لبه و شیار در مرجع مکانیکی تثبیت می‌شود. زاویه شیار و جهت صفحهٔ بلوری کمیت‌های مستقل‌اند.'},
 {title:'پراش و پیمایش زاویه‌ای',en:'XRD ROCKING SCAN',detail:'فرستنده و آشکارساز در نمای مفهومی پیرامون نمونه قرار می‌گیرند. قله پراش به جهت شبکه مربوط است؛ خطوط رنگی فقط نمایش مسیرند.'},
 {title:'تطبیق جهت و صفحه',en:'ORIENTATION CHECK',detail:'زاویه سطح بریده‌شده نسبت به صفحه مرجع و موقعیت شیار ثبت می‌شود. سلول الماسیِ بزرگ‌نمایی‌شده فقط مدل آموزشی است و مقدار واقعی زاویه یا نتیجه آزمایش ارائه نمی‌کند.'}
];
const CZ_DETAIL=[
 'پلی‌سیلیکون در بوتهٔ کوارتز قرار دارد و گرم‌کن پیرامون بوته، مذاب را شکل می‌دهد؛ نمای برش مجازی است.',
 'بذر جهت‌دار با سطح مذاب تماس می‌گیرد؛ نظم شبکه در فصل مشترک انجماد منتقل می‌شود.',
 'گردن باریک در آغاز رشد به محدودشدن امتداد نابجایی کمک می‌کند.',
 'قطر بلور در شانه افزایش می‌یابد؛ شکل فصل مشترک و کنترل کشش اهمیت دارد.',
 'بدنه استوانه‌ای بلور از مذاب رشد می‌کند؛ سازوکار واقعی نیازمند کنترل فرایند دقیق است.',
 'دم مخروطی کوچک‌شده شکل می‌گیرد تا جداسازی تدریجی از مذاب امکان‌پذیر باشد.',
 'شمش پس از جداسازی و سردشدن، برای اندازه‌گیری جهت، عیوب و خواص ماده آماده می‌شود.'
];
const CZ_T=['ذوب ماده','تماس بذر','رشد گردن','گسترش شانه','رشد بدنه','دم مخروطی','جداسازی'];
const CZ_E=['CHARGE / MELT','SEED CONTACT','NECKING','SHOULDER','BODY GROWTH','END CONE','COOL / INSPECT'];
const CZ_ST=CZ_T.map((title,i)=>({title,en:CZ_E[i],detail:CZ_DETAIL[i]}));
const FZ_ST=FZ_PHASES.map(q=>({title:q.title,en:q.en,detail:q.copy+' '+q.take}));
const WAFER_ST=WAFER_PHASES.map(q=>({title:q.title,en:q.en,detail:q.copy+' '+q.take}));
const META_ST=[
 {title:'استقرار بدون تغییر شکل تحمیلی',en:'FREE SUPPORT',detail:'برای مشاهده هندسه آزاد، نمونه روی تکیه‌گاه لبه‌ای نمایش داده شده است؛ مرجع و روش نگه‌داری باید در آزمون واقعی تعریف شوند.'},
 {title:'اندازه‌گیری دو سطح',en:'UPPER / LOWER SURFACES',detail:'پیکان‌های مفهومی دو حسگر مقابل، موقعیت دو سطح را از یک مرجع مشترک نشان می‌دهند. این چیدمان مفهومی، نقشه‌بردار IR3 انستیتو NIST نیست.'},
 {title:'نقشه ضخامت و TTV',en:'THICKNESS VARIATION',detail:'اختلاف موضعی دو سطح، ضخامت را می‌دهد. اختلاف بیشینه و کمینه ضخامت، TTV است. رنگ‌ها مصنوعی و بدون واحد کالیبره‌اند.'},
 {title:'خمیدگی سطح میانی',en:'MIDPLANE · BOW / WARP',detail:'خم‌شدن همزمان دو سطح با ضخامت ثابت می‌تواند TTV کوچک ولی Bow/Warp غیرصفر ایجاد کند؛ ارتفاع عمداً بزرگ‌نمایی شده است.'}
];
const INSP_ST=[
 {title:'انتقال نمونه الگودار',en:'WAFER TRANSFER',detail:'ویفر الگودار از کاست نمونه به نگه‌دارنده انتقال می‌یابد. این نما مفهوم انتقال و نگه‌داری را نمایش می‌دهد.'},
 {title:'پیمایش نوری الگوها',en:'OPTICAL PATTERN SCAN',detail:'هد نوری روی مختصات مختلف پیکسل/دای حرکت می‌کند؛ مقایسه الگوها می‌تواند نامزدهای عیب را مشخص کند.'},
 {title:'نقشه عیب مشکوک',en:'DEFECT REVIEW MAP',detail:'نقاط قرمز کاندیدای عیب مصنوعی‌اند، نه نتیجه اندازه‌گیری. وجود عیب نوری الزاماً به معنی خرابی الکتریکی دای نیست.'},
 {title:'آزمون الکتریکی جداگانه',en:'ELECTRICAL TEST MAP',detail:'پذیرش الکتریکی به آزمون جداگانه نیاز دارد. سبز و قرمز فقط نمونهٔ مصنوعی طبقه‌بندی هستند، نه نتیجه بازرسی نوری یا بازده تولید واقعی.'}
];
const INFO=[
 ['اندازه‌گیری جهت بلور','CRYSTAL ORIENTATION',C.teal,S0],
 ['رشد بلور با بوته','CZOCHRALSKI',C.copper,CZ_ST],
 ['رشد بلور بی‌بوته','FLOAT ZONE',C.blue,FZ_ST],
 ['برش و پرداخت ویفر','WAFER PREPARATION',C.gold,WAFER_ST],
 ['متروژی هندسی','WAFER GEOMETRY',C.purple,META_ST],
 ['بازرسی و آزمون','PATTERN INSPECTION',C.teal,INSP_ST]
];
export const APPARATUS_STAGES=INFO.map(q=>q[3]);

function xrdInterior(g,M){
 // Source/detector goniometer and a moving wafer chuck; separable sample and notch.
 let x0=-.19, y0=1.25,z0=-.04, center=V(x0,y0,z0), work=gr(g,x0,y0,z0);
 benchRails(g,M,.90,.87,-.07);bx(g,1.97,.14,1.66,M.light,x0,.99,z0);cy(work,.49,.14,M.dark,0,-.08,0);cy(work,.40,.05,M.brushed,0,-.001,0);
 const disk=gr(work,0,.03,0);notchWafer(disk,.62,.039,M.wafer);let waferMark=bx(disk,.068,.012,.06,M.orange,0,.051,.58);
 // The rear arc is a physical support for the two pivot assemblies, not a beam line.
 let arc=tor(g,.95,.036,M.steel,x0,y0,z0-.29,Math.PI);arc.rotation.z=0;let rail2=tor(g,1.02,.019,M.brushed,x0,y0,z0-.32,Math.PI);
 const src=gr(g),det=gr(g), lens=mt(0x79c0c8,{metalness:.27,roughness:.15});
 for(let [a,isSrc] of [[src,true],[det,false]]){bx(a,.25,.28,.23,M.dark,0,.03,0);cy(a,.115,.24,M.brushed,0,-.134,0);cy(a,.073,.075,isSrc?M.orange:lens,0,-.294,0);bx(a,.055,.19,.07,M.steel,.15,.04,-.07);}
 const beamA=line(g,M,C.gold),beamB=line(g,M,C.teal), arrows=gr(g);
 for(let i=0;i<2;i++){let a=(i?1:-1)*.25;bx(arrows,.03,.015,.32,M.orange,x0+a,y0+.32,z0)}
 // Direction marker and physical edge tray for seed sample.
 let seedTray=gr(g,.83,1.05,.12);bx(seedTray,.43,.08,.59,M.dark,0,0,0);let seed=cy(seedTray,.105,.36,M.wafer,0,.15,0);seed.rotation.z=Math.PI/2;
 const result=gr(g,-.22,1.54,.32);let latticeMat=mt(C.teal,{metalness:.21}),shiftMat=mt(C.gold,{metalness:.23}),bond=mt(C.deep,{roughness:.6});
 // Ideal conventional diamond-cubic cell (FCC + (1/4,1/4,1/4)); magnified concept, not XRD reconstruction.
 const lattice=[],scale=.49;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)if((i+j+k)%2===0)lattice.push({p:V(i*.5,j*.5,k*.5),shift:false});
 for(let p of[[.25,.25,.25],[.25,.75,.75],[.75,.25,.75],[.75,.75,.25]])lattice.push({p:V(...p),shift:true});
 for(let a of lattice){a.v=a.p.clone().sub(V(.5,.5,.5)).multiplyScalar(scale);ball(result,.030,a.shift?shiftMat:latticeMat,a.v.x,a.v.y,a.v.z)}
 for(let i=0;i<lattice.length;i++)for(let j=i+1;j<lattice.length;j++)if(Math.abs(lattice[i].p.distanceTo(lattice[j].p)-Math.sqrt(3)/4)<1e-7)rod(result,lattice[i].v,lattice[j].v,.012,bond);
 const plane=bx(result,.53,.012,.53,mt(C.gold,{transparent:true,opacity:.30,depthWrite:false,side:THREE.DoubleSide}),0,-.02,0);
 nameplate(result,.78,.13,0,.39,.26,'شبکه مکعب الماسی','IDEAL DIAMOND CELL',C.teal,M);result.rotation.z=.10;
 function stage(i,p){let q=smooth(p),theta=i===2?.55+q*.43:.70;work.position.z=z0+(i===0?.46*(1-q):0);disk.rotation.y=i===0?-.30:i===1?-.30+.30*q:0;
 for(let [arm,s] of [[src,-1],[det,1]]){let r=.86;arm.position.set(x0+s*r*Math.cos(theta),y0+r*Math.sin(theta),z0);arm.quaternion.setFromUnitVectors(V(0,-1,0),center.clone().sub(arm.position).normalize());}
 beamA.visible=beamB.visible=(i===2);let A=src.position.clone().add(center.clone().sub(src.position).normalize().multiplyScalar(.31)),B=det.position.clone().add(center.clone().sub(det.position).normalize().multiplyScalar(.31));moveLine(beamA,A,center.clone().add(V(0,.075,0)));moveLine(beamB,center.clone().add(V(0,.075,0)),B);
 arrows.visible=i===1;result.visible=i===3;seedTray.visible=i===0;
 }
 return {stage};
}

function growerInterior(g,M,fz){
 const baseY=.80,x=-.18,z=-.10,process=gr(g,x,baseY,z),scale=fz?.365:.37;process.scale.setScalar(scale);
 const geom=fz?createFZGeometry(process):createCZGeometry(process,{crystalRadiusScale:.63});
 // Distinct service tubing and column drive enclosure behind the transparent chamber.
 for(let xx of[-1.10,.88]){
  rod(g,V(xx,.79,-.70),V(xx,2.82,-.70),.055,M.steel);
  for(let yy of[.98,1.83,2.68])bx(g,.18,.08,.13,M.brushed,xx,yy,-.70);
 }
 if(fz){let terminal=gr(g,.96,1.43,-.63);bx(terminal,.28,.49,.40,M.dark);for(let j=0;j<2;j++){rod(terminal,V(-.17,j*.16,0),V(-.38,j*.16,0),.049,M.copper);cy(terminal,.069,.06,M.copper,-.16,j*.16,.03)}}
 else{for(let j=0;j<5;j++){let o=tor(g,.14,.021,M.copper,.91,.89+j*.11,-.68);o.rotation.x=Math.PI/2;}bx(g,.32,.30,.39,M.steel,.92,.81,-.70)}
 let last=NaN;return{stage(i,p){let value=Math.max(0,i-(i?1:0)*(1-smooth(p)));if(i===0)value=0;value=Math.round(value*18)/18;if(value!==last){geom.setProgress(value);last=value}}};
}

function finishInterior(g,M){
 let bay=gr(g,-.17,.78,-.02),scene=null,stageIndex=-1,geom=null,prev=-1;
 // No single commercial tool performs all steps: modular virtual bay switches one apparatus at a time.
 bx(g,2.31,.13,1.97,M.brushed,-.17,.74,-.02);
 benchRails(g,M,1.02,.845,-.06);
 for(let xx of[-1.29,1.0]){bx(g,.095,1.45,.11,M.steel,xx,1.57,-.82);for(let yy of[.99,1.7,2.33])bx(g,.18,.09,.15,M.deep||M.dark,xx,yy,-.82)}
 let pump=gr(g,.92,1.13,-.6);cy(pump,.15,.26,M.steel,0,0,0);bx(pump,.31,.12,.30,M.dark,0,-.19,0);for(let j=0;j<5;j++)bx(pump,.028,.15,.24,M.brushed,-.12+j*.06,0,.16);
 return{stage(i,p){if(i!==stageIndex){if(scene){bay.remove(scene);disposeTree(scene)}scene=gr(bay);scene.scale.setScalar(.40);geom=makeWaferProcess(scene,i,{roundDamage:true,smoothSlicing:true});stageIndex=i;prev=-1}let k=Math.round(smooth(p)*50)/50;if(k!==prev){geom.setProgress(k);prev=k}}}
}

function curvedWafer(g,r,base,kind,M){
 const N=64,K=9,coords=[],colors=[],indices=[],pos=(rr,a,upper)=>{let x=r*rr*Math.cos(a),z=r*rr*Math.sin(a),mid=kind===2? .135*(rr*rr-.38):kind===3?.10*(x*x-z*z)/(r*r):0,delta=kind===1?.038*(.65*Math.sin(a*2+rr*4)*rr):0;return[x,base+mid+(upper?1:-1)*(.036+delta),z]};
 for(let side of[0,1])for(let j=0;j<=K;j++)for(let i=0;i<N;i++){let rr=j/K,a=i*TAU/N;coords.push(...pos(rr,a,side===1));let c=new THREE.Color(kind===1&&side===1?0x2a8a92:0x92adbc);if(kind===1&&side===1)c.lerp(new THREE.Color(0xe0b25b),(.5+.5*Math.sin(a*2+rr*4))*rr*.85);colors.push(c.r,c.g,c.b);}
 const layer=(K+1)*N;
 for(let s=0;s<2;s++)for(let j=0;j<K;j++)for(let i=0;i<N;i++){let p=s*layer+j*N+i,q=s*layer+j*N+(i+1)%N,u=p+N,v=q+N;if(s===1)indices.push(p,u,q,q,u,v);else indices.push(p,q,u,q,v,u)}
 for(let i=0;i<N;i++){let p=K*N+i,q=K*N+(i+1)%N;indices.push(p,p+layer,q,q,p+layer,q+layer)}
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geom.setIndex(indices);geom.computeVertexNormals();
 return add(g,geom,mt(C.white,{vertexColors:true,side:THREE.DoubleSide,roughness:.40,metalness:.24}));
}
function metrologyInterior(g,M){
 const cx=-.20, cy0=1.41,cz=-.05, fixture=gr(g,cx,cy0,cz);benchRails(g,M,.93,.91,-.07);
 // Open ring support: the central underside is not blocked by a fictitious solid chuck.
 let support=tor(g,.73,.041,M.dark,cx,cy0-.19,cz);support.rotation.x=Math.PI/2;const pads=[];
 for(let j=0;j<3;j++){let a=j*TAU/3;rod(g,V(cx+.72*Math.cos(a),.93,cz+.72*Math.sin(a)),V(cx+.69*Math.cos(a),cy0-.19,cz+.69*Math.sin(a)),.035,M.steel);let q=cy(g,.052,.12,M.brushed,cx+.69*Math.cos(a),cy0-.111,cz+.69*Math.sin(a));pads.push({q,a});}
 let surfaces=[0,1,2].map(k=>curvedWafer(fixture,.79,0,k,M));surfaces.forEach(q=>q.visible=false);
 let ref=add(g,new THREE.CircleGeometry(.88,64),mt(C.gold,{transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}),cx,cy0,cz);ref.rotation.x=-Math.PI/2;
 for(let y of[.90,2.25]){bx(g,2.02,.095,.20,M.steel,cx,y,cz-.04);bx(g,1.92,.028,.06,M.brushed,cx,y+.06,cz+.10)}
 const upper=gr(g,cx,2.04,cz),lower=gr(g,cx,1.01,cz);
 for(let [a,sign] of [[upper,-1],[lower,1]]){bx(a,.31,.20,.29,M.dark);cy(a,.115,.14,M.steel,0,sign*.16,0);cy(a,.073,.06,M.copper,0,sign*.25,0);}
 let bTop=line(g,M,C.gold),bBottom=line(g,M,C.teal);
 const refDots=gr(g,cx,cy0+.007,cz);for(let i=0;i<8;i++){let a=i*TAU/8;ball(refDots,.034,M.orange,.84*Math.cos(a),0,.84*Math.sin(a))}
 function stage(i,p){surfaces.forEach((o,j)=>o.visible=j===(i===2?1:i===3?2:0));ref.visible=refDots.visible=i===3;fixture.position.z=cz+(i===0?.38*(1-smooth(p)):0);for(let {q,a} of pads){const rr=.69/.79,lower=cy0+(i===3?.135*(rr*rr-.38):0)-.036-(i===2?.038*.65*Math.sin(a*2+rr*4)*rr:0);q.position.y=lower-.06;}
 let x=i===2?cx-.55+1.10*smooth(p):cx,z=i===2?cz+.27*Math.sin(p*TAU):cz;upper.position.x=lower.position.x=x;upper.position.z=lower.position.z=z;upper.position.y=i===0||i===3?2.19:2.19-.15*smooth(p);lower.position.y=i===0||i===3?.97:.97+.04*smooth(p);
 bTop.visible=bBottom.visible=i===1||i===2;moveLine(bTop,V(x,1.76,z),V(x,cy0+.045,z));moveLine(bBottom,V(x,1.30,z),V(x,cy0-.04,z));
 }
 return{stage};
}

function inspectInterior(g,M){
 let x0=-.25,y0=1.24,z0=.03,stage=gr(g,x0,y0,z0),disk=gr(stage);bx(g,2.22,.10,1.65,M.brushed,-.12,.91,0);benchRails(g,M,.93,1.035,-.10);
 cy(stage,.69,.14,M.dark,0,-.12,0);cy(stage,.58,.055,M.steel,0,-.025,0);notchWafer(disk,.66,.045,M.wafer);
 const patterned=gr(disk,0,.048,0),dies=[];let size=.137,gap=.011;
 let bmat=[mt(0x99bdce,{metalness:.76,roughness:.23}),mt(0xafbcca,{metalness:.76,roughness:.20}),mt(0x8eb9b3,{metalness:.65,roughness:.28}),mt(0xc9ae96,{metalness:.66,roughness:.23})],good=mt(0x64aa8d,{metalness:.24}),bad=mt(C.red,{metalness:.19}),suspect=mt(C.gold,{emissive:0xaf5e32,emissiveIntensity:.30});
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){let x=i*size,z=j*size;if(Math.hypot(Math.abs(x)+size*.49,Math.abs(z)+size*.49)>.633)continue;let q=bx(patterned,size-gap,.013,size-gap,bmat[((i+5)*13+(j+5)*7)%4],x,0,z);let mark=bx(patterned,.033,.014,.033,suspect,x+.016,.017,z-.022);mark.visible=false;let optical=((i+4)*17+(j+4)*11)%19===0,electrical=((i+5)*13+(j+5)*17)%23===0;q.userData={base:q.material,optical,electrical};dies.push({q,mark});}
 // Separate load port/cassette and two-link transfer illustration.
 let cassette=gr(g,.91,1.16,-.41);bx(cassette,.46,.075,.63,M.dark,0,-.20,0);for(let x of[-.22,.22])bx(cassette,.08,.50,.64,M.steel,x,.04,0);for(let j=0;j<5;j++)notchWafer(cassette,.18,.022,M.wafer,0,-.12+j*.086,0,false);
 let arm=gr(g,.91,1.18,.45),link=gr(arm,0,.05,0);cy(arm,.10,.22,M.steel);bx(link,.55,.065,.12,M.brushed,-.26,.02,0);cy(link,.10,.075,M.accent,-.53,.02,0);let link2=gr(link,-.53,.04,0);bx(link2,.42,.057,.10,M.brushed,-.17,0,0);bx(link2,.09,.043,.27,M.dark,-.36,0,0);
 // Optical head in a crossed-rail bridge; electrical head is separate and visible only in test stage.
 bx(g,2.15,.13,.28,M.steel,-.12,2.32,-.11);bx(g,2.04,.04,.075,M.brushed,-.12,2.40,-.11);for(let x of[-1.20,.96])bx(g,.11,1.34,.24,M.steel,x,1.61,-.11);
 const optical=gr(g,-.24,2.10,-.11),electrical=gr(g,-.24,2.05,-.11),optLens=mt(0x4a9eab,{metalness:.48,roughness:.13});bx(optical,.43,.35,.38,M.dark);cy(optical,.15,.22,M.steel,0,-.245,0);cy(optical,.11,.07,optLens,0,-.36,0);
 bx(electrical,.38,.30,.34,M.dark);cy(electrical,.18,.17,M.copper,0,-.23,0);for(let i=0;i<4;i++){let a=i*TAU/4;rod(electrical,V(.10*Math.cos(a),-.295,.10*Math.sin(a)),V(.045*Math.cos(a),-.55,.045*Math.sin(a)),.012,M.orange)}
 let beam=line(g,M,C.teal);
 let last=-1;
 function setState(i,p){if(i!==last){for(let {q,mark} of dies){mark.visible=i===2&&q.userData.optical;q.material=i===3?(q.userData.electrical?bad:good):q.userData.base}last=i}
 let q=smooth(p);dies.forEach(({q:die,mark},k)=>{let seen=k/dies.length<=q;mark.visible=i===2&&die.userData.optical&&seen;die.material=i===3&&seen?(die.userData.electrical?bad:good):die.userData.base;});stage.position.x=x0+(i===0?.65*(1-q):0);stage.position.z=z0+(i===0?-.34*(1-q):0);
 link.rotation.y=i===0?.85*(1-q):.72;link2.rotation.y=i===0?-1.0*(1-q):-.65;
 optical.visible=i!==3;electrical.visible=i===3;optical.position.x=i===1?x0-.50+q: x0;optical.position.z=i===1?z0+.23*Math.sin(p*TAU):z0;electrical.position.x=x0+.13;electrical.position.z=z0+.12;electrical.position.y=2.05-.19*q;
 beam.visible=i===1;moveLine(beam,V(optical.position.x,1.70,optical.position.z),V(optical.position.x,y0+.08,optical.position.z))
 }
 return{stage:setState};
}

/** Equipment interfaces: root at floor level; front +Z.
 * setOpen(f) controls virtual cutaway doors immediately. setStage(i) chooses a discrete
 * educational physical state. finishStage() snaps to final geometry for reduced motion. tick(dt,t) eases the state
 * on the first ~1.3 seconds only; no continuous geometry replacement after settling.
 * Caller owns whole-scene disposal. Repeated identical setStage is idempotent.
 */
export function createApparatus(index,group){
 if(!Number.isInteger(index)||index<0||index>=INFO.length)throw new RangeError('Invalid wafer-lab apparatus index');
 const [name,en,accent,stages]=INFO[index],root=gr(group),M=materialSet(accent);
 root.name='wafer-apparatus-'+index;root.userData.apparatus=index;
 const specs=[
  {w:2.68,h:2.70,d:2.10,base:.78,door:'hinge'},
  {w:2.79,h:3.13,d:2.18,base:.77,door:'hinge'},
  {w:2.72,h:3.15,d:2.10,base:.77,door:'hinge'},
  {w:2.95,h:2.88,d:2.18,base:.73,door:'lift'},
  {w:2.79,h:2.70,d:2.11,base:.78,door:'lift'},
  {w:2.95,h:2.71,d:2.20,base:.77,door:'slide'}
 ][index];
 let {w,h,d,base,door}=specs;
 sideShell(root,M,w,h,d,base);lightBar(root,M,-.10,h-.33,-.10,w*.78);
 // Exterior control console at right, placed outside the cutaway opening.
 let fascia=gr(root,w/2-.18,(h+base)/2,d/2-.005);bx(fascia,.33,h-base-.30,.13,M.skin);
 let screen=controlPanel(root,w/2-.18,base+.59,d/2+.108,M,stages);
 nameplate(root,w-.26,.19,-.02,h-.171,d/2+.035,name,en,accent,M);
 // Compact beacon, feet, service ports and large industrial air inlet.
 let towerX=-w/2+.19;signalTower(root,M,towerX,h-.01,-d/2+.27);
 // Top of cabinet is 3.46 m including signal beacon for crystal growers.
 for(let zz of[-d/2+.25,d/2-.26]){bx(root,.035,.74,.055,M.steel,-w/2-.004,base+.55,zz);}
 // Purpose-built exterior identity, not interchangeable generic cabinetry.
 if(index===0){
  // XRD enclosure: shielded vestibule and rear electronics compartment. Beams remain illustrative only.
  let column=gr(root,-w/2+.24,1.72,-d/2+.23);bx(column,.32,1.49,.35,M.steel);
  for(let y of[-.55,0,.55])bx(column,.36,.055,.40,M.dark,0,y,0);
  nameplate(root,.78,.11,-w/2+.52,.69,d/2+.042,'مرجع بلوری','XRD · ORIENTATION',accent,M);
 }else if(index===1||index===2){
  // Distinct furnace drive shapes: cylindrical crown for CZ, twin opposed spindle housing for FZ.
  for(let y of[base+.17,h-.38])bx(root,w-.55,.055,.06,M.steel,-.105,y,d/2+.016);
  for(let i=0;i<3;i++){let p=cy(root,.08,.052,M.brushed,-w/2-.024,base+.36+i*.23,-.66);p.rotation.z=Math.PI/2}
  if(index===1){
    cy(root,.39,.12,M.dark,-.18,h+.055,-.12);cy(root,.29,.18,M.steel,-.18,h+.19,-.12);
    for(let i=0;i<8;i++){let a=i*TAU/8;bx(root,.05,.11,.06,M.brushed,-.18+.29*Math.cos(a),h+.19,-.12+.29*Math.sin(a))}
    bx(root,.72,.11,.09,M.dark,-.15,base-.025,d/2+.04);
  }else{
    bx(root,.61,.24,.47,M.steel,-.18,h+.112,-.08);bx(root,.38,.06,.34,M.dark,-.18,h+.265,-.08);
    for(let j=0;j<4;j++)bx(root,.055,.16,.05,M.dark,-.39+j*.14,h+.11,.19);
    bx(root,.68,.29,.035,M.dark,w*.20,.52,d/2+.04);for(let i=0;i<2;i++)cy(root,.08,.044,M.copper,w*.20-.17+i*.34,.52,d/2+.085).rotation.x=Math.PI/2;
  }
 }else if(index===3){
  // Broad convertible process station with modular mechanical heads and protected lower service bay.
  for(let j=0;j<5;j++)bx(root,.022,.43,.12,M.dark,w/2+.014,base+.33+j*.035,-.32+j*.14);
  bx(root,1.54,.08,.21,M.steel,-.28,base-.04,d/2+.008);
  for(let i=0;i<3;i++){let x=-.85+i*.56;bx(root,.45,.10,.12,M.dark,x,.62,d/2+.012);bx(root,.12,.02,.14,M.orange,x,.62,d/2+.032)}
  nameplate(root,1.04,.12,-.52,.39,d/2+.044,'واحدهای نمایشی مستقل','MODULAR PROCESS BAY',accent,M);
 }else if(index===4){
  // Optical bench-like isolation plinth and narrow head housings.
  bx(root,.12,.06,1.37,M.accent,-w/2-.045,1.53,-.02);
  bx(root,w-.22,.10,d-.19,M.dark,0,base-.073,0);
  for(let x of[-w*.32,w*.32]){cy(root,.11,.06,M.rubber,x,.29,d/2-.13);cy(root,.064,.06,M.brushed,x,.34,d/2-.13)}
  nameplate(root,1.02,.11,-.55,.58,d/2+.039,'مرجع اندازه‌گیری','OPTICAL / GEOMETRY',accent,M);
 }else{
  // Miniature closed sample carrier at separated load-port and transfer stage.
  let port=gr(root,-w/2+.31,.80,d/2+.025);bx(port,.59,.08,.34,M.steel);bx(port,.45,.04,.25,M.brushed,0,.06,.06);
  bx(port,.42,.34,.18,M.accent,0,.23,.015);bx(port,.34,.27,.035,M.light,0,.23,.122);
  bx(port,.22,.06,.07,M.steel,0,.42,.020);for(let j=0;j<3;j++)bx(port,.29,.023,.043,M.dark,0,.15+j*.085,.145);
  nameplate(root,.76,.11,-w/2+.53,.56,d/2+.039,'کاست و نمونه','LOAD PORT',accent,M);
 }
 const openingWidth=w-.60,openingHeight=h-base-.43,doorControl=doorSet(root,M,{width:openingWidth,height:openingHeight,x:-.11,y:base+openingHeight/2+.06,z:d/2+.04,mode:door,split:true});
 // Front leaf hinges/rails are offset left by a small amount to avoid the fixed right column.
 const inside=gr(root);let make=[xrdInterior,(g,m)=>growerInterior(g,m,false),(g,m)=>growerInterior(g,m,true),finishInterior,metrologyInterior,inspectInterior][index],inner=make(inside,M);
 // Batch static opaque shell objects only. Door leaf groups and mutable interior remain separate.
 const buckets=new Map();for(let o of root.children){if(!o.isMesh||o.material?.map||o.material?.transparent||Array.isArray(o.material)||o.geometry?.isInstancedBufferGeometry)continue;let m=o.material,k=m.uuid+':'+o.castShadow+':'+o.receiveShadow+':'+Object.keys(o.geometry.attributes).sort().join(',')+':'+!!o.geometry.index;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o)}for(let group of buckets.values()){if(group.length<3)continue;let gs=group.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)}),joined=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(!joined)continue;let mesh=new THREE.Mesh(joined,group[0].material);mesh.castShadow=group[0].castShadow;mesh.receiveShadow=group[0].receiveShadow;for(let o of group){root.remove(o);o.geometry.dispose()}root.add(mesh)}
 let open=0,active=0,elapsed=1.4;
 function applyStage(i,p){inner.stage(i,p)}
 const setOpen=f=>{open=clamp(Number(f)||0);doorControl(open);root.userData.open=open;};
 const setStage=i=>{i=Math.max(0,Math.min(stages.length-1,Math.trunc(Number(i)||0)));if(i!==active){active=i;elapsed=0;screen(i);applyStage(i,0)}else if(elapsed>=1.35){applyStage(i,1)}root.userData.stage=active;return stages[active];};
 function tick(dt,t){if(elapsed<1.35){elapsed=Math.min(1.35,elapsed+Math.min(.28,Math.max(0,+dt||0)));applyStage(active,elapsed/1.35);}}
 function finishStage(){elapsed=1.4;applyStage(active,1)}
 setOpen(0);screen(0);applyStage(0,1);root.userData.stage=0;
 return {root,index,name,en,stages,setOpen,setStage,tick,finishStage,setDetail(v){inside.visible=!!v},getOpen:()=>open,getStage:()=>active,source:'Original, non-scale pedagogical cutaway; references in source comments.'};
}
