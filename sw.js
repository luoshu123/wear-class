// 断网也能打开。网页：先用手机里存的，后台取新的，下次打开就是新版。图片：文件名带内容编号，存过就不再取
const V='wear-class';
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./','icon.png'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const nav=e.request.mode==='navigate',img=e.request.url.includes('/img/'),key=nav?'./':e.request;
  const get=()=>fetch(nav?new Request('./?t='+Date.now(),{cache:'no-store'}):e.request).then(async r=>{if(r.ok)await(await caches.open(V)).put(key,r.clone());return r});
  if(img)return e.respondWith(caches.open(V).then(c=>c.match(key)).then(hit=>hit||get()));
  const net=get();e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(V).then(c=>c.match(key)).then(hit=>hit||net));
});
