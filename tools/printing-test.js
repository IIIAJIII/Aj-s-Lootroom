const {chromium}=require('/opt/node-tools/node_modules/playwright');
const http=require('http'),fs=require('fs'),path=require('path');const R='/home/user/site';
const MT={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',svg:'image/svg+xml'};
const srv=http.createServer((q,s)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':MT[f.split('.').pop()]||'text/plain'});s.end(b)})}).listen(8139);
const mock=(own)=>{const st={},L={};const mk=p=>({get:async()=>snap(p),set:async d=>{st[p]=JSON.parse(JSON.stringify(d));fire(p)},update:async d=>{if(!st[p])throw{code:'invalid_argument'};window.__w=(window.__w||0)+1;for(const k in d)st[p][k]={...(st[p][k]||{}),...d[k]};fire(p)},onSnapshot(f){(L[p]=L[p]||[]).push(f);setTimeout(()=>f(snap(p)),50);return()=>{}}});const snap=p=>({exists:!!st[p],data:()=>st[p],metadata:{fromCache:false}}),fire=p=>(L[p]||[]).forEach(f=>f(snap(p)));Object.assign(st,JSON.parse(own[1]));own=own[0];window.__st=st;window.claude={use:async n=>n==='db'?{doc:mk}:{isOwner:async()=>own}}};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost'}:undefined});
const mkp=async(w,h,own)=>{const c=await b.newContext({viewport:{width:w,height:h},ignoreHTTPSErrors:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU|GL Driver/.test(m.text())&&console.log(m.type(),m.text().slice(0,200)));await p.addInitScript(mock,[own,fs.readFileSync('/tmp/st.json','utf8')]);return p};
const ow=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);


const U='http://localhost:8139/';



const run=async(w,h,n)=>{const p=await mkp(w,h,false);await p.goto(U+'#printing');await p.waitForTimeout(6000);console.log(n,'overflow',await ow(p),await p.$$eval('body>section:not([hidden])',e=>e.map(x=>x.id).join()));await p.screenshot({path:'/tmp/p-'+n+'.png',fullPage:true});
for(const c of ['charcoal','scarlet-red','ivory-white'])await p.click('.spool[data-fil='+c+']');await p.mouse.move(2,2);await p.waitForTimeout(3500);await p.screenshot({path:'/tmp/p-'+n+'-sel.png'});
await p.click('#toform');await p.waitForTimeout(900);await p.click('#pwa');console.log('err:',await p.textContent('#perr'));await p.fill('#pwho','Sam & Co');await p.fill('#plink','https://makerworld.com/en/models/1?a=b&c=d');await p.fill('#pextra','2 pieces');console.log(decodeURIComponent(await p.getAttribute('#pwa','href')));await p.screenshot({path:'/tmp/p-'+n+'-form.png'});
await p.click('.seg label:nth-child(2)');console.log(await p.textContent('#pmsg'));await p.click('#pchips button');console.log(await p.$$eval('.spool[aria-pressed=true]',e=>e.map(x=>x.dataset.fil).join()));
await p.goto(U+'#home');await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/p-'+n+'-home.png',fullPage:true});console.log('home',await ow(p));await p.goto(U+'#board-games');await p.waitForTimeout(500);await p.goto(U+'#printing');await p.waitForTimeout(500);console.log('back ok',await p.textContent('#lcd2'))};
await Promise.all([run(1280,820,'d'),run(390,820,'m'),run(820,1000,'t')]);await b.close();srv.close()})();