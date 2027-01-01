import * as THREE from 'three';
import {createFZGeometry,FZ_PHASES} from '../src/fz-geometry.js';
const W=770,H=414,scene=new THREE.Scene();scene.background=new THREE.Color('#edf4f6');
const camera=new THREE.OrthographicCamera(-5.0,5.0,2.69,-2.69,.1,100);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;document.querySelector('#stage3d').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdceffe,0x687e89,3.3));
const key=new THREE.DirectionalLight(0xffecd0,3.1);key.position.set(4,8,6);scene.add(key);const fill=new THREE.DirectionalLight(0xb9e8ff,2.4);fill.position.set(-4,5,-5);scene.add(fill);
const root=new THREE.Group();scene.add(root);const model=createFZGeometry(root);root.scale.setScalar(.83);root.position.y=-2.25;
const tickNames=['میله','ذوب','تماس','گردن','شانه','بدنه','دم','ارزیابی'],dur=64;
const $=s=>document.querySelector(s),dom={title:$('#title'),sub:$('#sub'),phase:$('#phase'),en:$('#en'),copy:$('#copy'),take:$('#take'),ticks:$('#ticks'),clock:$('#clock')};
dom.ticks.innerHTML=tickNames.map(n=>'<div class="tick"><i></i><small>'+n+'</small></div>').join('');
function annotation(x,y,name,en,point,side){let p=point.clone().applyMatrix4(root.matrixWorld).project(camera),xx=(p.x+1)*W/2,yy=(1-p.y)*H/2;let a=side==='left'?x+125:x-125;return `<path d="M${a} ${y+1} L${(xx+a)/2} ${y+1} L${xx} ${yy}" fill="none" stroke="#3f6575" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${xx}" cy="${yy}" r="3.5" fill="#3f6575"/><rect x="${side==='left'?x-3:x-128}" y="${y-20}" width="133" height="42" rx="7" fill="#fffff4" stroke="#b4cdd1"/><text x="${side==='left'?x+63:x-63}" y="${y-3}" font-size="16" font-weight="700" fill="#234857" text-anchor="middle">${name}</text><text x="${side==='left'?x+63:x-63}" y="${y+15}" font-size="11" font-family="Arial" fill="#4c697b" text-anchor="middle">${en}</text>`;}
function renderAt(t){
 const idx=Math.min(7,Math.floor(t/8)),u=t/8-idx,p=idx===0?0:idx-1+Math.min(1,Math.max(0,u*1.5)); 
 const phase=FZ_PHASES[idx];document.documentElement.style.setProperty('--accent',idx<3?'#98702c':idx<6?'#177c7c':'#5f5187');
 dom.title.textContent=phase.title;dom.sub.textContent='رشد سیلیکون به روش ناحیهٔ شناور · برش شفاف نمایشی القاگر؛ بدون دستور صنعتی';
 dom.phase.textContent='مرحله '+(idx+1)+' از ۸';dom.en.textContent=phase.en;dom.copy.innerHTML='<p>'+phase.copy+'</p>';dom.take.textContent=phase.take;dom.clock.textContent=t.toFixed(1)+' / '+dur+' s';
 dom.ticks.querySelectorAll('i').forEach((el,n)=>{el.style.width=(n<idx?100:n===idx?u*100:0)+'%';el.style.background=n<idx?'#197e77':'#bd8a42'});
 model.setProgress(p);root.updateMatrixWorld(true);const theta=.37+.045*Math.sin(t*Math.PI/16);camera.position.set(Math.sin(theta)*12,2.6,Math.cos(theta)*12);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 renderer.render(scene,camera);
 const a=$('#annotations');let q=model.points;
 a.innerHTML=(idx<7?annotation(14,82,'میله پلی‌بلور','POLY FEED',q.feed,'left'):'')+annotation(14,201,'القاگر مسی RF','RF INDUCTOR',q.coil,'left')+annotation(756,258,'بذر جهت‌دار','SEED',q.seed,'right');
 if(idx>=1&&idx<=6)a.innerHTML+=annotation(756,170,'ناحیه مذاب','MOLTEN ZONE',q.melt,'right');
 if(idx>=3)a.innerHTML+=annotation(14,330,'شمش تک‌بلور','SINGLE CRYSTAL',q.product,'left');
 if(idx===5)a.innerHTML+='<g stroke="#1a776f" stroke-width="3" fill="#1a776f"><path d="M325 57v32 M325 89l-6 -9 M325 89l6 -9" fill="none"/><path d="M325 324v32 M325 356l-6 -9 M325 356l6 -9" fill="none"/></g>';
}
window.renderAt=renderAt;renderAt(0);
