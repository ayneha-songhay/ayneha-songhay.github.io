/* AYNEHA - comportements communes à toutes les pages (menu, retour en haut).
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
   SPDX-License-Identifier: GPL-3.0-or-later */
(function () {
  "use strict";
  var bouton = document.querySelector(".menu-bouton");
  var nav = document.getElementById("nav");
  if (bouton && nav) {
    bouton.addEventListener("click", function () {
      var ouvert = nav.classList.toggle("ouvert");
      bouton.setAttribute("aria-expanded", ouvert ? "true" : "false");
      bouton.textContent = ouvert ? "Fermer" : "Menu";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("ouvert")) {
        nav.classList.remove("ouvert");
        bouton.setAttribute("aria-expanded", "false");
        bouton.textContent = "Menu";
        bouton.focus();
      }
    });
  }

  /* Menu groupé : un seul groupe ouvert à la fois ; un clic ailleurs ou Échap le referme (sur ordinateur). */
  var groupes = document.querySelectorAll(".nav-groupe");
  var large = function () { return window.matchMedia("(min-width: 1021px)").matches; };
  groupes.forEach(function (g) {
    g.addEventListener("toggle", function () {
      if (g.open && large()) groupes.forEach(function (x) { if (x !== g) x.open = false; });
    });
  });
  document.addEventListener("click", function (e) {
    if (!large()) return;
    groupes.forEach(function (g) { if (g.open && !g.contains(e.target)) g.open = false; });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") groupes.forEach(function (g) { if (g.open) { g.open = false; g.querySelector("summary").focus(); } });
  });
  /* Sur téléphone, le groupe de la page en cours est déjà ouvert dans le menu. */
  if (!large()) { var actif = document.querySelector(".nav-racine > li.actif > .nav-groupe"); if (actif) actif.open = true; }

  /* « Reprendre où vous en étiez » : le site retient la dernière page lue, sur cet appareil seulement. */
  try {
    var chemin = location.pathname.split("/").pop() || "index.html";
    var cleRep = "ayneha-derniere-" + (document.documentElement.lang || "fr").slice(0, 2);
    var rep = document.querySelector(".reprendre");
    if (rep) {
      var d = JSON.parse(localStorage.getItem(cleRep) || "null");
      if (d && d.u && d.t && Date.now() - d.j < 60 * 864e5) {
        var lienRep = rep.querySelector("a"); lienRep.href = d.u; lienRep.textContent = d.t; rep.hidden = false;
      }
    } else if (!/^(index|404|confidentialite|mentions-legales|google)/.test(chemin)) {
      var h1 = document.querySelector("main h1");
      var titre = (h1 ? h1.textContent : document.title.split(" - ")[0]).trim();
      if (titre) localStorage.setItem(cleRep, JSON.stringify({ u: chemin + location.hash, t: titre, j: Date.now() }));
    }
  } catch (e) { /* stockage indisponible : rien à retenir */ }

  /* Barre « Sur cette page » : la section en cours de lecture est mise en avant. */
  var barreS = document.querySelector(".sommaire-zone .pages-ancres");
  if (barreS) {
    var liensS = [];
    barreS.querySelectorAll("a[href^='#']").forEach(function (a) {
      var el = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
      if (el) liensS.push([a, el]);
    });
    var enCours = null, prevu = false;
    var majS = function () {
      prevu = false;
      var choisi = null;
      liensS.forEach(function (x) { if (x[1].getBoundingClientRect().top < window.innerHeight * 0.4) choisi = x[0]; });
      if (choisi === enCours) return;
      if (enCours) enCours.classList.remove("actif");
      enCours = choisi;
      if (choisi) {
        choisi.classList.add("actif");
        if (choisi.offsetLeft < barreS.scrollLeft || choisi.offsetLeft + choisi.offsetWidth > barreS.scrollLeft + barreS.clientWidth)
          barreS.scrollTo({ left: choisi.offsetLeft - 40, behavior: "smooth" });
      }
    };
    window.addEventListener("scroll", function () { if (!prevu) { prevu = true; requestAnimationFrame(majS); } }, { passive: true });
    majS();
  }

  /* Listes longues repliées : seuls les premiers éléments s'affichent, un bouton montre le reste.
     <ol data-replie="8"> ; la recherche du site déplie la liste si un mot trouvé s'y cache. */
  var EN_S = (document.documentElement.lang || "fr").indexOf("en") === 0;
  document.querySelectorAll("[data-replie]").forEach(function (liste) {
    var n = parseInt(liste.getAttribute("data-replie"), 10) || 6;
    var enfants = Array.prototype.slice.call(liste.children);
    if (enfants.length <= n + 2) return;
    liste.classList.add("replie");
    enfants.forEach(function (li, i) { if (i >= n) li.classList.add("replie-cache"); });
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn btn-ligne btn-petit replie-bouton";
    var reste = enfants.length - n;
    b.textContent = EN_S ? "Show the other " + reste : "Voir les " + reste + " autres";
    b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", function () { liste.deplier(); b.focus(); });
    liste.deplier = function () { liste.classList.remove("replie"); b.remove(); };
    liste.insertAdjacentElement("afterend", b);
    if (location.hash && liste.querySelector(location.hash.replace(/[^#\w-]/g, ""))) liste.deplier();
  });

  /* Boutons « Copier » (citations de la page Presse...) */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copier]");
    if (!b || !navigator.clipboard) return;
    var avant = b.textContent;
    navigator.clipboard.writeText(b.getAttribute("data-copier")).then(function () {
      b.textContent = EN_S ? "Copied ✓" : "Copié ✓"; b.classList.add("copie");
      setTimeout(function () { b.textContent = avant; b.classList.remove("copie"); }, 1800);
    });
  });

  var haut = document.querySelector(".haut-page");
  if (haut) {
    var maj = function () { haut.classList.toggle("visible", window.scrollY > 600); };
    window.addEventListener("scroll", maj, { passive: true });
    haut.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
    maj();
  }

  /* Compteurs de téléchargements : lus dans assets/data/telechargements.json
     (fichier du site, mis à jour chaque jour à partir des chiffres de GitHub).
     Aucun service tiers n'est contacté à l'affichage de la page. */
  var cibles = document.querySelectorAll("[data-compteur], [data-app], [data-total-telechargements], [data-livre], [data-compteur-outil]");
  if (cibles.length && window.fetch) {
    var en = (document.documentElement.lang || "fr").indexOf("en") === 0;
    var nombre = function (n) { return n.toLocaleString(en ? "en" : "fr-FR"); };
    var src = (document.currentScript && document.currentScript.src) || "";
    var base = src.indexOf("assets/js/site.js") > -1 ? src.split("assets/js/site.js")[0] : "";
    fetch(base + "assets/data/telechargements.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.applications) { return; }
        Array.prototype.forEach.call(document.querySelectorAll("[data-app]"), function (b) {
          var a = d.applications[b.getAttribute("data-app")];
          if (a && a.lien && a.version === b.getAttribute("data-version")) {
            b.href = a.lien;
            b.removeAttribute("download");
          }
        });
        Array.prototype.forEach.call(document.querySelectorAll("[data-compteur]"), function (el) {
          var a = d.applications[el.getAttribute("data-compteur")];
          if (!a || !a.total) { return; }
          el.textContent = en
            ? "Downloaded " + nombre(a.total) + (a.total > 1 ? " times" : " time")
            : "Téléchargée " + nombre(a.total) + " fois";
          el.hidden = false;
        });
        /* Livres et documents : le lien passe par la release GitHub (téléchargement compté)
           seulement si elle contient exactement le même fichier que le site. */
        var livres = d.livres || {};
        Array.prototype.forEach.call(document.querySelectorAll("[data-livre]"), function (b) {
          for (var id in livres) {
            var f = (livres[id].fichiers || {})[b.getAttribute("data-livre")];
            if (f && f.lien && f.sha256 && f.sha256 === b.getAttribute("data-empreinte")) {
              b.href = f.lien;
              b.removeAttribute("download");
            }
          }
        });
        Array.prototype.forEach.call(document.querySelectorAll("[data-compteur-livre]"), function (el) {
          var a = livres[el.getAttribute("data-compteur-livre")];
          if (!a || !a.total) { return; }
          el.textContent = en
            ? "Downloaded " + nombre(a.total) + (a.total > 1 ? " times" : " time")
            : el.getAttribute("data-mot") + " " + nombre(a.total) + " fois";
          el.hidden = false;
        });
        Array.prototype.forEach.call(document.querySelectorAll("[data-compteur-outil]"), function (el) {
          var n = (d.outils || {})[el.getAttribute("data-compteur-outil")];
          if (!n) { return; }
          el.textContent = en
            ? "Opened " + nombre(n) + (n > 1 ? " times" : " time")
            : el.getAttribute("data-mot") + " " + nombre(n) + " fois";
          el.hidden = false;
        });
        Array.prototype.forEach.call(document.querySelectorAll("[data-total-telechargements]"), function (el) {
          if (!d.total) { return; }
          var n = el.querySelector("[data-total]");
          if (n) { n.textContent = nombre(d.total); }
          var m = el.querySelector("[data-maj]");
          if (m && d.maj) {
            var p = d.maj.split("-");
            m.textContent = en ? d.maj : p[2] + "/" + p[1] + "/" + p[0];
          }
          el.hidden = false;
        });
      })
      .catch(function () {});
  }

  /* Copie dans le presse-papiers avec repli pour les anciens navigateurs. */
  window.aynehaCopier = function (texte) {
    function repli() { return new Promise(function (ok, ko) {
      var t = document.createElement("textarea");
      t.value = texte; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      try { document.execCommand("copy") ? ok() : ko(); } catch (e) { ko(e); }
      document.body.removeChild(t);
    }); }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texte).catch(repli);
    }
    return repli();
  };

  // Étiquettes « Nouveau » (30 jours) et « Mise à jour X.Y.Z » (14 jours) : retirées après leur date de fin,
  // même si le site n'a pas été reconstruit depuis.
  var aujourdhui = new Date().toISOString().slice(0, 10);
  Array.prototype.forEach.call(document.querySelectorAll(".etiquette[data-fin]"), function (e) {
    if (aujourdhui >= e.getAttribute("data-fin")) e.remove();
  });
})();

