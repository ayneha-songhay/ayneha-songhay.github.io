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

  /* Date de la visite précédente (gardée sur cet appareil seulement), pour « Nouveau depuis votre dernière visite » */
  var visitePrec = "";
  try {
    if (!sessionStorage.getItem("ayneha-session")) {
      sessionStorage.setItem("ayneha-prec", localStorage.getItem("ayneha-visite") || "");
      sessionStorage.setItem("ayneha-session", "1");
      localStorage.setItem("ayneha-visite", new Date().toISOString().slice(0, 10));
    }
    visitePrec = sessionStorage.getItem("ayneha-prec") || "";
  } catch (e) { /* stockage indisponible */ }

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

  /* ---------- Application web (PWA) ---------- */
  var baseSite = (function () {
    var sc = document.querySelector('script[src*="assets/js/site.js"]');
    return sc ? sc.getAttribute("src").split("assets/js/site.js")[0] : "";
  })();
  var enLigneSecure = location.protocol === "https:" || location.hostname === "localhost";
  function toast(texte, action, fn) {
    var t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status");
    t.innerHTML = "<span></span>";
    t.firstChild.textContent = texte;
    if (action) {
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn-petit"; b.textContent = action;
      b.addEventListener("click", function () { fn(); t.remove(); }); t.appendChild(b);
    }
    var x = document.createElement("button"); x.type = "button"; x.className = "toast-fermer"; x.setAttribute("aria-label", EN_S ? "Close" : "Fermer"); x.textContent = "✕";
    x.addEventListener("click", function () { t.remove(); }); t.appendChild(x);
    document.body.appendChild(t);
    return t;
  }
  if ("serviceWorker" in navigator && enLigneSecure) {
    navigator.serviceWorker.register(baseSite + "sw.js", { scope: baseSite || "./" }).then(function (reg) {
      var proposer = function (w) {
        toast(EN_S ? "A new version of the site is available." : "Une nouvelle version du site est disponible.",
              EN_S ? "Refresh" : "Actualiser", function () { w.postMessage({ type: "activer" }); });
      };
      if (reg.waiting && navigator.serviceWorker.controller) proposer(reg.waiting);
      reg.addEventListener("updatefound", function () {
        var w = reg.installing;
        if (w) w.addEventListener("statechange", function () { if (w.state === "installed" && navigator.serviceWorker.controller) proposer(w); });
      });
    }).catch(function () { /* pas de mode hors ligne */ });
    var rechargé = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (!rechargé) { rechargé = true; location.reload(); } });
  }

  /* Carte « Installer AYNEHA » (accueil) : bouton d'installation, ou mode d'emploi sur iPhone */
  var carteInst = document.querySelector(".installer");
  var autonome = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  var invite = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); invite = e;
    if (carteInst && !autonome) { carteInst.hidden = false; carteInst.querySelector("[data-installer]").hidden = false; }
  });
  if (carteInst) {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
    if (ios && !autonome) { carteInst.hidden = false; carteInst.querySelector(".installer-ios").hidden = false; }
    var bInst = carteInst.querySelector("[data-installer]");
    if (bInst) bInst.addEventListener("click", function () {
      if (!invite) return;
      invite.prompt();
      invite.userChoice.then(function () { invite = null; carteInst.hidden = true; });
    });
    /* « Tout enregistrer » : tout le site sur l'appareil, pour l'utiliser sans connexion */
    var bTout = carteInst.querySelector("[data-tout-enregistrer]");
    if (bTout && "serviceWorker" in navigator && enLigneSecure && window.MessageChannel) {
      carteInst.hidden = false;
      bTout.hidden = false;
      bTout.addEventListener("click", function () {
        bTout.disabled = true;
        fetch(baseSite + "manifest.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (m) {
          var fichiers = m.files.filter(function (f) { return !/^(dico|editeur)\//.test(f); }).map(function (f) { return baseSite + f; });
          return navigator.serviceWorker.ready.then(function (reg) {
            var canal = new MessageChannel();
            canal.port1.onmessage = function (ev) {
              var d = ev.data || {};
              if (d.fini) { bTout.textContent = EN_S ? "Saved ✓ The whole site works offline" : "Enregistré ✓ Tout le site marche sans connexion"; try { localStorage.setItem("ayneha-tout", "1"); } catch (e) {} }
              else bTout.textContent = (EN_S ? "Saving… " : "Enregistrement… ") + Math.round(100 * d.fait / d.total) + " %";
            };
            reg.active.postMessage({ type: "tout-enregistrer", fichiers: fichiers }, [canal.port2]);
          });
        }).catch(function () { bTout.disabled = false; });
      });
      try { if (localStorage.getItem("ayneha-tout")) bTout.textContent = EN_S ? "Update the offline copy" : "Mettre à jour la copie hors connexion"; } catch (e) {}
    }
  }

  /* Tout le site hors connexion dès la première visite : une fois le site ouvert, toutes les pages,
     les outils et ce qu'il faut pour les afficher (styles, scripts, polices, données) sont gardés sur
     l'appareil, en arrière-plan, images comprises. Seuls les fichiers à télécharger (applications, livres,
     police) restent en ligne. Le site se télécharge ainsi une bonne fois (environ 6 Mo), ce qui
     économise les données ensuite ; seuls les fichiers modifiés sont repris quand le site change de version. */
  if ("serviceWorker" in navigator && window.fetch && (location.protocol === "https:" || location.hostname === "localhost")) {
    {
      var srcA = (document.currentScript && document.currentScript.src) || "";
      var baseA = srcA.indexOf("assets/js/site.js") > -1 ? srcA.split("assets/js/site.js")[0] : "";
      var lancerCopie = function () {
        fetch(baseA + "manifest.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (m) {
          var cle = "ayneha-copie-auto";
          try { if (localStorage.getItem(cle) === String(m.version)) return; } catch (e) {}
          var fichiers = m.files.filter(function (f) {
            return !/^(dico|editeur)\//.test(f) && !/^assets\/telechargements\//.test(f) && !/\.(mp4|apk|pdf|zip)$/i.test(f);
          }).map(function (f) { return baseA + f; });
          return navigator.serviceWorker.ready.then(function (reg) {
            if (!reg.active || !window.MessageChannel) return;
            var canal = new MessageChannel();
            canal.port1.onmessage = function (ev) { if (ev.data && ev.data.fini) { try { localStorage.setItem(cle, String(m.version)); } catch (e) {} } };
            reg.active.postMessage({ type: "tout-enregistrer", fichiers: fichiers }, [canal.port2]);
          }).then(function () {
            /* AYNEHA Dico et AYNEHA Web Editor ont leur propre copie hors connexion : on l'installe aussi,
               pour qu'ils s'ouvrent sans connexion même si on ne les a jamais ouverts */
            ["dico/", "editeur/"].forEach(function (dossier) {
              navigator.serviceWorker.register(baseA + dossier + "sw.js", { scope: baseA + dossier }).catch(function () {});
            });
          });
        }).catch(function () { /* hors connexion : on réessaiera à la prochaine visite */ });
      };
      /* après l'affichage de la page, pour ne pas la ralentir */
      window.addEventListener("load", function () { setTimeout(lancerCopie, 4000); });
    }
  }

  /* Page « hors connexion » : la liste des pages gardées sur l'appareil */
  var listeHL = document.getElementById("hors-ligne-liste");
  if (listeHL && window.caches) {
    caches.keys().then(function (cles) {
      return Promise.all(cles.filter(function (k) { return k.indexOf("ayneha-") === 0; }).map(function (k) {
        return caches.open(k).then(function (c) { return c.keys(); });
      }));
    }).then(function (listes) {
      var vus = {}, h = "";
      [].concat.apply([], listes).forEach(function (r) {
        var u = new URL(r.url);
        if (!/\.html$/.test(u.pathname) || /hors-ligne|404/.test(u.pathname) || vus[u.pathname]) return;
        vus[u.pathname] = 1;
        var nom = decodeURIComponent(u.pathname.split("/").pop().replace(".html", "")).replace(/-/g, " ");
        h += '<li><a href="' + u.pathname + '">' + (u.pathname.indexOf("/en/") > -1 ? "EN · " : "") + nom + "</a></li>";
      });
      if (h) listeHL.innerHTML = h;
    }).catch(function () {});
  }

  /* Raccourci « Rechercher » de l'application installée (index.html?rechercher=1) */
  if (/[?&]rechercher=1/.test(location.search)) setTimeout(function () { if (window.AYNEHA_RECHERCHE) window.AYNEHA_RECHERCHE.ouvrir(); }, 200);

  /* Lettre et mot du jour (accueil) : le même pour tout le monde, il change chaque jour. */
  var duJour = document.querySelector(".du-jour");
  if (duJour && window.fetch) {
    fetch(baseSite + "assets/data/du-jour.json").then(function (r) { return r.json(); }).then(function (d) {
      var maintenant = new Date(), debut = new Date(maintenant.getFullYear(), 0, 0);
      var jour = Math.floor((maintenant - debut) / 864e5);
      var L = d.lettres[jour % d.lettres.length], M = d.mots[jour % d.mots.length];
      var cl = duJour.querySelector("[data-jour-lettre]"), cm = duJour.querySelector("[data-jour-mot]");
      cl.href = "alphabet.html#lettre-" + L.id;
      cl.querySelector(".jour-glyphe").textContent = L.g;
      cl.querySelector(".jour-glyphe").setAttribute("aria-label", L.nom);
      cl.querySelector("strong").textContent = L.nom;
      cl.querySelector("small").textContent = EN_S ? L.son_en : L.son;
      cm.href = "lexique.html?q=" + encodeURIComponent(M.l);
      var g = cm.querySelector(".jour-glyphe");
      g.textContent = window.Ayneha ? window.Ayneha.transcribe(M.l).text : "";
      g.setAttribute("aria-label", M.l);
      cm.querySelector("strong").textContent = M.l;
      cm.querySelector("small").textContent = EN_S ? M.en : M.fr;
      duJour.hidden = false;
      var boiteN = document.querySelector(".nouveautes");
      if (boiteN && visitePrec && d.nouveautes) {
        var neufs = d.nouveautes.filter(function (x) { return x.d > visitePrec; }).slice(0, 5);
        if (neufs.length) {
          var ul = boiteN.querySelector("ul");
          neufs.forEach(function (x) {
            var li = document.createElement("li"), a = document.createElement("a");
            a.href = x.u; a.textContent = EN_S ? x.en : x.fr; li.appendChild(a); ul.appendChild(li);
          });
          boiteN.hidden = false;
        }
      }
    }).catch(function () { /* sans données : la carte reste cachée */ });
  }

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

