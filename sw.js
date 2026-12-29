// 断网也能打开。网页：先联网取最新的，三秒没回来就用手机里存的。图片：文件名带内容编号，存过就不再取
const V='wear-class';
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./','icon.png'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const nav=e.request.mode==='navigate',img=e.request.url.includes('/img/'),key=nav?'./':e.request;
  const get=()=>fetch(nav?new Request('./?t='+Date.now(),{cache:'no-store'}):e.request).then(async r=>{if(r.ok)await(await caches.open(V)).put(key,r.clone());return r}),old=()=>caches.open(V).then(c=>c.match(key));
  if(img)return e.respondWith(old().then(hit=>hit||get()));
  const net=get();e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net.then(r=>r.ok?r:Promise.reject(r)),new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>old().then(hit=>hit||net)));
});
