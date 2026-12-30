// 断网也能打开。网页：先联网取最新的，一秒半没回来就用手机里存的，新的存好下次用。图片：文件名带内容编号，存过就不再取
// 官网商品图也存在手机里：优衣库只让浏览器留半小时，不存的话每次打开清单都要重下。能确认取对了的才存，H&M 确认不了，照旧现取
const V='wear-class',P='wear-photo',PHOTO=/^https:\/\/(www\.uniqlo\.cn\/hmall|static\.zara\.net|img\.ibaiqiu\.com)\//;
const photo=async e=>{const u=e.request.url,c=await caches.open(P),hit=await c.match(u,{ignoreVary:true});if(hit)return hit;const r=await fetch(u,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok)e.waitUntil(c.put(u,r.clone()).catch(()=>{}));return r};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./','icon.png'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method==='GET'&&PHOTO.test(e.request.url))return e.respondWith(photo(e).catch(()=>fetch(e.request)));
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const nav=e.request.mode==='navigate',img=e.request.url.includes('/img/'),key=nav?'./':e.request;
  const get=()=>fetch(nav?new Request('./?t='+Date.now(),{cache:'no-store'}):e.request).then(async r=>{if(r.ok)await(await caches.open(V)).put(key,r.clone());return r}),old=()=>caches.open(V).then(c=>c.match(key));
  if(img)return e.respondWith(old().then(hit=>hit||get()));
  const net=get();e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net.then(r=>r.ok?r:Promise.reject(r)),new Promise((_,no)=>setTimeout(no,1500))]).catch(()=>old().then(hit=>hit||net)));
});