/* L'année en cours, toute seule (décision de Maïgus, 30 déc. 2026) : les exemples de nombres prennent
   l'année du jour, et le bas de page devient « © 2026-<année> » dès le 1er janvier 2027.
   Les dates des faits (création le 2 août 2026, frise, livres) ne changent pas. */
(function () {
  "use strict";
  var a = new Date().getFullYear();
  /* essai : page.html?annee=2027 montre la page comme elle sera cette année-là */
  var m = /[?&]annee=(\d{4})/.exec(location.search); if (m) a = +m[1];
  var t = String(a); window.AYNEHA_ANNEE = a;
  var CH = [0x10ff7c, 0x10ff7d, 0x10ff7e, 0x10ff7f, 0x10ff80, 0x10ff81, 0x10ff82, 0x10ff83, 0x10ff84, 0x10ff85];
  function q(s, f) { var l = document.querySelectorAll(s); for (var i = 0; i < l.length; i++) f(l[i]); }
  if (a > 2026) q("[data-annee-fin]", function (e) { e.textContent = "-" + t; });
  if (a === 2026) return;
  q("[data-annee]", function (e) { e.textContent = t; });
  q("[data-annee-millier]", function (e) { e.textContent = t.charAt(0); });
  q("[data-annee-unite]", function (e) { e.textContent = t.charAt(t.length - 1); });
  q(".annee-ay", function (e) { e.textContent = t.split("").map(function (c) { return String.fromCodePoint(CH[+c]); }).join(""); e.setAttribute("aria-label", t); });
  q("[data-annee-ph]", function (e) { e.placeholder = e.getAttribute("data-annee-ph").replace("{a}", t); });
})();
