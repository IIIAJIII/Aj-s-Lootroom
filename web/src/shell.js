// The parts only the standalone site has: owner login, the "Get the app" page and the service worker.
{const $=i=>document.getElementById(i),ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,app=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
if(app)document.body.dataset.app='1';
const pick=k=>{document.querySelectorAll('[data-how]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.how===k));document.querySelectorAll('[data-steps]').forEach(o=>o.hidden=o.dataset.steps!==k)};
document.querySelectorAll('[data-how]').forEach(b=>b.addEventListener('click',()=>pick(b.dataset.how)));pick(ios?'iphone':/Android/.test(ua)?'android':'computer');
let ask=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('inst').hidden=false});$('inst').addEventListener('click',async()=>{if(!ask)return;ask.prompt();await ask.userChoice;ask=null;$('inst').hidden=true});
if(app){$('gdone').hidden=false}
const sync=()=>{document.body.classList.toggle('getapp',location.hash==='#app')};addEventListener('hashchange',sync);sync();
$('oin').hidden=!window.Cloud?.on;
$('oin').addEventListener('click',async()=>{const me=window.Cloud.mine(await window.Cloud.user());$('oform').hidden=me;$('ohome').hidden=!me;$('omsg').textContent='';$('odlg').showModal()});
$('ox').addEventListener('click',()=>$('odlg').close());
$('oform').addEventListener('submit',async e=>{e.preventDefault();$('omsg').textContent='Signing in…';try{await window.Cloud.login($('omail').value.trim(),$('opass').value);$('omsg').textContent='Signed in. Fetching your cards…';try{await window.Cloud.move()}catch{$('omsg').textContent='You’re signed in, but moving your cards failed. Reload the page and sign out and in to try again.';return}location.reload()}catch{$('opass').value='';$('omsg').textContent='That didn’t work. Check your email and password.'}});
$('oout').addEventListener('click',async()=>{await window.Cloud.logout();location.reload()});
$('ofile').addEventListener('change',async()=>{const f=$('ofile').files[0];if(!f)return;$('omsg').textContent='Restoring…';try{const r=await window.Cloud.restore(JSON.parse(await f.text()));$('omsg').textContent=`${r.n} lists restored, ${r.skip} were already there and stay as they are.`}catch{$('omsg').textContent='Restoring failed. Choose the backup file and try again.'}});
// also after a sign-in on an older version of this page
if(window.Cloud?.on)window.Cloud.user().then(async u=>{if(window.Cloud.mine(u)&&!$('odlg').open)await window.Cloud.move()}).catch(()=>{});
if('serviceWorker'in navigator&&!window.LOOTROOM?.emulator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
