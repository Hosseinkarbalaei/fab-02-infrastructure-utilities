import * as THREE from 'three';
import {makeWaferProcess,WAFER_PHASES} from '../src/wafer-process-geometry.js';
const W=770,H=414,scene=new THREE.Scene();scene.background=new THREE.Color('#edf4f6');
const camera=new THREE.OrthographicCamera(-5.58,5.58,3,-3,.1,100);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.querySelector('#stage3d').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f5ff,0x728598,3.4));const l=new THREE.DirectionalLight(0xffead1,3);l.position.set(4,9,5);scene.add(l);const f=new THREE.DirectionalLight(0xb4e8ff,2.25);f.position.set(-6,6,-4);scene.add(f);
const root=new THREE.Group();scene.add(root);root.position.y=-1.5;
const $=s=>document.querySelector(s),dom={title:$('#title'),sub:$('#sub'),phase:$('#phase'),en:$('#en'),copy:$('#copy'),take:$('#take'),ticks:$('#ticks'),clock:$('#clock')};
const names=['شمش','برش','لبه','تخت‌سازی','رفع آسیب','پرداخت','شست‌وشو','بازرسی'],D=64;
dom.ticks.innerHTML=names.map(n=>'<div class="tick"><i></i><small>'+n+'</small></div>').join('');
function dispose(o){const geo=new Set(),mat=new Set();o.traverse(v=>{if(v.geometry)geo.add(v.geometry);if(v.material)mat.add(v.material)});geo.forEach(v=>v.dispose());mat.forEach(v=>v.dispose());o.clear()}
let current=-1,model=null;
function annotation(x,y,n,en,point,left){const p=point.clone().applyMatrix4(root.matrixWorld).project(camera);const xx=(p.x+1)*W/2,yy=(1-p.y)*H/2,edge=left?x+140:x-140,rx=left?x:x-140;return `<path d="M${edge} ${y} L${(xx+edge)/2} ${y} L${xx} ${yy}" stroke="#315d6d" stroke-width="1.8" fill="none" stroke-dasharray="4 3"/><circle cx="${xx}" cy="${yy}" r="4" fill="#325d68"/><rect x="${rx}" y="${y-21}" width="140" height="42" rx="7" fill="#fffff5" stroke="#b5ccca"/><text text-anchor="middle" x="${rx+70}" y="${y-3}" font-size="16" font-weight="700" fill="#214956">${n}</text><text text-anchor="middle" x="${rx+70}" y="${y+15}" font-size="10" font-family="Arial" fill="#4e6978">${en}</text>`;}
function renderAt(t){
 const idx=Math.min(7,Math.floor(t/8)),u=Math.max(0,Math.min(1,(t-idx*8)/8));
 if(idx!==current){dispose(root);model=makeWaferProcess(root,idx);current=idx;const q=WAFER_PHASES[idx];dom.title.textContent=q.title;dom.en.textContent=q.en;dom.phase.textContent='مرحله '+(idx+1)+' از ۸';dom.copy.innerHTML='<p>'+q.copy+'</p>';dom.take.textContent=q.take;}
 dom.sub.textContent='مسیر عمومی ساخت ویفر · حرکت و ابعاد نمایشی، نه دستور تولید صنعتی';document.documentElement.style.setProperty('--accent',idx<3?'#936225':idx<6?'#177c7c':'#5c4d8c');
 // Each mechanism operates through its own actual animation; same material continues to the next stage.
 const u1=Math.min(1,u*1.12);model.setProgress(u1);root.updateMatrixWorld(true);
 const az=.46+.10*Math.sin(t*.13);camera.position.set(10*Math.sin(az),6.0,10*Math.cos(az));camera.lookAt(0,0,0);camera.updateMatrixWorld();renderer.render(scene,camera);
 $('#annotations').innerHTML=model.labels.map((l,i)=>annotation(l.side==='left'?8:762,i===0?90:312,l.fa,l.en,l.p,l.side==='left')).join('');
 dom.clock.textContent=t.toFixed(1)+' / '+D+' s';dom.ticks.querySelectorAll('i').forEach((el,n)=>{el.style.width=(n<idx?100:n===idx?u*100:0)+'%';el.style.background=n<idx?'#177d76':'#bd8a42'});
}
window.renderAt=renderAt;renderAt(0);
