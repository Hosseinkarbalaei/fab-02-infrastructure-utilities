/* Original conceptual 3D Czochralski motion graphics. Geometry and times intentionally
   non-scale. No process recipe or measured industrial parameters.
   Technical reference: SUMCO, https://www.sumcosi.com/english/products/process/
   Siltronic, https://www.siltronic.com/en/products
   M. A. von Ammon et al. / defect engineering, https://www.sciencedirect.com/science/article/pii/S0927796X00000152
   Aalto University CZ teaching notes, https://wiki.aalto.fi/spaces/SSC/pages/185202518/Czochralski%2Bmethod
*/
import * as THREE from 'three';
const host=document.querySelector('#stage3d'), W=770,H=414;
const scene=new THREE.Scene();scene.background=new THREE.Color('#edf4f6');
const camera=new THREE.OrthographicCamera(-5.58,5.58,3.0,-3.0,.1,100);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xedf8ff,0x758aa1,3.1));
const key=new THREE.DirectionalLight(0xffe7c5,3.0);key.position.set(4,8,6);scene.add(key);
const fill=new THREE.DirectionalLight(0x8ecfff,2.3);fill.position.set(-5,4,-4);scene.add(fill);
const hot=new THREE.PointLight(0xff8d26,6,8,1.7);hot.position.set(.0,.45,0);scene.add(hot);
function mat(color,roughness=.55,metalness=.0,emit=null,ei=0){return new THREE.MeshStandardMaterial({color,roughness,metalness,side:THREE.DoubleSide,...(emit?{emissive:emit,emissiveIntensity:ei}:{})})}
const msteel=mat(0x7d9aac,.48,.48),mgraph=mat(0x29343d,.76,.20),mquartz=mat(0xe0dbcc,.48,.08),mheat=mat(0x7d3b23,.66,.25,0xff5209,.32),mmelt=mat(0xf69b26,.52,.16,0xe75406,.42),mcrystal=mat(0x8196ba,.24,.36),mseed=mat(0xa9bfd5,.32,.35),mrod=mat(0x516b7d,.42,.45),mbase=mat(0xacc1cf,.72,.16);
function add(geo,material,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);parent.add(o);return o}
const cutStart=1.62,cutLen=4.06;
const cutLathe=(pts,material,parent)=>add(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),64,cutStart,cutLen),material,0,0,0,parent);
const group=new THREE.Group();scene.add(group);
const base=add(new THREE.CylinderGeometry(2.66,2.79,.20,64),mbase,0,-1.62,0,group);
const base2=add(new THREE.CylinderGeometry(1.78,2.02,.28,64),msteel,0,-1.37,0,group);
// chamber lower support and rear enclosure: cutaway, not a photograph nor proprietary equipment.
cutLathe([[2.24,-1.23],[2.24,2.3],[2.29,2.3],[2.29,-1.23],[2.24,-1.23]],msteel,group);
cutLathe([[2.07,-1.13],[2.07,.94],[2.15,.94],[2.15,-1.13],[2.07,-1.13]],mheat,group);
for (let a=0;a<14;a++){
 const phi=cutStart+cutLen*(a+.5)/14;const mesh=add(new THREE.BoxGeometry(.11,1.82,.11),mheat,2.05*Math.sin(phi),-.03,2.05*Math.cos(phi),group);
}
const susProfile=[[1.42,-1.21],[1.73,-.84],[1.83,.76],[1.91,.76],[1.84,-.91],[1.50,-1.29],[1.42,-1.21]];
cutLathe(susProfile,mgraph,group);
cutLathe([[1.40,-1.05],[1.57,-.79],[1.68,.73],[1.79,.73],[1.68,-.85],[1.43,-1.16],[1.40,-1.05]],mquartz,group);
const meltVol=add(new THREE.CylinderGeometry(1.60,1.39,1.10,72,1,false,cutStart,cutLen),mmelt,0,-.45,0,group);
const meltTop=add(new THREE.CylinderGeometry(1.60,1.60,.035,80),mmelt,0,.108,0,group);
const rippleMat=new THREE.MeshBasicMaterial({color:0xffeb93,transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide});
const rings=[];
for(let i=0;i<4;i++){let t=add(new THREE.TorusGeometry(.35+i*.36,.008,6,72),rippleMat,0,.13,0,group);t.rotation.x=Math.PI/2;rings.push(t);}
// poly feedstock: faceted grey fragments visible briefly before completed melt
const feed=new THREE.Group();group.add(feed);const polyM=mat(0x8494aa,.78,.10);
for(let i=0;i<42;i++){let a=i*2.399963, r=.24+1.19*Math.sqrt((i+.5)/42);let o=add(new THREE.IcosahedronGeometry(.13+(i%6)*.022,0),polyM,Math.sin(a)*r,.17+(i%4)*.10,Math.cos(a)*r,feed);o.rotation.set(i*.73,i*.3,i*.21)}
// pull axis and crystal, actual profile grows from melt surface (bottom) upwards.
const crystal=new THREE.Mesh(new THREE.BufferGeometry(),mcrystal);group.add(crystal);
const rod=add(new THREE.CylinderGeometry(.058,.058,4.6,16),mrod,0,3.2,0,group);
const seed=add(new THREE.CylinderGeometry(.105,.105,.28,24),mseed,0,.30,0,group);
const chuck=add(new THREE.CylinderGeometry(.20,.13,.28,24),mrod,0,.65,0,group);
const topRing=add(new THREE.TorusGeometry(1.9,.08,8,64,Math.PI*1.42),msteel,0,3.2,0,group);topRing.rotation.x=Math.PI/2;topRing.rotation.z=.7;
const topSupports=[];for(const phi of [2.1,3.1,4.7]){topSupports.push(add(new THREE.CylinderGeometry(.05,.05,2.8,12),msteel,1.9*Math.sin(phi),1.78,1.9*Math.cos(phi),group));}
// Thin bright interface ring: visual symbol, not metrological meniscus reconstruction.
const interfaceRing=add(new THREE.TorusGeometry(1,.025,8,64),new THREE.MeshBasicMaterial({color:0xfff5a6,transparent:true,opacity:.95}),0,.13,0,group);interfaceRing.rotation.x=Math.PI/2;
const trace=add(new THREE.TorusGeometry(1,.015,6,48,Math.PI*1.7),new THREE.MeshBasicMaterial({color:0x166d9b,transparent:true,opacity:.8}),0,1.0,0,group);trace.rotation.x=Math.PI/2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,p)=>a+(b-a)*p;
const phases=[
 {start:0,end:4.5,title:'ذوب مادهٔ اولیه',en:'FEED & MELT',copy:['پلی‌سیلیکون خالص در بوتهٔ کوارتزی ذوب می‌شود.','گرم‌کنِ بیرونی و محیط کنترل‌شده، شرایط رشد را فراهم می‌کنند.'],take:'مذاب هنوز تک‌بلور نیست.',hue:'#a65c20'},
 {start:4.5,end:9,title:'تماس بذر و آغاز رشد',en:'SEED CONTACT',copy:['بذر دارای جهت بلوری مشخص با سطح مذاب تماس می‌گیرد.','در فصل مشترک جامد–مذاب، اتم‌ها با آرایش شبکهٔ بذر به بلور می‌پیوندند.'],take:'بذر جهت رشد را تعیین می‌کند.',hue:'#b16423'},
 {start:9,end:13.5,title:'گردن باریک',en:'DASH NECKING',copy:['بخش نازک نخست می‌تواند به کاهش امتداد نابجایی‌ها به بدنه کمک کند.','شمش همراه با کنترل رشد، به بالا کشیده می‌شود.'],take:'کیفیت شبکه پیش از قطر اهمیت دارد.',hue:'#167f81'},
 {start:13.5,end:18,title:'گسترش شانه',en:'SHOULDER',copy:['قطر بلور در گذار گردن به بدنه به‌تدریج افزایش می‌یابد.','کنترل حرارت و مرز رشد، هندسه و کیفیت را تعیین می‌کند.'],take:'قطر یک متغیر کنترل‌شده است.',hue:'#256598'},
 {start:18,end:24,title:'رشد بدنهٔ استوانه‌ای',en:'CYLINDRICAL BODY',copy:['جبههٔ انجماد نزدیک سطح مذاب باقی می‌ماند؛ بلور از بالا کشیده می‌شود.','چرخش، انتقال حرارت و شرایط مذاب به کنترل قطر و یکنواختی مربوط‌اند.'],take:'بدنه برای تولید ویفر هدف اصلی است.',hue:'#366d9b'},
 {start:24,end:29,title:'انتهای مخروطی و جداسازی',en:'END CONE & LIFT',copy:['انتهای شمش به‌تدریج باریک می‌شود تا جداسازی با گذار ملایم‌تر انجام شود.','این شکل می‌تواند اثر تنش حرارتی هنگام خروج را کاهش دهد؛ تضمین بی‌عیبی نیست.'],take:'پس از سردشدن، شمش برای ویفرسازی آماده می‌شود.',hue:'#725b97'},
 {start:29,end:36,title:'جدایش در طول رشد',en:'IDEAL SCHEIL MODEL',copy:['ضریب توزیع k نسبت غلظت جامد به مایع در فصل مشترک است.','برای k<1، در مدل ایده‌آل غلظت نسبی جامد در مراحل پایانی بیشتر می‌شود.'],take:'فرض اختلاط کامل مایع، نفوذ جامد ناچیز و k ثابت؛ f<1.',hue:'#725b97'}
];
const radiusAt=d=>d<.15?.108:d<.76?.073:d<1.65?lerp(.073,.70,ease((d-.76)/.89)):d<3.8?.70:lerp(.70,.035,ease((d-3.8)/.77));
let oldSignature='';
function drawCrystal(L,baseY){
 crystal.visible=L>.006;trace.visible=L>.4;interfaceRing.visible=L>.004&&baseY<.17;
 if(L>.006){let sig=L.toFixed(4)+':'+baseY.toFixed(4);if(sig!==oldSignature){oldSignature=sig;const pts=[new THREE.Vector2(0,baseY),new THREE.Vector2(radiusAt(L),baseY)];const n=Math.max(4,Math.ceil(L*36));for(let j=1;j<=n;j++){let d=L*(1-j/n);pts.push(new THREE.Vector2(radiusAt(d),baseY+L-d))}pts.push(new THREE.Vector2(0,baseY+L+.003));crystal.geometry.dispose();crystal.geometry=new THREE.LatheGeometry(pts,56);}}
 seed.position.y=baseY+L+.12;chuck.position.y=baseY+L+.41;rod.position.y=baseY+L+1.75;
 interfaceRing.scale.setScalar(Math.max(.09,radiusAt(L)));interfaceRing.position.y=.13;
 trace.scale.setScalar(Math.max(.3,Math.min(.88,radiusAt(Math.max(0,L-.25))+.18)));trace.position.y=Math.min(baseY+L*.6,3.0);
}
function grow(t){if(t<4.5)return {L:0,base:.45-(t/4.5)*.12};if(t<7.3)return {L:0,base:lerp(.33,.13,ease((t-4.5)/2.8))};if(t<9)return {L:.14*ease((t-7.3)/1.7),base:.13};if(t<13.5)return {L:lerp(.14,.76,ease((t-9)/4.5)),base:.13};if(t<18)return {L:lerp(.76,1.65,ease((t-13.5)/4.5)),base:.13};if(t<24)return {L:lerp(1.65,3.8,(t-18)/6),base:.13};if(t<29)return {L:lerp(3.8,4.57,ease((t-24)/3.8)),base:.13+.32*ease((t-27.8)/1.2)};return {L:4.57,base:.45}}
const dom={title:document.querySelector('#title'),copy:document.querySelector('#copy'),phase:document.querySelector('#phase'),en:document.querySelector('#en'),take:document.querySelector('#take'),label:document.querySelector('#sub'),ticks:document.querySelector('#ticks'),clock:document.querySelector('#clock'),graph:document.querySelector('#graph')};
let lastPhase=-1;
function mainPhase(t){return Math.min(phases.length-1,phases.findIndex(p=>t>=p.start&&t<p.end)<0?phases.length-1:phases.findIndex(p=>t>=p.start&&t<p.end))}
function svgGraph(t){
 const u=clamp((t-29)/6.4),F=.9*u,X=94,Y=304,WW=575,HH=232,ymax=1.7;
 const px=f=>X+WW*f/.9,py=y=>Y-HH*y/ymax;
 const c=(f,k)=>k*Math.pow(1-f,k-1);
 let s='<svg viewBox="0 0 770 414" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="مدل جدایش شیل">';
 s+='<rect x="28" y="22" width="714" height="370" rx="20" fill="#fff" stroke="#d8d6eb"/><text x="385" y="45" text-anchor="middle" font-size="23" font-weight="700" fill="#33435d">تغییر غلظت نسبی دوپانت</text>';
 for(const a of [0,.4,.8,1.2,1.6]){let y=py(a);s+='<path d="M'+X+' '+y+'H'+(X+WW)+'" stroke="#dbe3ea"/><text x="'+(X-10)+'" y="'+(y+5)+'" text-anchor="end" font-size="15" fill="#526d79" direction="ltr">'+a.toFixed(1)+'</text>'}
 for(const f of [0,.15,.3,.45,.6,.75,.9]){let x=px(f);s+='<text x="'+x+'" y="'+(Y+26)+'" text-anchor="middle" font-size="16" fill="#526d79" direction="ltr">'+f.toFixed(2)+'</text>'}
 s+='<path d="M'+X+' '+(Y-HH)+'V'+Y+'H'+(X+WW)+'" stroke="#344c62" stroke-width="2" fill="none"/><text x="'+X+'" y="68" font-size="18" text-anchor="start" direction="ltr" fill="#455c6e">Cₛ / C₀</text><text x="668" y="352" text-anchor="end" direction="ltr" font-size="17" fill="#455c6e">f (solidified fraction)</text>';
 for(const [k,col] of [[.3,'#7961a9'],[1,'#16898f']]){let all=[],a=[];for(let i=0;i<=90;i++){let f=i/100;if(f<=F+.002)a.push(px(f)+' '+py(c(f,k)));all.push(px(f)+' '+py(c(f,k)))}
  s+='<path d="M'+all.join('L')+'" stroke="'+col+'" stroke-opacity=".21" stroke-width="4" fill="none"/>';if(a.length)s+='<path d="M'+a.join('L')+'" stroke="'+col+'" stroke-width="5" stroke-linecap="round" fill="none"/>';
  s+='<circle cx="'+px(F)+'" cy="'+py(c(F,k))+'" r="7" fill="'+col+'" stroke="#fff" stroke-width="2"/>';}
 s+='<rect x="101" y="364" width="255" height="28" rx="9" fill="#eee9fa"/><text x="229" y="384" text-anchor="middle" direction="ltr" font-size="17" font-weight="700" fill="#72529b">k = 0.3  ·  '+c(F,.3).toFixed(2)+'</text><rect x="407" y="364" width="255" height="28" rx="9" fill="#dff3ee"/><text x="535" y="384" text-anchor="middle" direction="ltr" font-size="17" font-weight="700" fill="#157a7a">k = 1  ·  1.00</text></svg>';
 dom.graph.innerHTML=s;
}
function annotation(point,label,side,col){
 // Project into canvas pixels; text stays in fixed safe lanes and leader line points to 3D object.
 const v=point.clone().project(camera),x=(v.x+1)*W/2,y=(1-v.y)*H/2;
 const tx=side==='left'?26:W-26,ty=Math.max(28,Math.min(H-28,y));
 const end=side==='left'?tx+130:tx-130;
 return '<line x1="'+end+'" y1="'+ty+'" x2="'+x+'" y2="'+y+'" stroke="'+col+'" stroke-width="1.8" stroke-dasharray="5 4"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="'+col+'" stroke="#fff" stroke-width="1.5"/><rect x="'+(side==='left'?tx:tx-140)+'" y="'+(ty-14)+'" width="140" height="28" rx="8" fill="#fdfefe" opacity=".95"/><text x="'+(side==='left'?tx+70:tx-70)+'" y="'+(ty+5)+'" text-anchor="middle" font-size="16" font-weight="650" fill="'+col+'">'+label+'</text>';
}
window.renderAt=t=>{
 t=clamp(t,0,35.9999);const idx=mainPhase(t),p=phases[idx],u=clamp((t-p.start)/(p.end-p.start));
 if(idx!==lastPhase){lastPhase=idx;document.documentElement.style.setProperty('--accent',p.hue);dom.title.textContent=p.title;dom.en.textContent=p.en;dom.phase.textContent='مرحلهٔ '+String(idx+1).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);dom.copy.innerHTML=p.copy.map(x=>'<p>'+x+'</p>').join('');dom.take.textContent=p.take;document.querySelector('#formula').hidden=idx!==6;dom.label.textContent=idx===6?'مدل فرضی، نه دادهٔ واقعی یا ضریب ماده':'مدل سه‌بعدی مفهومی؛ زمان‌ها و ابعاد واقعی نیستند.';}
 dom.clock.textContent='00:'+String(Math.floor(t)).padStart(2,'0')+' / 00:36';
 dom.ticks.innerHTML=phases.map((x,i)=>'<div class="tick"><i style="width:'+(i<idx?100:i===idx?u*100:0)+'%;background:'+x.hue+'"></i><small>'+['ذوب','بذر','گردن','شانه','بدنه','انتهای شمش','جدایش'][i]+'</small></div>').join('');
 if(idx===6){host.style.visibility='hidden';dom.graph.style.visibility='visible';document.querySelector('#annotations').innerHTML='';svgGraph(t);return}
 host.style.visibility='visible';dom.graph.style.visibility='hidden';const g=grow(t);drawCrystal(g.L,g.base);
 const shift=.14*Math.sin(t*.31);const cy=.86+.88*clamp(g.L/4.57);camera.position.set(5.8+shift,cy+3.0+0.13*Math.sin(t*.15),8.20);camera.lookAt(0,cy,0);
 // keep entire pulled ingot visible as it rises, lightly widen scene at the end
 camera.zoom=lerp(1.06,.81,clamp(g.L/4.57));camera.updateProjectionMatrix();camera.updateMatrixWorld();group.rotation.y=.06*Math.sin(t*.5);
 feed.visible=t<4.2;feed.scale.setScalar(1-.45*ease(t/4.2));feed.position.y=-.20*ease(t/4.2);
 for(let i=0;i<rings.length;i++){rings[i].visible=t>2.0;rings[i].scale.setScalar(1+.03*Math.sin(t*4+i));rings[i].position.y=.13+.005*Math.sin(t+i)}
 crystal.rotation.y=t*.22;trace.rotation.z=t*.65;
 trace.visible=idx>=2&&idx<=4;hot.intensity=lerp(3.6,6,ease(t/3.5));
 renderer.render(scene,camera);
 let a='';
 if(idx<=1){a+=annotation(new THREE.Vector3(1.75,.53,-.1),'بوتهٔ کوارتزی','left','#756347');a+=annotation(new THREE.Vector3(0,.15,0),'سطح مذاب','right','#b06528');}
 else if(idx<=4){a+='<path d="M 515 94 v-34" stroke="#195c91" stroke-width="3" fill="none" /><path d="M515 55 l-6 11 h12Z" fill="#195c91"/><text x="540" y="80" font-size="16" fill="#195c91" text-anchor="middle">کشش</text>';a+=annotation(new THREE.Vector3(0,.15,0),'مرز انجماد','left','#b06528');a+=annotation(new THREE.Vector3(.45,g.base+g.L*.6,0),idx===2?'گردن':idx===3?'شانه':'بدنهٔ شمش','right','#256598');}
 else{a+=annotation(new THREE.Vector3(0,g.base+.12,0),'انتهای مخروطی','left','#725b97');a+=annotation(new THREE.Vector3(.5,g.base+g.L*.5,0),'بدنهٔ تک‌بلور','right','#256598');}
 document.querySelector('#annotations').innerHTML=a;
};
window.renderAt(0);
