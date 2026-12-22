const C='nexus-v1',A=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png','icon-1254.png'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>skipWaiting()));
self.onfetch=e=>{if(new URL(e.request.url).origin!=location.origin)return;e.respondWith(fetch(e.request).then(r=>{const k=r.clone();if(r.ok)caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))};
