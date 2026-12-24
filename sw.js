// Çevrimdışı çalışma. Sayfa, stil ve betikler önce ağdan (en çok 4 sn), olmazsa önbellekten;
// nadiren değişen veri, yazı tipi ve kütüphane önce önbellekten. Onlar değişirse V'yi artırın.
const V='gezegenevi-1',FIXED=/\/(data|vendor|fonts|icons)\//;
const FILES=['./','style.css','manifest.webmanifest','js/data.js','js/sky.js','js/render.js','js/app.js','vendor/astronomy-2.1.19.min.js','data/stars.json','data/constellations.json','data/milkyway.json','icons/icon-192.png',
  ...['','-ext'].flatMap(e=>[...['normal','italic'].map(s=>`fonts/alegreya-latin${e}-wght-${s}.woff2`),...[400,500,700].map(w=>`fonts/alegreya-sans-latin${e}-${w}-normal.woff2`)])];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gezegenevi-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const hit=()=>caches.open(V).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}));
  const net=async()=>{const a=await fetch(r.url,{cache:'no-cache'});if(a.ok){const c=await caches.open(V);await c.put(r.mode==='navigate'?'./':r,a.clone())}return a};
  e.respondWith((async()=>{
    if(FIXED.test(r.url))return await hit()||net();
    const n=net();n.catch(()=>{});
    const a=await Promise.race([n.catch(()=>null),new Promise(k=>setTimeout(k,4000,null))]);
    return a&&a.ok?a:await hit()||n;
  })());
});
