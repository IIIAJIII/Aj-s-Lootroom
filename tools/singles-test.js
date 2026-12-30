const {chromium}=require('/opt/node-tools/node_modules/playwright');
const http=require('http'),fs=require('fs'),path=require('path');const R='/home/user/site';
const MT={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',svg:'image/svg+xml'};
const srv=http.createServer((q,s)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':MT[f.split('.').pop()]||'text/plain'});s.end(b)})}).listen(8134);
const mock=(own)=>{const st={},L={};const mk=p=>({get:async()=>snap(p),set:async d=>{st[p]=JSON.parse(JSON.stringify(d));fire(p)},update:async d=>{if(!st[p])throw{code:'invalid_argument'};window.__w=(window.__w||0)+1;for(const k in d)st[p][k]={...(st[p][k]||{}),...d[k]};fire(p)},onSnapshot(f){(L[p]=L[p]||[]).push(f);setTimeout(()=>f(snap(p)),50);return()=>{}}});const snap=p=>({exists:!!st[p],data:()=>st[p],metadata:{fromCache:false}}),fire=p=>(L[p]||[]).forEach(f=>f(snap(p)));Object.assign(st,JSON.parse(own[1]));own=own[0];window.__st=st;window.claude={use:async n=>n==='db'?{doc:mk}:{isOwner:async()=>own}}};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost'}:undefined});
const mkp=async(w,h,own)=>{const c=await b.newContext({viewport:{width:w,height:h},ignoreHTTPSErrors:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU|GL Driver/.test(m.text())&&console.log(m.type(),m.text().slice(0,200)));await p.addInitScript(mock,[own,fs.readFileSync('/tmp/st.json','utf8')]);return p};
const ow=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);


const U='http://localhost:8134/';

const run=async(w,h,own,n)=>{const p=await mkp(w,h,own);const S=x=>p.screenshot({path:`/tmp/z-${n}-${x}.png`});
await p.goto(U+'#singles');await p.waitForTimeout(1800);console.log(n,await p.textContent('#gtotal'),await p.textContent('#gcount'),await p.$$eval('.bind',e=>e.map(x=>x.innerText.replace(/\n/g,' ')).join(' | ')),await ow(p));await S('top');
await p.evaluate(()=>document.querySelector('#gbind').scrollIntoView());await p.waitForTimeout(500);await S('bind');
if(own){
for(const [q,ch] of [['houndoom 066/064'],['houndoom ex 134/197'],['houndoom ex 134/197'],['umbreon vmax 215/203'],['umbreon vmax 215/203']]){await p.evaluate(()=>scrollTo(0,300));await p.fill('#gq',q);await p.waitForTimeout(q.includes('066')?1300:500);if(q.includes('066'))await S('find');const c=await p.$('.hit .chip');if(!c){console.log('geen',q);continue}await c.click();await p.waitForTimeout(700);console.log(q,'=>',await p.$eval('[id*=toast],.toast',e=>e.innerText).catch(()=>'?'))}
console.log(JSON.stringify(await p.evaluate(()=>[__st['owned/houndoom'],Object.keys(__st['singles/list'].items).filter(k=>__st['singles/list'].items[k].q>1)])),await p.textContent('#gtotal'),await p.textContent('#gdup'));
await p.fill('#gq','');await p.click('.bind[data-b=shiny]');await p.waitForTimeout(300);console.log(await p.textContent('#gshown'),await p.$$eval('.binder',e=>e.length));await p.selectOption('.binder .card .own select','single');await p.waitForTimeout(900);console.log(await p.textContent('#gshown'));await p.click('.bind[data-b=shiny]');
await p.goto(U+'#houndoom');await p.waitForTimeout(1500);const c=await p.$('#secs .chip[aria-pressed=true]');await c.scrollIntoViewIfNeeded();
await p.locator('#secs .dup:visible [data-u="1"]').first().click();await p.waitForTimeout(100);await p.locator('#secs .dup:visible [data-u="1"]').first().click();await p.waitForTimeout(1100);await S('set');
console.log('dup',JSON.stringify(await p.evaluate(()=>__st['owned/houndoom'])),await p.textContent('#shave'),await p.textContent('#sdupl'),await p.textContent('#sdup'));
await p.selectOption('#sown','dup');await p.waitForTimeout(300);console.log('filter',await p.$$eval('#secs .card:not([hidden])',e=>e.length));await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);await S('hero')}
await p.click('.top [data-go=card-games]');await p.waitForTimeout(1200);console.log(n,await p.textContent('#grand'),await p.textContent('#granddup'),await p.$$eval('.world',e=>e.map(x=>x.innerText.replace(/\n+/g,' ')).join(' # ')),await ow(p));await p.screenshot({path:`/tmp/z-${n}-land.png`,fullPage:true})};
await Promise.all([run(1280,860,true,'d'),run(390,860,true,'m'),run(800,800,false,'v')]);await b.close();srv.close()})();