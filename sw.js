const CACHE='thuchi-v3';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='thuchi-ocr').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(name,r,res)=>{if(res&&res.ok){const cp=res.clone();caches.open(name).then(c=>c.put(r,cp))}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin&&/(tesseract|worker\.min|traineddata)/.test(u.pathname)){
  // OCR engine: large and versioned, so cache first
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put('thuchi-ocr',r,res))));
 }else if(u.origin===location.origin){
  e.respondWith(fetch(r).then(res=>put(CACHE,r,res)).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
 }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(CACHE,r,res))));
 }});
