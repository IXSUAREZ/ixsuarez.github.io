const CACHE="pilotsolve-site-d02ad2d28daf";const FILES=["./index.html", "./mobile.html", "./manifest.webmanifest", "./icon.svg", "./icon-48.png", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png", "./assets/mobile-BumJsm8X.js", "./assets/prototype-B21ESuXn.css", "./assets/prototype-CsFr79CX.js", "/assets/appearance.js", "/assets/avionics.css", "/assets/tactile.js", "./neumorphism.css", "./panel.js", "/assets/fonts/archivo-latin-wdth.woff2", "/assets/identities/pilotsolve/icon-48.png", "/assets/scenes/panel-tall.webp", "/assets/scenes/panel-night-tall.webp", "/assets/scenes/wheel-inner.webp", "/assets/scenes/wheel-outer.webp"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('pilotsolve-site-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Refresh document/theme responses online; immutable app bundles remain cache-first.
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 const shared=['/assets/appearance.js','/assets/avionics.css','/assets/tactile.js'].includes(url.pathname);
 // Fonts, the panel artwork and the app icon the 2.2 cockpit draws with.
 const font=/^\/assets\/(?:fonts|scenes|identities\/pilotsolve)\//.test(url.pathname);
 if(request.method!=='GET'||url.origin!==self.location.origin||(!url.pathname.startsWith('/pilotsolve/')&&!shared&&!font))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=async()=>await cache.match(request,{ignoreVary:true})||(shared?await cache.match(request,{ignoreVary:true,ignoreSearch:true}):null);
  const fresh=async()=>{
   const response=await fetch(request);
   if(response.ok){try{await cache.put(request,response.clone());}catch{/* A full cache must not hide a usable network response. */}}
   return response;
  };
  if(request.mode==='navigate'||shared){
   try{const response=await fresh();if(response.ok)return response;const fallback=await cached();return fallback||response;}
   catch{return await cached()||(request.mode==='navigate'?await cache.match('./index.html'):null)||Response.error();}
  }
  // Offline, a versioned URL may be answered by the same file stored without its version.
  return await cached()||await fresh().catch(async()=>await cache.match(request,{ignoreVary:true,ignoreSearch:true})||Response.error());
 })());
});
