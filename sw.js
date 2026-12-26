/* Card Room offline cache. The name carries the game version, so uploading a
   new version replaces the old files the next time the game is opened. */
var CACHE = "cardroom-v23";
var FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  var url = new URL(e.request.url), own = url.origin === location.origin;
  if(own && (e.request.mode === "navigate" || /index\.html$|\/$/.test(url.pathname))){
    /* the page itself: fresh when online so updates arrive, cached when not */
    e.respondWith(fetch(e.request).then(function(r){ var c = r.clone(); caches.open(CACHE).then(function(k){ k.put("index.html", c); }); return r; })
      .catch(function(){ return caches.match("index.html"); }));
    return;
  }
  /* everything else, fonts included: cache first, then the network */
  e.respondWith(caches.match(e.request).then(function(hit){
    return hit || fetch(e.request).then(function(r){ var c = r.clone(); caches.open(CACHE).then(function(k){ k.put(e.request, c); }); return r; });
  }));
});
