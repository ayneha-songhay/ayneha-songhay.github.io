/* AYNEHA - service worker du site (PWA). Généré par _src/build.py depuis _src/sw.src.js.
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
   SPDX-License-Identifier: GPL-3.0-or-later

   - À l'installation : l'essentiel du site est gardé sur l'appareil (accueil, alphabet, styles, polices).
   - Ensuite : chaque page visitée est gardée et reste lisible sans connexion.
   - Les pages viennent d'abord du réseau (toujours à jour), et de l'appareil si la connexion manque.
   - Le bouton « Tout enregistrer » garde tout le site (liste de manifest.json).
   - Chaque nouvelle version du site change ce fichier : le site propose alors « Actualiser ». */
"use strict";
var VERSION = "20261226121617";
var CACHE = "ayneha-" + VERSION;
var ESSENTIEL = ["index.html", "en/index.html", "hors-ligne.html", "alphabet.html", "apprendre.html", "quiz.html", "lexique.html", "en/alphabet.html", "site.webmanifest", "assets/fonts/ayneha-pro.woff2", "assets/fonts/ayneha-pro-bold.woff2", "assets/fonts/jost-latin.woff2", "assets/fonts/jost-latin-ext.woff2", "assets/img/favicon.svg", "assets/img/icone-192.png", "assets/data/recherche-fr.json", "assets/css/site.css", "assets/js/site.js", "assets/js/recherche.js", "assets/js/tata.js", "assets/js/ayneha.js"];
var HORS_LIGNE = "hors-ligne.html";

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(ESSENTIEL.map(function (u) {
      return c.add(new Request(u, { cache: "reload" })).catch(function () { /* fichier absent : on continue */ });
    }));
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k.indexOf("ayneha-") === 0 && k !== CACHE; }).map(function (k) {
      /* on reprend les fichiers de l'ancienne version, puis on la supprime */
      return caches.open(k).then(function (vieux) {
        return vieux.keys().then(function (reqs) {
          return caches.open(CACHE).then(function (neuf) {
            return Promise.all(reqs.map(function (r) {
              return neuf.match(r).then(function (deja) { return deja ? null : vieux.match(r).then(function (rep) { return rep && neuf.put(r, rep); }); });
            }));
          });
        }).then(function () { return caches.delete(k); });
      });
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("message", function (e) {
  var d = e.data || {};
  if (d.type === "activer") self.skipWaiting();
  if (d.type === "tout-enregistrer" && Array.isArray(d.fichiers)) {
    var port = e.ports && e.ports[0], fait = 0, total = d.fichiers.length;
    e.waitUntil(caches.open(CACHE).then(function (c) {
      var file = d.fichiers.slice();
      function suivant() {
        var u = file.shift();
        if (!u) return Promise.resolve();
        return c.match(u).then(function (deja) {
          return deja ? null : c.add(u).catch(function () { /* on continue */ });
        }).then(function () { fait++; if (port) port.postMessage({ fait: fait, total: total }); return suivant(); });
      }
      return Promise.all([suivant(), suivant(), suivant()]);
    }).then(function () { if (port) port.postMessage({ fini: true, total: total }); }));
  }
});

function memoriser(req, rep) {
  if (rep && rep.ok && rep.type === "basic") {
    var copie = rep.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copie); });
  }
  return rep;
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;               /* compteurs, sites externes : jamais en cache */
  if (/^\/(dico|editeur)\//.test(url.pathname)) return;           /* ces outils ont leur propre mode hors ligne */
  if (/\/assets\/telechargements\//.test(url.pathname)) return;   /* APK et PDF : téléchargés à la demande */
  if (/\/(manifest|mises-a-jour)\.json$|\/version\.txt$|\/assets\/data\/(telechargements|outils)\.json$/.test(url.pathname)) return;

  var page = req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") > -1;
  if (page) {
    /* Pages : le réseau d'abord ; sans connexion, la page gardée, sinon la page « hors connexion » */
    var cle = new Request(url.origin + url.pathname);
    e.respondWith(fetch(req).then(function (rep) { return memoriser(cle, rep); }).catch(function () {
      return caches.match(cle).then(function (r) {
        return r || caches.match(url.origin + url.pathname.replace(/[^/]*$/, "") + "index.html").then(function (idx) {
          return (url.pathname.endsWith("/") && idx) ? idx : caches.match(HORS_LIGNE);
        });
      });
    }));
    return;
  }
  if (/\/assets\/data\/(recherche-|tata\.json)/.test(url.pathname)) {
    /* index de recherche : le réseau d'abord (à jour), l'appareil sinon */
    e.respondWith(fetch(req).then(function (rep) { return memoriser(req, rep); }).catch(function () { return caches.match(req); }));
    return;
  }
  /* Styles, scripts, polices, images : l'appareil d'abord (rapide), le réseau sinon */
  e.respondWith(caches.match(req).then(function (r) {
    return r || fetch(req).then(function (rep) { return memoriser(req, rep); }).catch(function () {
      /* sans connexion : la même ressource d'une autre version (« ?v= » différent) */
      return caches.match(req, { ignoreSearch: true });
    });
  }));
});
