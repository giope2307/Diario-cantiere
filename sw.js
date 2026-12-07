var C = "sc-diario-v1";
var FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", function(e) {
  e.waitUntil(caches.open(C).then(function(c) { return c.addAll(FILES); }).then(function() { return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e) {
  e.waitUntil(caches.keys().then(function(k) { return Promise.all(k.filter(function(n) { return n !== C; }).map(function(n) { return caches.delete(n); })); }).then(function() { return self.clients.claim(); }));
});
/* Prima la rete (3 secondi al massimo, così si prende sempre l'ultima versione), poi la copia salvata: l'app si apre anche senza segnale. */
self.addEventListener("fetch", function(e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    Promise.race([fetch(r), new Promise(function(_, rej) { setTimeout(rej, 3000); })]).then(function(res) {
      var cp = res.clone(); caches.open(C).then(function(c) { c.put(r, cp); }); return res;
    }).catch(function() {
      return caches.match(r, { ignoreSearch: true }).then(function(m) { return m || caches.match("./index.html"); });
    })
  );
});
