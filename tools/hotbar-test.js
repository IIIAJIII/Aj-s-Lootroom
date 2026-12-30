const {chromium}=require('/opt/node-tools/node_modules/playwright');
const http=require('http'),fs=require('fs'),path=require('path');const R='/home/user/site';
const MT={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',svg:'image/svg+xml'};
const srv=http.createServer((q,s)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':MT[f.split('.').pop()]||'text/plain'});s.end(b)})}).listen(8146);
const mock=(own)=>{const st={},L={};const mk=p=>({get:async()=>snap(p),set:async d=>{st[p]=JSON.parse(JSON.stringify(d));fire(p)},update:async d=>{if(!st[p])throw{code:'invalid_argument'};window.__w=(window.__w||0)+1;for(const k in d)st[p][k]={...(st[p][k]||{}),...d[k]};fire(p)},onSnapshot(f){(L[p]=L[p]||[]).push(f);setTimeout(()=>f(snap(p)),50);return()=>{}}});const snap=p=>({exists:!!st[p],data:()=>st[p],metadata:{fromCache:false}}),fire=p=>(L[p]||[]).forEach(f=>f(snap(p)));Object.assign(st,JSON.parse(own[1]));own=own[0];const CL={};const cs=c=>({docs:Object.keys(st).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.split('/')[1],data:()=>st[k]})),metadata:{fromCache:false}});const mk2=p=>{const m=mk(p),c=p.split('/')[0],f=()=>(CL[c]||[]).forEach(g=>g(cs(c)));return{...m,set:async d=>{await m.set(d);f()},delete:async()=>{delete st[p];f()}}};window.__st=st;window.claude={use:async n=>n==='db'?{doc:mk2,collection:c=>({onSnapshot(f){(CL[c]=CL[c]||[]).push(f);setTimeout(()=>f(cs(c)),60)}})}:n==='assets'?(own?{upload:async b=>({id:'abc',size:b.size}),delete:async()=>{}}:null):{isOwner:async()=>own}}};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost'}:undefined});
const mkp=async(w,h,own)=>{const c=await b.newContext({viewport:{width:w,height:h},ignoreHTTPSErrors:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU|GL Driver/.test(m.text())&&console.log(m.type(),m.text().slice(0,200)));await p.addInitScript(mock,[own,fs.readFileSync('/tmp/st.json','utf8')]);return p};
const ow=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);


const U='http://localhost:8146/';




const V=['home','board-games','video-games','books','card-games','pikachu','trade','singles','printing','warhammer'];
const run=async(w,h,n,vs)=>{const p=await mkp(w,h,true);const o=[];for(const v of vs){await p.goto(U+'#'+v);await p.waitForTimeout(v==='board-games'?3000:900);await p.screenshot({path:'/tmp/h-'+n+'-'+v+'.png'});o.push(v+' '+await ow(p)+' '+await p.$$eval('.hotbar [aria-current]',e=>e.map(x=>x.dataset.go).join()))}
await p.goto(U+'#home');await p.waitForTimeout(300);await p.keyboard.press('3');await p.waitForTimeout(300);o.push('key3 '+await p.evaluate(()=>location.hash));
await p.goto(U+'#board-games');await p.waitForTimeout(500);await p.click('#dixit .add');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/h-'+n+'-bag.png'});console.log(n,o.join(' | '))};
await Promise.all([run(1280,820,'d',V),run(1024,640,'t',V),run(390,820,'m',V),run(340,640,'s',V)]);await b.close();srv.close()})();