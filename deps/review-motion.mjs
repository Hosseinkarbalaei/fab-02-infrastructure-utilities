import chromium from '@sparticuz/chromium';import { chromium as pw } from 'playwright-core';
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const b=await pw.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||await chromium.executablePath(),headless:true,args:[...chromium.args,'--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1366,height:768},offline:true});
const checks=[],errors=[],warnings=[],network=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['warning','error'].includes(m.type()))warnings.push(m.text())});p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
const check=(ok,what,details=null)=>{checks.push({ok:!!ok,what,details});console.log(ok?'PASS':'FAIL',what,details||'')};
await p.goto(pathToFileURL(path.resolve('Fab-Start-02-Crystal-to-Wafer.html')).href);await p.evaluate(()=>document.fonts.ready);
const go=async id=>{await p.evaluate(id=>lesson.go(id),id);await p.waitForTimeout(200)};
const vid=()=>p.locator('video');
const s=()=>vid().evaluate(v=>({duration:v.duration,t:v.currentTime,paused:v.paused,ready:v.readyState,w:v.videoWidth,h:v.videoHeight}));
for(const [id,dur] of [['cz',36],['waferfinish',40],['researchqc',26]]){
 await go(id);let n=await p.locator('canvas').count();check(await p.locator('[data-motion-view="1"]').count()===1,id+' local film available');
 await p.locator('[data-motion-view="1"]').click();await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
 let a=await s();check(Math.abs(a.duration-dur)<.08&&a.w===1280&&a.h===720,id+' decoded metadata and frame',a);check(await p.locator('.expanded').count()===1,id+' automatic large focus');
 await p.locator('[data-film-play]').click();await p.waitForTimeout(550);let c=await s();check(!c.paused&&c.t>.25,id+' actual playback',c);
 await p.locator('[data-film-play]').click();let t=(await s()).t;await p.waitForTimeout(250);check((await s()).paused&&Math.abs((await s()).t-t)<.05,id+' paused stable');
 await p.locator('[data-film-seek]').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}))},dur*.7);await p.waitForFunction(t=>Math.abs(document.querySelector('video').currentTime-t)<.1,dur*.7);check(Math.abs((await s()).t-dur*.7)<.1,id+' seeking exact');
 await p.screenshot({path:'../audit/interim/'+id+'-film.png'});
 await p.locator('[data-film-replay]').click();await p.waitForTimeout(300);check((await s()).t<1&&!(await s()).paused,id+' replay');
 await p.keyboard.press('m');check(await p.locator('#modal').isVisible(),id+' modal on playing film');check((await s()).paused,id+' modal pauses film');
 await p.keyboard.press('Escape');await p.waitForTimeout(200);
 await p.locator('[data-motion-view="0"]').click();await p.waitForTimeout(200);
 check(await p.locator('video').count()===0,id+' releases video');check(await p.locator('canvas').count()===n,id+' model restored');check(await p.locator('.expanded').count()===0,id+' text restored');
}
await go('cz');await p.locator('[data-visual-focus]').click();await p.locator('[data-motion-view="1"]').click();await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2);await p.locator('[data-motion-view="0"]').click();check(await p.locator('.expanded').count()===1,'pre-existing focus retained after film');await p.keyboard.press('Escape');check(await p.locator('.expanded').count()===0,'Escape returns text');
await go('waferfinish');await p.locator('[data-stage="6"]').click();await p.locator('[data-play]').click();await p.waitForTimeout(250);check((await p.evaluate(()=>lesson.state)).stage===0,'play at end restarts stage sequence');await p.waitForTimeout(2200);check((await p.evaluate(()=>lesson.state)).stage===1,'actual staged animation progresses');await p.mouse.move(700,760);await p.waitForTimeout(120);await p.locator('[data-act=motion]').click();check(await p.locator('[data-play]').getAttribute('aria-pressed')==='false','reduced motion stops stage sequence');
await go('ttv');await p.locator('[data-stage="1"]').click();check((await p.locator('.scene-legend').innerText()).includes('بیشتر'),'TTV mode distinguishes thickness map');await p.locator('[data-qcphoto="1"]').click();check(await p.locator('[data-qcphoto="1"]').evaluate(e=>e===document.activeElement),'QC evidence tab focus retained');
await go('roadmap');check(await p.locator('canvas').count()===0&&await p.locator('video').count()===0,'last navigation releases media');check(!errors.length&&!network.length&&!warnings.length,'offline no errors/warnings/network',{errors,warnings,network});
fs.writeFileSync('tests/review-motion.json',JSON.stringify({checks,errors,warnings,network},null,2));await b.close();if(checks.some(x=>!x.ok))process.exitCode=1;
