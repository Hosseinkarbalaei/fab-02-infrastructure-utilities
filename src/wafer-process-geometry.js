/* Original manufacturing overview: SUMCO / Siltronic public process descriptions.
   Educational geometry only; all motions and dimensions deliberately non-scale. */
import * as THREE from 'three';
export const WAFER_PHASES=[
 {title:'آماده‌سازی شمش',en:'INGOT PREPARATION',copy:'قطر و شکل بیرونی شمش تک‌بلوری با ابزار مکانیکی تنظیم می‌شود. بخش مناسب شمش برای برش آماده و جهت بلور ثبت می‌شود.',take:'شمش هم‌قطر؛ هنوز ورقه ویفر نیست.'},
 {title:'برش موازی با سیم',en:'MULTI-WIRE SLICING',copy:'شبکه‌ای از سیم‌های موازی میان غلتک‌ها حرکت می‌کند. شمش به شبکه نزدیک می‌شود و صفحه‌های مجزا پدید می‌آیند؛ بخشی از ماده در مسیر برش برداشته می‌شود.',take:'ویفر خام؛ سطح برش‌خورده نیازمند آماده‌سازی.'},
 {title:'گردکردن لبه و شناسه',en:'EDGE & TRACEABILITY',copy:'چرخ فرم‌دهنده به لبه ویفر نزدیک می‌شود و شکل لبه را کنترل می‌کند. لبه تیز و آسیب‌پذیر کاهش می‌یابد؛ شناسه به رهگیری قطعه کمک می‌کند.',take:'لبه مهندسی‌شده؛ نه سطح آینه‌ای.'},
 {title:'تخت‌سازی مکانیکی',en:'LAPPING / GRINDING',copy:'ویفرها در حامل میان صفحات ساینده قرار می‌گیرند. حرکت نسبی به بهبود ضخامت، موازی‌بودن و تختی کمک می‌کند؛ آسیب سطحی ممکن است باقی بماند.',take:'کنترل شکل و ضخامت؛ سطح هنوز نهایی نیست.'},
 {title:'زدایش آسیب زیرسطحی',en:'DAMAGE REMOVAL',copy:'لایهٔ آسیب‌دیده حاصل از برش و ساییدن در یک فرایند زدایش سطحیِ انتخاب‌شده برداشته می‌شود. نمای مقطع بزرگ‌نمایی شده است و واکنش شیمیایی حل نشده.',take:'سطح کم‌آسیب‌تر؛ هنوز پرداخت نهایی لازم است.'},
 {title:'پرداخت شیمیایی–مکانیکی',en:'CHEMICAL–MECHANICAL POLISH',copy:'ویفر با حامل روی پد پرداخت قرار می‌گیرد؛ حرکت نسبی و اثر ماده پرداخت، ناهمواری سطح را کاهش می‌دهد. مدل صرفاً مفهوم مکانیکی و سطح پس از پرداخت را نشان می‌دهد.',take:'سطح براق؛ تمیزی و تختی نیازمند آزمون.'},
 {title:'شست‌وشو و خشک‌کردن نهایی',en:'FINAL CLEAN & DRY',copy:'باقی‌مانده پرداخت و ذرات سطحی از ویفر جدا می‌شوند و سپس سطح خشک می‌شود. هندسه این نمای مفهومی است، نه روش شیمیایی یا تنظیمات صنعتی.',take:'ویفر تمیز و خشک، آمادهٔ اندازه‌گیری.'},
 {title:'بازرسی و پذیرش ویفر',en:'INSPECTION & METROLOGY',copy:'پویش سطح و اندازه‌گیری هندسه، کمیت‌هایی مانند ضخامت، تختی و ذرات را مشخص می‌کند. پذیرش بر مبنای مشخصه کاربرد و تکرارپذیری آزمون است.',take:'سطح آمادهٔ ساخت فقط پس از پذیرش تعریف می‌شود.'}
];
const M=(color,p={})=>new THREE.MeshStandardMaterial({color,roughness:.42,metalness:.23,...p});
export function makeWaferProcess(g,k,{roundDamage=false,smoothSlicing=false}={}){
 const si=M(0x91aab7,{metalness:.55,roughness:.25}),mirror=M(0x9dc6cd,{metalness:.7,roughness:.13}),steel=M(0x557b8d,{metalness:.65}),dark=M(0x294f60,{metalness:.45}),gold=M(0xc5984a,{metalness:.6}),pad=M(0x5c9f93,{roughness:.80,metalness:.05}),scratch=M(0xc98164),water=M(0x4aaecb,{transparent:true,opacity:.6,depthWrite:false}),glass=M(0xc0dde3,{transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide});
 let animated=[],labels=[];const add=(geo,m,x=0,y=0,z=0,parent=g)=>{let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);o.castShadow=true;o.receiveShadow=true;return o};
 const box=(w,h,d,m,x,y,z,parent)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent);
 const cyl=(r,h,m,x,y,z,parent)=>add(new THREE.CylinderGeometry(r,r,h,64),m,x,y,z,parent);
 const tor=(r,t,m,x,y,z,parent)=>{let o=add(new THREE.TorusGeometry(r,t,12,72),m,x,y,z,parent);o.rotation.x=Math.PI/2;return o};
 const V=(x,y,z)=>new THREE.Vector3(x,y,z), rod=(a,b,r,m,parent)=>{let v=b.clone().sub(a),o=cyl(r,v.length(),m,0,0,0,parent);o.position.copy(a.clone().lerp(b,.5));o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o};
 const group=()=>{const a=new THREE.Group();g.add(a);return a};
 const label=(fa,en,p,side)=>labels.push({fa,en,p,side});
 const rotate=(o,axis,s)=>animated.push(t=>{o.rotation[axis]=t*s});
 const wafer=(r,th,m,x,y,z,parent)=>{let q=cyl(r,th,m,x,y,z,parent);return q};
 const base=box(5.2,.24,3.9,dark,0,.02,0);base.userData.skipFrame=true;
 if(k===0){
  const ing=group(),c=cyl(1.08,3.8,si,0,0,0,ing);ing.position.y=1.50;c.rotation.z=Math.PI/2;
  for(let j=0;j<3;j++){const ring=tor(1.08,.015,dark,(j-1)*1.19,0,0,ing);ring.rotation.set(0,Math.PI/2,0);}
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;rod(V(-1.89,1.085*Math.cos(a),1.085*Math.sin(a)),V(1.89,1.085*Math.cos(a),1.085*Math.sin(a)),.013,steel,ing);}
  for(let x of [-2.18,2.18]){box(.44,1.6,1.7,steel,x,.83,0);const chuck=cyl(.55,.24,dark,x,1.5,0);chuck.rotation.z=Math.PI/2;}
  const tool=group(),wheel=cyl(.64,.24,steel,-.6,2.93,0,tool);wheel.rotation.x=Math.PI/2;const rt=tor(.60,.10,gold,-.6,2.93,.12,tool);rt.rotation.x=0;box(.36,.55,.43,dark,-.6,3.51,0,tool);
  animated.push(t=>{ing.rotation.x=t*7.5;wheel.rotation.y=t*12;tool.position.y=-.33*Math.min(1,t*1.8);});
  label('شمش تک‌بلور','INGOT',V(.65,1.45,.8),'left');label('چرخ ابزار','GRINDING TOOL',V(-.6,2.8,0),'right');
 }else if(k===1){
  const ing=group();const body=cyl(1.04,3.66,si,0,0,0,ing);body.rotation.z=Math.PI/2;ing.position.y=3.02;
  const slice=group();for(let j=0;j<12;j++){let w=cyl(1.04,.15,si,(-5.5+j)*.28,0,0,slice);w.rotation.z=Math.PI/2;w.userData.orig=w.position.x;}
  slice.position.y=2.32;slice.visible=false;
  for(let z of [-1.53,1.53]){const roll=cyl(.34,4.4,steel,0,1.34,z);roll.rotation.z=Math.PI/2;for(let i=-7;i<=7;i++){let q=tor(.342,.012,gold,i*.27,1.34,z);q.rotation.set(0,Math.PI/2,0);}}
  for(let i=-7;i<=7;i++){let x=i*.27;rod(V(x,1.68,-1.53),V(x,1.68,1.53),.013,gold);rod(V(x,1.0,-1.53),V(x,1.0,1.53),.013,gold)}
  animated.push(t=>{ing.position.y=3.1-1.12*Math.min(1,t/.8);let transition=smoothSlicing?.55:.72;ing.visible=t<transition;slice.visible=t>=transition;slice.position.y=ing.position.y;let separation=Math.max(0,(t-transition)/(1-transition));slice.children.forEach(w=>{w.position.x=w.userData.orig*(1+.30*separation);if(smoothSlicing)w.scale.y=1.9-.9*separation;});});
  label('ورود شمش به شبکه','FEED',V(.8,2.6,0),'left');label('سیم و غلتک‌ها','WIRE WEB',V(.8,1.67,1.0),'right');
 }else if(k===2){
  const ch=group();cyl(1.38,.24,dark,0,.42,0,ch);wafer(1.88,.17,si,0,.65,0,ch);tor(1.86,.03,mirror,0,.72,0,ch);box(.34,.045,.10,gold,-.38,.75,1.77,ch);
  const tool=group();let whe=cyl(.40,.48,steel,2.44,.75,0,tool);whe.rotation.z=Math.PI/2;box(.40,.70,.54,dark,2.65,1.27,0,tool);
  animated.push(t=>{ch.rotation.y=t*6.28;tool.position.x=-.28*Math.min(1,t*2);});
  label('لبه ویفر','EDGE',V(1.80,.72,.32),'left');label('چرخ فرم‌دهنده','EDGE WHEEL',V(2.25,.76,0),'right');
 }else if(k===3){
  const bottom=group(),top=group(),carrier=group();cyl(2.05,.32,steel,0,.46,0,bottom);cyl(1.95,.12,pad,0,.71,0,bottom);
  for(let j=0;j<4;j++){const a=j*Math.PI/2,x=1.19*Math.cos(a),z=1.19*Math.sin(a);tor(.61,.08,gold,x,.93,z,carrier);wafer(.57,.16,si,x,.93,z,carrier)}
  cyl(2.05,.30,steel,0,1.90,0,top);cyl(1.95,.11,pad,0,1.70,0,top);cyl(.38,.60,dark,0,2.34,0,top);
  animated.push(t=>{top.position.y=-.54*Math.min(1,t*2);top.rotation.y=t*2.5;bottom.rotation.y=-t*3;carrier.rotation.y=t*3.5});
  label('صفحات ساینده','LAPPING PLATES',V(-1.32,1.55,.55),'left');label('حامل و ویفر','CARRIER + WAFER',V(1.0,.93,.52),'right');
 }else if(k===4){
  const slab=roundDamage?wafer(1.72,.55,si,0,.65,0):box(3.9,.55,2.65,si,0,.65,0),damage=roundDamage?wafer(1.72,.15,scratch,0,1.0,0):box(3.9,.15,2.65,scratch,0,1.0,0),scr=group();
  for(let j=0;j<20;j++){let x=-1.75+(j%5)*.85,z=-1.0+Math.floor(j/5)*.65;if(roundDamage&&x*x+z*z>1.55*1.55)continue;rod(V(x,1.05,z),V(x+.12,.87,z+.15),.035,scratch,scr)}
  const bath=box(4.4,.65,3.15,glass,0,1.12,0),particles=[];for(let j=0;j<24;j++)particles.push(add(new THREE.SphereGeometry(.035,8,8),water,-1.8+(j%8)*.5,1.25,-1.1+Math.floor(j/8)*1.0))
  animated.push(t=>{damage.scale.y=Math.max(.001,1-t);damage.position.y=1.0-.075*t;scr.visible=t<.98;scr.scale.y=Math.max(.01,1-t);particles.forEach((o,j)=>o.position.y=1.05+.90*((t*1.5+j*.13)%1));bath.material.opacity=.21;});
  label('لایه آسیب‌دیده','DAMAGED LAYER',V(.1,.99,.85),'left');label('سطح سیلیکون','SILICON',V(-1.35,.67,1.0),'right');
 }else if(k===5){
  const platen=group(),carrier=group();cyl(2.08,.29,steel,0,.42,0,platen);cyl(1.98,.13,pad,0,.67,0,platen);const w=wafer(1.38,.15,si,.34,.86,0,carrier);cyl(1.45,.36,dark,.34,1.36,0,carrier);cyl(.34,.70,steel,.34,1.87,0,carrier);
  animated.push(t=>{platen.rotation.y=t*6.3;carrier.position.y=-.18*Math.min(1,t/.4);carrier.rotation.y=-t*4;w.material.roughness=.25-.12*t;});
  for(let j=0;j<8;j++){let a=j*Math.PI/4;tor(.07,.016,gold,1.65*Math.cos(a),.76,1.65*Math.sin(a))}
  label('پد پرداخت','POLISH PAD',V(-1.65,.72,.50),'left');label('حامل ویفر','CARRIER',V(.34,1.20,0),'right');
 }else if(k===6){
  const stage=group();cyl(1.40,.26,dark,0,.45,0,stage);wafer(1.82,.15,mirror,0,.67,0,stage);
  const droplets=[];for(let i=0;i<40;i++){let a=i*2.399,rr=.15+1.55*Math.sqrt(i/40);let o=add(new THREE.SphereGeometry(.04,9,9),i%3===0?scratch:water,rr*Math.cos(a),.78,rr*Math.sin(a),stage);droplets.push(o);}
  let nozzle=cyl(.12,.65,steel,0,2.21,0);const spray=[];for(let j=0;j<12;j++){let a=j*Math.PI/6;spray.push(rod(V(0,1.91,0),V(1.25*Math.cos(a),.8,1.25*Math.sin(a)),.012,water));}
  animated.push(t=>{stage.rotation.y=t*9;droplets.forEach((d,j)=>d.visible=j/40>t);spray.forEach(d=>d.visible=t<.7);});
  label('سطح پرداخت‌شده','POLISHED WAFER',V(-1.1,.7,.6),'left');label('شست‌وشو / خشک‌کردن','CLEAN / DRY',V(0,1.95,0),'right');
 }else{
  const platen=cyl(1.5,.24,steel,0,.42,0);wafer(1.86,.15,mirror,0,.64,0);let scanner=group();box(4.6,.17,.35,steel,0,2.65,0);for(let x of [-2.22,2.22])box(.22,2.50,.37,dark,x,1.33,0);box(.50,.40,.46,dark,0,2.36,0,scanner);rod(V(0,2.15,0),V(0,.75,0),.025,M(0xd77943,{emissive:0xe45b22,emissiveIntensity:.9}),scanner);
  animated.push(t=>{scanner.position.x=-1.70+3.4*t;});
  label('حسگر پویش','SCAN HEAD',V(.3,2.36,0),'right');label('ویفر آماده بازرسی','WAFER',V(-1.20,.68,.65),'left');
 }
 const setProgress=t=>{t=Math.max(0,Math.min(1,t));animated.forEach(fn=>fn(t));};
 setProgress(.4);return{setProgress,labels};
}
