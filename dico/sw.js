/* AYNEHA Dico - fonctionnement hors ligne.
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS) - SPDX-License-Identifier: GPL-3.0-or-later */
var CACHE = 'ayneha-dico-1.1.0';
var FILES = ['./', './index.html', './dico.css', './dico.js', './ayneha.js', './donnees.js', './clavier.js',
  './ayneha-pro.woff2', './manifest.json', './icons/logo.svg', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('ayneha-dico-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Copie gardée d'abord (rapide, même sans réseau), mise à jour en arrière-plan : les nouveaux mots arrivent à l'ouverture suivante. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('version.txt')) {
    e.respondWith(fetch(e.request).catch(function () { return caches.match(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && res.ok) { var copie = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copie); }); }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