/* Aperçu des livres : vignette ou bouton « Feuilleter » -> fenêtre avec quelques pages du PDF. */
(function () {
  "use strict";
  var en = (document.documentElement.lang || "fr").indexOf("en") === 0;
  var T = en ? { page: "Page", sur: "of", fermer: "Close", prec: "Previous page", suiv: "Next page", tel: "The full book is in the PDF." }
             : { page: "Page", sur: "sur", fermer: "Fermer", prec: "Page précédente", suiv: "Page suivante", tel: "Le livre complet est dans le PDF." };
  var boite = null, pages = [], i = 0, img, compte, titre;
  function creer() {
    boite = document.createElement("div");
    boite.className = "apercu-fond";
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");
    boite.innerHTML = '<div class="apercu-boite"><div class="apercu-haut"><b class="apercu-titre"></b>' +
      '<button type="button" class="apercu-fermer" aria-label="' + T.fermer + '">×</button></div>' +
      '<div class="apercu-scene"><button type="button" class="apercu-fl apercu-prec" aria-label="' + T.prec + '">‹</button>' +
      '<img class="apercu-img" alt=""><button type="button" class="apercu-fl apercu-suiv" aria-label="' + T.suiv + '">›</button></div>' +
      '<div class="apercu-bas"><span class="apercu-compte"></span> · <span>' + T.tel + '</span></div></div>';
    document.body.appendChild(boite);
    img = boite.querySelector(".apercu-img"); compte = boite.querySelector(".apercu-compte"); titre = boite.querySelector(".apercu-titre");
    boite.addEventListener("click", function (e) { if (e.target === boite) fermer(); });
    boite.querySelector(".apercu-fermer").addEventListener("click", fermer);
    boite.querySelector(".apercu-prec").addEventListener("click", function () { aller(i - 1); });
    boite.querySelector(".apercu-suiv").addEventListener("click", function () { aller(i + 1); });
    var x0 = null;
    img.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    img.addEventListener("touchend", function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) aller(i + (d < 0 ? 1 : -1)); x0 = null; });
    document.addEventListener("keydown", function (e) {
      if (boite.hidden) return;
      if (e.key === "Escape") fermer(); else if (e.key === "ArrowRight") aller(i + 1); else if (e.key === "ArrowLeft") aller(i - 1);
    });
  }
  function aller(n) {
    if (n < 0 || n >= pages.length) return;
    i = n; img.src = pages[i];
    compte.textContent = T.page + " " + (i + 1) + " " + T.sur + " " + pages.length;
    boite.querySelector(".apercu-prec").disabled = i === 0;
    boite.querySelector(".apercu-suiv").disabled = i === pages.length - 1;
  }
  function ouvrir(el) {
    try { pages = JSON.parse(el.getAttribute("data-apercu")); } catch (e) { return; }
    if (!boite) creer();
    titre.textContent = el.getAttribute("data-apercu-titre") || "";
    boite.hidden = false; document.body.classList.add("apercu-ouvert");
    aller(0); boite.querySelector(".apercu-fermer").focus();
  }
  function fermer() { boite.hidden = true; document.body.classList.remove("apercu-ouvert"); }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-apercu]");
    if (el) { e.preventDefault(); ouvrir(el); }
  });
})();
