/* AYNEHA - recherche dans tout le site.
   L'index (assets/data/recherche-fr.json / -en.json) est produit par _src/build.py à chaque
   construction du site : toutes les pages, section par section, et les mots du lexique.
   Rien n'est envoyé à un serveur : la recherche se fait dans le navigateur, même hors connexion.
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
   SPDX-License-Identifier: GPL-3.0-or-later */
(function () {
  "use strict";
  var EN = (document.documentElement.lang || "fr").indexOf("en") === 0;
  var T = EN ? {
    titre: "Search the site", ph: "A word, a letter, a topic…", fermer: "Close",
    vide: "Type at least 2 letters.", rien: "Nothing found for", occ: function (n) { return n + (n > 1 ? " matches" : " match"); },
    pages: function (n) { return n + (n > 1 ? " pages" : " page"); }, mots: "In the glossary", tout: "Show all",
    recents: "Recent searches", sur: "matches of", prec: "Previous match", suiv: "Next match",
    idees: "Ideas:", ideesListe: ["tones", "keyboard", "vowels", "digits", "Gao", "app"]
  } : {
    titre: "Rechercher dans le site", ph: "Un mot, une lettre, un sujet…", fermer: "Fermer",
    vide: "Tapez au moins 2 lettres.", rien: "Aucun résultat pour", occ: function (n) { return n + (n > 1 ? " occurrences" : " occurrence"); },
    pages: function (n) { return n + (n > 1 ? " pages" : " page"); }, mots: "Dans le lexique", tout: "Tout afficher",
    recents: "Recherches récentes", sur: "occurrences de", prec: "Occurrence précédente", suiv: "Occurrence suivante",
    idees: "Idées :", ideesListe: ["tons", "clavier", "voyelles", "chiffres", "Gao", "application"]
  };
  var src = (document.currentScript && document.currentScript.src) || "";
  var BASE = src.indexOf("assets/js/recherche.js") > -1 ? src.split("assets/js/recherche.js")[0] : "";

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'");
  }
  /* Positions d'un terme dans un texte normalisé ; debut = seulement en début de mot
     (« tons » ne trouve pas « boutons »). */
  var LETTRE = /[\p{L}\p{N}]/u;
  function positions(n, t, debut) {
    var r = [], i = 0;
    while (t && (i = n.indexOf(t, i)) > -1) {
      if (!debut || i === 0 || !LETTRE.test(n[i - 1])) r.push(i);
      i += t.length;
    }
    return r;
  }
  var DEBUT = true; /* passe à false si rien n'est trouvé en début de mot */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* Surligne les termes dans un extrait (insensible aux accents) */
  function surligner(texte, termes) {
    var n = norm(texte), marques = [];
    termes.forEach(function (t) {
      positions(n, t, DEBUT).forEach(function (i) { marques.push([i, i + t.length]); });
    });
    if (!marques.length) return esc(texte);
    marques.sort(function (a, b) { return a[0] - b[0]; });
    var out = "", pos = 0;
    marques.forEach(function (m) {
      if (m[0] < pos) return;
      out += esc(texte.slice(pos, m[0])) + "<mark>" + esc(texte.slice(m[0], m[1])) + "</mark>";
      pos = m[1];
    });
    return out + esc(texte.slice(pos));
  }
  function extrait(texte, terme) {
    var i = (positions(norm(texte), terme, DEBUT)[0]);
    if (i === undefined) i = -1;
    if (i < 0) return texte.slice(0, 150) + (texte.length > 150 ? "…" : "");
    var d = Math.max(0, i - 40), f = Math.min(texte.length, i + 90);
    while (d > 0 && texte[d - 1] !== " ") d--;
    return (d > 0 ? "…" : "") + texte.slice(d, f).trim() + (f < texte.length ? "…" : "");
  }
  function compter(texte, terme) {
    return positions(norm(texte), terme, DEBUT).length;
  }

  /* ---------- Index ---------- */
  var INDEX = null, chargement = null;
  function charger() {
    if (INDEX) return Promise.resolve(INDEX);
    if (chargement) return chargement;
    if (!window.Ayneha) { /* transcription des mots du lexique dans les résultats */
      var sc = document.createElement("script"); sc.src = BASE + "assets/js/ayneha.js"; document.head.appendChild(sc);
    }
    chargement = fetch(BASE + "assets/data/recherche-" + (EN ? "en" : "fr") + ".json")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        d.pages.forEach(function (e) { e._n = norm(e.t + " \u0001 " + e.s + " \u0001 " + e.x); });
        d.mots.forEach(function (m) { m._n = norm(m.m + " " + m.s); });
        INDEX = d; return d;
      });
    return chargement;
  }

  function chercher(q) {
    DEBUT = true;
    var r = chercher1(q);
    if (r && !r.pages.length && !r.mots.length) { DEBUT = false; r = chercher1(q); }
    return r;
  }
  function chercher1(q) {
    var termes = norm(q).split(/\s+/).filter(function (t) { return t.length > 1; });
    if (!termes.length || !INDEX) return null;
    var parPage = {}, ordre = [];
    INDEX.pages.forEach(function (e) {
      for (var i = 0; i < termes.length; i++) if (!positions(e._n, termes[i], DEBUT).length) return;
      var occ = 0;
      termes.forEach(function (t) { occ += compter(e.t + " " + e.s + " " + e.x, t); });
      var dansTitre = positions(norm(e.t), termes[0], DEBUT).length > 0, dansSection = positions(norm(e.s), termes[0], DEBUT).length > 0;
      var score = occ + (dansSection ? 8 : 0) + (dansTitre ? 12 : 0);
      var juri = /^(confidentialite|mentions-legales)/.test(e.p);
      /* pages juridiques : seulement si le mot cherché est dans leur titre ou un titre de section
         (« confidentialité », « données », « licence »...), sinon après le reste */
      if (juri && !dansTitre && !dansSection) score *= 0.25;
      if (!parPage[e.p]) { parPage[e.p] = { p: e.p, t: e.t, occ: 0, score: 0, sections: [], pertinent: false }; ordre.push(parPage[e.p]); }
      var g = parPage[e.p];
      if (dansTitre || dansSection) g.pertinent = true;
      /* « Confidentialité : Clavier » : seul « Confidentialité » dit le sujet de la page */
      if (positions(norm(e.t.split(":")[0]), termes[0], DEBUT).length) g.sujet = true;
      g.occ += occ; g.score += score;
      g.sections.push({ s: e.s, a: e.a, x: e.x, occ: occ, score: score });
    });
    ordre.forEach(function (g) { g.sections.sort(function (a, b) { return b.score - a.score; }); });
    /* pages juridiques après les autres, sauf quand on cherche leur sujet même (confidentialité, mentions légales) */
    var juridique = function (g) { return /^(confidentialite|mentions-legales)/.test(g.p) && !g.sujet ? 1 : 0; };
    ordre.sort(function (a, b) { return juridique(a) - juridique(b) || b.score - a.score; });
    var mots = INDEX.mots.filter(function (m) {
      for (var i = 0; i < termes.length; i++) if (!positions(m._n, termes[i], DEBUT).length) return false;
      return true;
    });
    mots.sort(function (a, b) { return (norm(a.m) === termes[0] ? -1 : 0) - (norm(b.m) === termes[0] ? -1 : 0) || a.m.length - b.m.length; });
    return { termes: termes, pages: ordre, mots: mots };
  }

  /* ---------- Fenêtre de recherche ---------- */
  var fen, champ, zone, statut;
  function recents() { try { return JSON.parse(localStorage.getItem("ayneha-recherches") || "[]"); } catch (e) { return []; } }
  function memoriser(q) {
    q = q.trim(); if (q.length < 2) return;
    try {
      var r = recents().filter(function (x) { return norm(x) !== norm(q); });
      r.unshift(q); localStorage.setItem("ayneha-recherches", JSON.stringify(r.slice(0, 6)));
    } catch (e) { /* stockage indisponible */ }
  }

  function construire() {
    fen = document.createElement("div");
    fen.className = "rech-fond";
    fen.hidden = true;
    fen.innerHTML =
      '<div class="rech-boite" role="dialog" aria-modal="true" aria-labelledby="rech-titre">' +
      '<div class="rech-tete"><label id="rech-titre" for="rech-champ" class="visually-hidden">' + T.titre + '</label>' +
      '<svg class="rech-loupe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>' +
      '<input id="rech-champ" type="search" autocomplete="off" spellcheck="false" placeholder="' + T.ph + '">' +
      '<button type="button" class="rech-fermer" aria-label="' + T.fermer + '">✕</button></div>' +
      '<p class="rech-statut" aria-live="polite"></p><div class="rech-resultats"></div></div>';
    document.body.appendChild(fen);
    champ = fen.querySelector("input");
    zone = fen.querySelector(".rech-resultats");
    statut = fen.querySelector(".rech-statut");
    fen.addEventListener("click", function (e) { if (e.target === fen) fermer(); });
    fen.querySelector(".rech-fermer").addEventListener("click", fermer);
    var minuterie;
    champ.addEventListener("input", function () { clearTimeout(minuterie); minuterie = setTimeout(afficher, 120); });
    champ.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var a = zone.querySelector("a"); if (a) { memoriser(champ.value); a.click(); } }
    });
    zone.addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]");
      if (b) { e.preventDefault(); champ.value = b.getAttribute("data-q"); afficher(); champ.focus(); return; }
      var t = e.target.closest("[data-tout]");
      if (t) { e.preventDefault(); t.parentNode.querySelectorAll(":scope > ul > .rech-cache").forEach(function (x) { x.classList.remove("rech-cache"); }); t.remove(); return; }
      var pp = e.target.closest("[data-plus-pages]");
      if (pp) { e.preventDefault(); zone.querySelectorAll(".rech-page.rech-cache").forEach(function (x) { x.classList.remove("rech-cache"); }); pp.remove(); return; }
      if (e.target.closest("a")) memoriser(champ.value);
    });
    fen.addEventListener("keydown", function (e) { if (e.key === "Escape") fermer(); });
  }

  function lien(p, a, q) {
    return p + "?trouver=" + encodeURIComponent(q) + (a ? "#" + a : "");
  }

  function afficher() {
    var q = champ.value.trim();
    if (q.length < 2) {
      statut.textContent = "";
      var r = recents(), h = "";
      if (r.length) h += '<p class="rech-groupe">' + T.recents + '</p><p class="rech-puces">' + r.map(function (x) { return '<button type="button" data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join("") + "</p>";
      h += '<p class="rech-groupe">' + T.idees + '</p><p class="rech-puces">' + T.ideesListe.map(function (x) { return '<button type="button" data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join("") + "</p>";
      zone.innerHTML = h;
      return;
    }
    charger().then(function () {
      var res = chercher(q);
      if (!res) return;
      /* Moins de résultats, les meilleurs d'abord (retour de Maïgus, 26 déc. 2026) :
         - les pages juridiques (confidentialité, mentions) quand on cherche leur sujet (mot dans leur
           titre ou un titre de section), sinon seulement si rien d'autre n'est trouvé ;
         - pour chaque page, le passage le plus utile seulement (les autres s'ouvrent d'un clic) ;
         - 6 pages et 4 mots du lexique d'abord, le reste derrière un bouton. */
      var juri = function (g) { return /^(confidentialite|mentions-legales)/.test(g.p) && !g.pertinent; };
      var pages = res.pages.filter(function (g) { return !juri(g); });
      if (!pages.length) pages = res.pages;
      if (!pages.length && !res.mots.length) {
        statut.textContent = T.rien + " « " + q + " »";
        zone.innerHTML = "";
        return;
      }
      var parts = [];
      if (pages.length) parts.push(EN ? "Found in " + T.pages(pages.length) : "Trouvé dans " + T.pages(pages.length));
      if (res.mots.length) parts.push(res.mots.length + (EN ? (res.mots.length > 1 ? " glossary words" : " glossary word") : (res.mots.length > 1 ? " mots du lexique" : " mot du lexique")));
      statut.textContent = parts.join(" · ");
      var NB_PAGES = 6, NB_MOTS = 4, h = "";
      var blocPages = function () {
        var o = "";
        pages.slice(0, 40).forEach(function (g, k) {
          var s1 = g.sections[0];
          o += '<section class="rech-page' + (k >= NB_PAGES ? " rech-cache" : "") + '"><h3><a href="' + lien(g.p, s1.a, q) + '">' + esc(g.t) + '</a></h3><ul>';
          g.sections.slice(0, 6).forEach(function (s, i) {
            o += '<li' + (i >= 1 ? ' class="rech-cache"' : "") + '><a href="' + lien(g.p, s.a, q) + '">' +
              (s.s && s.s !== g.t ? '<b>' + surligner(s.s, res.termes) + "</b>" : "") +
              '<span>' + surligner(extrait(s.x, res.termes[0]), res.termes) + "</span></a></li>";
          });
          var autres = Math.min(g.sections.length, 6) - 1;
          o += "</ul>" + (autres > 0 ? '<button type="button" class="rech-tout" data-tout>' + (EN ? "+ " + autres + " other passage" + (autres > 1 ? "s" : "") + " on this page" : "+ " + autres + " autre" + (autres > 1 ? "s" : "") + " passage" + (autres > 1 ? "s" : "") + " dans cette page") + "</button>" : "") + "</section>";
        });
        if (pages.length > NB_PAGES) {
          var reste = Math.min(pages.length, 40) - NB_PAGES;
          o += '<button type="button" class="btn btn-ligne btn-petit rech-plus" data-plus-pages>' + (EN ? "Show " + reste + " more page" + (reste > 1 ? "s" : "") : "Voir " + reste + " autre" + (reste > 1 ? "s" : "") + " page" + (reste > 1 ? "s" : "")) + "</button>";
        }
        return o;
      };
      var blocMots = function () {
        if (!res.mots.length) return "";
        var o = '<section class="rech-page"><h3 class="rech-groupe">' + T.mots + ' <span>' + res.mots.length + '</span></h3><ul class="rech-mots">';
        res.mots.slice(0, 30).forEach(function (m, i) {
          o += '<li' + (i >= NB_MOTS ? ' class="rech-cache"' : "") + '><a href="lexique.html?q=' + encodeURIComponent(m.m) + '"><b>' + surligner(m.m, res.termes) + '</b> <span class="ay">' + (window.Ayneha && Ayneha.transcribe ? esc(Ayneha.transcribe(m.m).text) : "") + '</span><small>' + surligner(m.s, res.termes) + '</small></a></li>';
        });
        return o + "</ul>" + (res.mots.length > NB_MOTS ? '<button type="button" class="rech-tout" data-tout>' + T.tout + " (" + Math.min(30, res.mots.length) + ")</button>" : "") + "</section>";
      };
      /* un mot du lexique trouvé tel quel passe en premier ; sinon les pages d'abord */
      var motExact = res.mots.some(function (m) { return norm(m.m) === res.termes.join(" "); });
      h = motExact ? blocMots() + blocPages() : blocPages() + blocMots();
      zone.innerHTML = h;
    }).catch(function () { statut.textContent = EN ? "Search is not available right now." : "La recherche n'est pas disponible pour le moment."; });
  }

  var dernierFocus = null;
  function ouvrir() {
    if (!fen) construire();
    dernierFocus = document.activeElement;
    fen.hidden = false;
    document.documentElement.classList.add("rech-ouverte");
    charger().catch(function () {});
    afficher();
    setTimeout(function () { champ.focus(); champ.select(); }, 30);
  }
  function fermer() {
    if (!fen) return;
    fen.hidden = true;
    document.documentElement.classList.remove("rech-ouverte");
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }

  document.querySelectorAll("[data-rechercher]").forEach(function (b) { b.addEventListener("click", ouvrir); });
  document.addEventListener("keydown", function (e) {
    var cible = e.target, tape = cible && (cible.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName));
    if ((e.key === "/" && !tape) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); ouvrir(); }
  });
  window.AYNEHA_RECHERCHE = { ouvrir: ouvrir };

  /* ---------- Arrivée depuis un résultat : surligner toutes les occurrences sur la page ---------- */
  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { return; }
  var q = params.get("trouver");
  if (!q) return;
  var termes = norm(q).split(/\s+/).filter(function (t) { return t.length > 1; });
  var main = document.getElementById("contenu");
  if (!termes.length || !main) return;
  var marques = [];
  var marcheur = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: function (n) {
      var p = n.parentNode;
      if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|MARK)$/.test(p.nodeName) || p.closest(".ay, [hidden], dialog")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  var noeuds = [];
  while (marcheur.nextNode()) noeuds.push(marcheur.currentNode);
  DEBUT = noeuds.some(function (n) { var nn = norm(n.nodeValue); return termes.some(function (t) { return positions(nn, t, true).length; }); });
  noeuds.forEach(function (n) {
    var texte = n.nodeValue, nn = norm(texte), coupes = [];
    if (nn.length !== texte.length) return; /* caractères décomposés : on ne coupe pas au mauvais endroit */
    termes.forEach(function (t) { positions(nn, t, DEBUT).forEach(function (i) { coupes.push([i, i + t.length]); }); });
    if (!coupes.length) return;
    coupes.sort(function (a, b) { return a[0] - b[0]; });
    var frag = document.createDocumentFragment(), pos = 0;
    coupes.forEach(function (c) {
      if (c[0] < pos) return;
      frag.appendChild(document.createTextNode(texte.slice(pos, c[0])));
      var m = document.createElement("mark");
      m.className = "trouve";
      m.textContent = texte.slice(c[0], c[1]);
      frag.appendChild(m); marques.push(m);
      pos = c[1];
    });
    frag.appendChild(document.createTextNode(texte.slice(pos)));
    n.parentNode.replaceChild(frag, n);
  });
  if (!marques.length) return;
  var courant = 0;
  if (location.hash) {
    var cible = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (cible) {
      for (var i = 0; i < marques.length; i++) {
        if (cible.compareDocumentPosition(marques[i]) & Node.DOCUMENT_POSITION_FOLLOWING || cible.contains(marques[i])) { courant = i; break; }
      }
    }
  }
  var barre = document.createElement("div");
  barre.className = "trouve-barre";
  barre.setAttribute("role", "status");
  barre.innerHTML = '<span class="trouve-compte"></span>' +
    '<button type="button" data-d="-1" aria-label="' + T.prec + '">↑</button><button type="button" data-d="1" aria-label="' + T.suiv + '">↓</button>' +
    '<button type="button" data-rechercher aria-label="' + T.titre + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></button>' +
    '<button type="button" data-fin aria-label="' + T.fermer + '">✕</button>';
  document.body.appendChild(barre);
  function aller(i) {
    marques[courant].classList.remove("actif");
    courant = (i + marques.length) % marques.length;
    var m = marques[courant];
    m.classList.add("actif");
    var d = m.closest("details"); if (d) d.open = true;
    var r = m.closest(".replie"); if (r && r.deplier) r.deplier();
    m.scrollIntoView({ block: "center", behavior: "smooth" });
    barre.querySelector(".trouve-compte").textContent = (courant + 1) + " / " + marques.length + " · « " + q + " »";
  }
  barre.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-d")) aller(courant + (+b.getAttribute("data-d")));
    else if (b.hasAttribute("data-rechercher")) { ouvrir(); champ.value = q; afficher(); }
    else if (b.hasAttribute("data-fin")) {
      marques.forEach(function (m) { m.replaceWith(document.createTextNode(m.textContent)); });
      barre.remove();
    }
  });
  marques[courant].classList.add("actif");
  marques.forEach(function (m) { var r = m.closest(".replie"); if (r && r.deplier) r.deplier(); });
  setTimeout(function () { aller(courant); }, 150);
})();
