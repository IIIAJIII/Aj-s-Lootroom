// Always the newest version when online; the last seen version when offline. Card pictures are kept, because they never change under the same name.
const V='lootroom-__BUILD__',PICS='lootroom-pics';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lootroom-')&&x!==V&&x!==PICS).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const pic=/\/(img|cards)\//.test(u.pathname),c=await caches.open(pic?PICS:V),old=pic&&await c.match(e.request);
  const keep=async r=>{if(pic&&u.search)for(const k of await c.keys(e.request,{ignoreSearch:true}))if(k.url!==e.request.url)await c.delete(k);await c.put(e.request,r)};
  const net=(pic?fetch(e.request):fetch(e.request.url,{cache:'no-cache'})).then(r=>{if(r.status===200)keep(r.clone());return r});if(old){net.catch(()=>{});return old}
  try{return await net}catch(x){const h=await c.match(e.request,{ignoreSearch:true});if(h)return h;throw x}})())});
