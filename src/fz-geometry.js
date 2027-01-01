/* Original qualitative, non-scale float-zone geometry.
   PVA TePla, Siltronic and Fraunhofer FZ induction study (links in sources.js).
   One fixed slotted RF inductor, upper feed and lower seed/product spindles.
   No process temperatures, rates, power settings or industrial recipe. */
import * as THREE from 'three';
export const FZ_PHASES=[
 {title:'قرارگیری میله و بذر',en:'FEED & SEED',copy:'میلهٔ پلی‌سیلیکون در بالا و بذر جهت‌دار در پایین، روی دو محور هم‌راستا نگه داشته می‌شوند. محفظه، محیط رشد را از بیرون جدا می‌کند.',take:'مادهٔ ورودی هنوز پلی‌بلور است.'},
 {title:'ذوب موضعی نوک میله',en:'LOCAL MELTING',copy:'میدان RF القاگر مسی، نوک میله را به‌طور موضعی گرم می‌کند. یک قطره مذاب کوچک شکل می‌گیرد؛ بوته‌ای با آن تماس ندارد.',take:'القای گرما فقط به‌صورت مفهومی نشان داده شده است.'},
 {title:'تماس بذر با مذاب',en:'SEED CONTACT',copy:'بذر از پایین به قطره نزدیک می‌شود و تماس برقرار می‌کند. کشش سطحی و میدان الکترومغناطیسی به پایداری پل مذاب کمک می‌کنند.',take:'جهت بلوری توسط بذر تثبیت می‌شود.'},
 {title:'تشکیل گردن بلوری',en:'NECKING',copy:'با رشد و حرکت نسبی محور پایین، بخش نازک تک‌بلوری از فصل مشترک انجماد خارج می‌شود. گردن می‌تواند به محدودکردن امتداد نابجایی کمک کند.',take:'ابتدا ساختار بلوری، سپس قطر.'},
 {title:'شانه و افزایش قطر',en:'SHOULDER',copy:'با تغییر کنترل‌شده هندسه در گذار گردن به شانه، قطر بلور افزایش می‌یابد. میلهٔ ورودی ذوب و ماده در پایین منجمد می‌شود.',take:'شانه و پل مایع از نظر نقش متفاوت‌اند.'},
 {title:'رشد بدنه تک‌بلور',en:'STEADY BODY',copy:'میله از بالا تغذیه می‌شود و بلور از پایین رشد می‌کند؛ القاگر نسبت به محفظه ثابت است. در دستگاه واقعی حرکت و چرخش محورها هماهنگ کنترل می‌شود.',take:'کاهش اکسیژن ناشی از بوته، نه خلوص مطلق.'},
 {title:'انتهای مخروطی و جداسازی',en:'END CONE & SEPARATION',copy:'قطر انتهای محصول به‌تدریج کاهش می‌یابد و پل مایع از محصول جدا می‌شود. سرمایش و جداسازی کنترل‌شده برای حفظ کیفیت مهم است.',take:'قطر، پایداری ناحیه مایع و عیوب محدودیت دارند.'},
 {title:'شمش تک‌بلور و ارزیابی',en:'COOL & INSPECT',copy:'شمش سردشده از نگه‌دارنده خارج و از نظر جهت، خلوص، مقاومت ویژه و عیوب بررسی می‌شود؛ معیار پذیرش به کاربرد وابسته است.',take:'FZ یک مسیر ساخت است، نه تضمین کیفیت.'}
];
const M=(c,p={})=>new THREE.MeshStandardMaterial({color:c,roughness:.35,metalness:.18,...p});
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=(x)=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
export function createFZGeometry(root){
 const metal=M(0x7e9daa,{metalness:.75,roughness:.24}),dark=M(0x334c59,{metalness:.55}),copper=M(0xb36b32,{metalness:.8,roughness:.22}),poly=M(0x83949c,{metalness:.22,roughness:.69}),crystal=M(0x819dad,{metalness:.5,roughness:.25}),seed=M(0xd1dfdf,{metalness:.38}),melt=M(0xffa941,{emissive:0xef5920,emissiveIntensity:.65,roughness:.22}),glass=M(0xb9d8dd,{transparent:true,opacity:.22,side:THREE.DoubleSide,roughness:.1,depthWrite:false});
 const add=(geo,m,x=0,y=0,z=0)=>{let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;root.add(o);return o};
 const cyl=(r1,r2,h,m,x=0,y=0,z=0)=>add(new THREE.CylinderGeometry(r1,r2,h,64),m,x,y,z);
 const tor=(r,t,m,y,arc=2*Math.PI,rot=0)=>{let o=add(new THREE.TorusGeometry(r,t,12,72,arc),m,0,y,0);o.rotation.x=Math.PI/2;o.rotation.z=rot;return o};
 const lathe=(points,m)=>add(new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),64),m);
 const plate=(r,h,y,m)=>cyl(r,r,h,m,0,y,0);
 const box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 // Rear cylindrical chamber cutaway, fixed flanges and column assembly.
 const chamber=add(new THREE.CylinderGeometry(2.0,2.0,5.18,80,1,true,1.46,3.55),glass,0,2.73,0);
 chamber.userData.skipFrame=true;
 for(let y of [.19,5.31]){plate(2.15,.20,y,dark); tor(1.93,.055,metal,y+.12);}
 for(let x of [-1.89,1.89]){box(.17,4.98,.24,metal,x,2.75,-.65);}
 for(let i=0;i<12;i++){const a=i*Math.PI/6;for(let y of [.34,5.45])cyl(.075,.075,.09,metal,1.77*Math.sin(a),y,1.77*Math.cos(a));}
 // Port and drive spindles; RF single-winding copper plate, a needle-eye aperture, radial slot.
 // The front quarter is a transparent illustrative cutaway, not the actual slit.
 const frontCopper=M(0xb36b32,{metalness:.45,roughness:.32,side:THREE.DoubleSide,transparent:true,opacity:.18,depthWrite:false});
 const start=.80,arc=Math.PI*2-1.60,ringStart=-Math.PI/2+start;
 add(new THREE.CylinderGeometry(1.42,1.42,.20,80,1,true,start,arc),copper,0,2.76,0);
 add(new THREE.CylinderGeometry(1.42,1.42,.20,32,1,true,-start,start*2),frontCopper,0,2.76,0);
 copper.side=THREE.DoubleSide;
 for(let y of [2.88,2.64]){
  const disk=add(new THREE.RingGeometry(.42,1.42,80,1,ringStart,arc),copper,0,y,0);disk.rotation.x=-Math.PI/2;
  const view=add(new THREE.RingGeometry(.42,1.42,32,1,-Math.PI/2-start,start*2),frontCopper,0,y,0);view.rotation.x=-Math.PI/2;
 }
 add(new THREE.CylinderGeometry(.42,.42,.22,80,1,true,start,arc),copper,0,2.76,0);
 add(new THREE.CylinderGeometry(.42,.42,.22,32,1,true,-start,start*2),frontCopper,0,2.76,0);
 // Terminal plates indicate the split inductor connection at the rear.
 box(.27,.18,1.45,copper,.25,2.76,-1.65);box(.27,.18,1.45,copper,-.25,2.76,-1.65);
 let feed=lathe([[0,2.92],[.18,2.92],[.80,3.52],[.8,4.82],[0,4.82]],poly);
 let product=lathe([[0,.8],[.13,.8],[.13,2.48],[0,2.48]],crystal);
 let molten=lathe([[0,2.48],[.18,2.48],[.23,2.72],[.16,2.93],[0,2.93]],melt);
 let seedRod=cyl(.13,.13,.5,seed,0,1.5,0),upper=cyl(.15,.15,1,metal,0,4.8,0),lower=cyl(.14,.14,1,metal,0,.55,0);
 let upChuck=cyl(.35,.29,.28,dark,0,4.8,0),lowChuck=cyl(.28,.35,.28,dark,0,.8,0);
 const points={feed:V(.65,4.25,0),coil:V(1.1,2.88,-.35),melt:V(.22,2.77,0),product:V(.58,1.8,0),seed:V(.16,1.15,0),chamber:V(-1.9,3.6,-.2)};
 // Phase states [feed tip, feed top, product interface radius, seed top, product lower extent, bridge scale].
 const states=[
 [3.22,4.92,0,2.10,2.10,0],
 [2.96,4.88,0,2.10,2.10,.55],
 [2.94,4.76,.12,2.58,2.58,1],
 [2.94,4.64,.14,2.56,2.05,1],
 [2.94,4.24,.64,2.51,1.64,1],
 [2.94,3.69,.80,2.50,.78,1],
 [3.20,3.48,.13,2.15,.58,.35],
 [3.52,3.66,0,2.03,.46,0]
 ];
 function remake(o,pts){o.geometry.dispose();o.geometry=new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),56)}
 function setProgress(value){
  const q=Math.max(0,Math.min(7,value)),i=Math.floor(q),j=Math.min(7,i+1),f=clamp(q-i),z=states[i].map((v,n)=>lerp(v,states[j][n],f));
  const [tip,top,r,front,bottom,liquid]=z;
  let feedRadius=Math.min(.8,Math.max(.11,(top-tip)*.79));
  remake(feed,[[0,tip],[.12,tip],[feedRadius,Math.min(top-.04,tip+.45)],[feedRadius,top],[0,top]]);
  upper.position.y=(top+5.35)/2;upper.scale.y=Math.max(.001,5.35-top);upChuck.position.y=top+.03;
  seedRod.position.y=bottom-.11;seedRod.scale.y=.48;lowChuck.position.y=bottom-.30;
  lower.position.y=(.30+Math.max(.32,bottom-.4))/2;lower.scale.y=Math.max(.02,bottom-.7);
  if(q<2.0){product.visible=false;}else{
   product.visible=true;let height=Math.max(.06,front-bottom),body=Math.max(.13,r),shoulder=Math.min(height*.38,.40);
   // At final withdrawal, retain full grown body with visibly tapered end.
   if(q>5){body=lerp(.80,.77,clamp(q-5));}
   const tipR=q>5?Math.max(.02,r):Math.max(.12,r);
   remake(product,[[0,bottom],[.13,bottom],[.13,bottom+Math.min(.17,height*.20)],[body,bottom+Math.min(height*.43,.17+shoulder*.67)],[body,Math.max(bottom+height*.70,front-Math.min(.28,height*.22))],[tipR,front],[0,front]]);
  }
  molten.visible=liquid>.035;
  if(molten.visible){let btm=q<2?tip-.24*liquid:front,rt=q<2?.14:Math.max(.10,r*.94);remake(molten,[[0,btm],[rt,btm],[.23*liquid,2.74],[.16,tip],[0,tip]]);}
  points.feed.set(feedRadius*.75,(tip+top)/2,0);points.melt.set(.2,2.77,0);points.product.set(.62,Math.max(.75,(front+bottom)/2),0);points.seed.set(.14,bottom-.10,0);
  return points;
 }
 setProgress(0);
 return {setProgress,points,root};
}
