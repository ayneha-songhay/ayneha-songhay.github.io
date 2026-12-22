/* AYNEHA Dico - dictionnaire AYNEHA / français / anglais, hors ligne.
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
   SPDX-License-Identifier: GPL-3.0-or-later
   La recherche reconnaît toute seule l'écriture tapée : AYNEHA, ou lettres latines (français, anglais). */
(function () {
  "use strict";
  var A = window.Ayneha, D = window.AYNEHA_DICO;
  if (!A || !D) return;

  var TEXTES = {
    fr: {
      titre: "Dictionnaire AYNEHA",
      compte: function (n, t) { return n.toLocaleString("fr-FR") + " mots - AYNEHA, français, anglais - " + t + " thèmes - fonctionne sans Internet"; },
      aide: "Écrivez en AYNEHA, en français ou en anglais : le Dico reconnaît l'écriture tout seul.",
      chercher: "Chercher un mot...",
      clavierAy: "Clavier AYNEHA", fermer: "Fermer le clavier",
      francais: "Français", anglais: "Anglais",
      copier: "Copier le mot AYNEHA", partager: "Partager", plus: "Voir plus de mots",
      tous: "Tous", rien: "Aucun mot trouvé.",
      copie: "Mot AYNEHA copié.", lienCopie: "Lien du mot copié.", echec: "La copie a échoué.",
      resultats: function (n) { return n + (n > 1 ? " mots" : " mot"); },
      apropos: "À propos du Dico",
      aproposTexte: "<p>AYNEHA Dico compte {mots} mots en AYNEHA, chacun traduit en français et en anglais, rangés en {themes} thèmes. La recherche marche dans les deux sens : AYNEHA vers français et anglais, français et anglais vers AYNEHA.</p>" +
        "<p>Police : Ayneha Pro (SIL OFL 1.1). Code sous licence GNU GPL v3.0.</p>" +
        "<p>Rien de ce que vous tapez ne quitte votre appareil : pas de compte, pas de traceur, pas de publicité.</p>"
    },
    en: {
      titre: "AYNEHA Dictionary",
      compte: function (n, t) { return n.toLocaleString("en-GB") + " words - AYNEHA, French, English - " + t + " themes - works offline"; },
      aide: "Type in AYNEHA, French or English: the Dico recognises the script by itself.",
      chercher: "Search for a word...",
      clavierAy: "AYNEHA keyboard", fermer: "Close the keyboard",
      francais: "French", anglais: "English",
      copier: "Copy the AYNEHA word", partager: "Share", plus: "Show more words",
      tous: "All", rien: "No word found.",
      copie: "AYNEHA word copied.", lienCopie: "Link to the word copied.", echec: "Copying failed.",
      resultats: function (n) { return n + (n > 1 ? " words" : " word"); },
      apropos: "About the Dico",
      aproposTexte: "<p>AYNEHA Dico holds {mots} words in AYNEHA, each translated into French and English, sorted into {themes} themes. Search works both ways: AYNEHA to French and English, French and English to AYNEHA.</p>" +
        "<p>Font: Ayneha Pro (SIL OFL 1.1). Code under the GNU GPL v3.0.</p>" +
        "<p>Nothing you type leaves your device: no account, no tracker, no advertising.</p>"
    }
  };

  var PAR_PAGE = 60;
  var langue = choisirLangue();
  var themeActif = "", vus = PAR_PAGE, resultats = [], viaAutre = {}, indexProposition = -1, ficheMot = null;

  var $ = function (id) { return document.getElementById(id); };
  var champ = $("champ"), propositions = $("propositions"), liste = $("liste"), etat = $("etat");

  /* ---------- Préparation des mots ---------- */
  function sansAccents(t) {
    return (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’ʼ]/g, "'").toLowerCase().trim();
  }
  var SEP_AY = /[\s,;\/()\[\]\u2E2E?!.\u{10FFDC}]+/u;
  var SEP_LAT = /\s*[,;\/()]\s*|\s+-\s+/;

  var THEMES = {};
  D.themes.forEach(function (t) { THEMES[t.id] = t; });

  var vusCle = {};
  var MOTS = D.mots.map(function (m, i) {
    var ay = A.transcribe(m.l).text;
    var base = sansAccents(m.fr).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "mot";
    var cle = m.cat + "-" + base;
    if (vusCle[cle]) { vusCle[cle]++; cle += "-" + vusCle[cle]; } else { vusCle[cle] = 1; }
    return {
      n: i, cle: cle, cat: m.cat, fr: m.fr, en: m.en, ay: ay,
      ayParts: ay.split(SEP_AY).filter(Boolean),
      frN: sansAccents(m.fr), enN: sansAccents(m.en),
      frParts: sansAccents(m.fr).split(SEP_LAT).filter(Boolean),
      enParts: sansAccents(m.en).split(SEP_LAT).filter(Boolean)
    };
  });

  /* ---------- Reconnaissance de l'écriture ---------- */
  function ecriture(q) {
    for (var i = 0; i < q.length; i++) {
      var c = q.codePointAt(i);
      if (c >= 0x10FF7C && c <= 0x10FFDD) return "ay";
      if (c > 0xFFFF) i++;
    }
    return "lat";
  }

  /* ---------- Recherche ---------- */
  function noteParties(q, entier, parties) {
    if (!q || !entier) return 99;
    if (entier === q) return 0;
    var meilleur = 99;
    parties.forEach(function (p) {
      if (p === q) meilleur = Math.min(meilleur, 0.5);
      else if (p.indexOf(q) === 0) meilleur = Math.min(meilleur, 1);
    });
    if (meilleur < 99) return meilleur;
    if (entier.indexOf(q) === 0) return 1;
    var mots = entier.split(/[\s'-]+/);
    for (var i = 0; i < mots.length; i++) if (mots[i].indexOf(q) === 0) return 2;
    if (entier.indexOf(q) >= 0) return 3;
    return 99;
  }
  function chercher(brut) {
    var q = brut.trim(), type = ecriture(q), res = [];
    MOTS.forEach(function (m) {
      if (themeActif && m.cat !== themeActif) return;
      var note = 0, longueur = 0, par = "";
      if (q) {
        if (type === "ay") {
          note = noteParties(q.replace(/\s+/g, " "), m.ay, m.ayParts); longueur = m.ay.length;
        } else {
          var qn = sansAccents(q);
          var a = noteParties(qn, m.frN, m.frParts), b = noteParties(qn, m.enN, m.enParts);
          // la langue de l'interface passe en premier à égalité
          if (langue === "en") a += 0.1; else b += 0.1;
          if (a <= b) { note = a; longueur = m.frN.length; par = "fr"; } else { note = b; longueur = m.enN.length; par = "en"; }
        }
        if (note >= 99) return;
      }
      res.push({ m: m, note: note, longueur: longueur, par: par });
    });
    res.sort(function (x, y) { return x.note - y.note || x.longueur - y.longueur || x.m.n - y.m.n; });
    var autre = langue === "en" ? "fr" : "en";
    return { liste: res.map(function (r) { return r.m; }), autreLangue: res.filter(function (r) { return r.par === autre; }).map(function (r) { return r.m.n; }), type: type, q: q };
  }

  /* ---------- Affichage ---------- */
  function t(cle) { return TEXTES[langue][cle]; }
  function sens(m) { return langue === "en" ? m.en : m.fr; }
  /* Mot trouvé par l'autre langue (ex. « lung » tapé en français) : on montre les deux sens. */
  function sensTrouve(m) { return viaAutre[m.n] ? sens(m) + " · " + (langue === "en" ? m.fr : m.en) : sens(m); }
  function elAy(texte, classe) {
    var s = document.createElement("span");
    s.className = "ay" + (classe ? " " + classe : "");
    s.textContent = texte;
    return s;
  }

  function mettreAJour() {
    var r = chercher(champ.value);
    resultats = r.liste;
    viaAutre = {};
    r.autreLangue.forEach(function (n) { viaAutre[n] = true; });
    champ.classList.toggle("saisie-ay", r.type === "ay");
    etat.textContent = r.q && !resultats.length ? t("rien") : "";
    afficherPropositions(r.q ? resultats.slice(0, 8) : []);
    vus = PAR_PAGE;
    afficherListe();
  }

  function afficherPropositions(mots) {
    propositions.innerHTML = "";
    indexProposition = -1;
    if (!mots.length || document.activeElement !== champ && !clavierOuvert()) { propositions.hidden = true; return; }
    mots.forEach(function (m, i) {
      var li = document.createElement("li");
      li.setAttribute("role", "option");
      li.id = "prop-" + i;
      var s = document.createElement("span"); s.textContent = sensTrouve(m);
      li.appendChild(s); li.appendChild(elAy(m.ay));
      li.addEventListener("pointerdown", function (e) { e.preventDefault(); });
      li.addEventListener("click", function () { ouvrirFiche(m, true); });
      propositions.appendChild(li);
    });
    propositions.hidden = false;
  }
  function marquerProposition(i) {
    var items = propositions.querySelectorAll("li");
    if (!items.length) return;
    indexProposition = (i + items.length) % items.length;
    items.forEach(function (li, k) { li.classList.toggle("actif", k === indexProposition); });
    champ.setAttribute("aria-activedescendant", items[indexProposition].id);
  }

  function afficherListe() {
    liste.innerHTML = "";
    var morceau = resultats.slice(0, vus);
    if (!morceau.length) {
      var v = document.createElement("li"); v.className = "vide-liste"; v.textContent = t("rien");
      v.style.cursor = "default"; liste.appendChild(v);
    }
    morceau.forEach(function (m) {
      var li = document.createElement("li");
      li.appendChild(elAy(m.ay));
      var s = document.createElement("span"); s.className = "sens"; s.textContent = sensTrouve(m);
      li.appendChild(s);
      li.addEventListener("click", function () { ouvrirFiche(m, true); });
      liste.appendChild(li);
    });
    $("plus").hidden = resultats.length <= vus;
  }

  function ouvrirFiche(m, defiler) {
    ficheMot = m;
    propositions.hidden = true;
    var th = THEMES[m.cat];
    $("fiche-theme").textContent = th ? (langue === "en" ? th.en : th.fr) : "";
    $("fiche-mot").textContent = m.ay;
    $("fiche-fr").textContent = m.fr;
    $("fiche-en").textContent = m.en;
    $("fiche").hidden = false;
    try { history.replaceState(null, "", "#" + m.cle); } catch (e) { /* aperçu local */ }
    if (defiler) $("fiche").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function dessinerThemes() {
    var zone = $("themes");
    zone.innerHTML = "";
    var ids = [""].concat(D.themes.filter(function (th) { return MOTS.some(function (m) { return m.cat === th.id; }); }).map(function (th) { return th.id; }));
    ids.forEach(function (id) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = id ? (langue === "en" ? THEMES[id].en : THEMES[id].fr) : t("tous");
      b.setAttribute("aria-pressed", String(id === themeActif));
      b.addEventListener("click", function () {
        themeActif = id;
        zone.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        mettreAJour();
      });
      zone.appendChild(b);
    });
  }

  /* ---------- Langue de l'interface ---------- */
  function choisirLangue() {
    var p = new URLSearchParams(location.search).get("lang");
    if (p === "fr" || p === "en") return p;
    try { var s = localStorage.getItem("ayneha-dico-langue"); if (s === "fr" || s === "en") return s; } catch (e) { /* stockage indisponible */ }
    return "fr";
  }
  function appliquerLangue() {
    document.documentElement.lang = langue;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.getAttribute("data-t")); });
    document.querySelectorAll("[data-tp]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-tp")); });
    var nbThemes = D.themes.filter(function (th) { return MOTS.some(function (m) { return m.cat === th.id; }); }).length;
    var nbMots = MOTS.length.toLocaleString(langue === "en" ? "en-GB" : "fr-FR");
    document.querySelectorAll("[data-html]").forEach(function (el) {
      el.innerHTML = t(el.getAttribute("data-html")).replace("{mots}", nbMots).replace("{themes}", nbThemes);
    });
    document.querySelectorAll("[data-langue]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-langue") === langue)); });
    document.querySelector(".fiche tr:first-child td").textContent = t("francais");
    document.querySelector(".fiche tr:nth-child(2) td").textContent = t("anglais");
    $("compte").textContent = t("compte")(MOTS.length, nbThemes);
    document.title = langue === "en" ? "AYNEHA Dico - dictionary" : "AYNEHA Dico - dictionnaire";
    dessinerThemes();
    mettreAJour();
    if (ficheMot) ouvrirFiche(ficheMot, false);
  }
  document.querySelectorAll("[data-langue]").forEach(function (b) {
    b.addEventListener("click", function () {
      langue = b.getAttribute("data-langue");
      try { localStorage.setItem("ayneha-dico-langue", langue); } catch (e) { /* stockage indisponible */ }
      appliquerLangue();
    });
  });

  /* ---------- Claviers à l'écran ---------- */
  var clavierAy = null, ouvert = "";
  function clavierOuvert() { return !!ouvert; }
  function ouvrirClavier(type) {
    ouvert = type;
    if (type === "ay" && !clavierAy) clavierAy = new window.AynehaKeyboard($("clavier-ay"), champ);
    $("clavier-ay").hidden = type !== "ay";
    document.querySelectorAll("[data-clavier]").forEach(function (b) {
      var c = b.getAttribute("data-clavier");
      if (c) b.setAttribute("aria-pressed", String(c === type));
      else b.hidden = !type;
    });
    // Clavier à l'écran ouvert : le clavier du téléphone ne s'ouvre pas en plus.
    if (type) champ.setAttribute("inputmode", "none"); else champ.removeAttribute("inputmode");
    // Clavier ouvert : les propositions passent sous le clavier, pour ne jamais cacher les touches.
    if (type) { var apres = $("clavier-ay"); apres.parentNode.insertBefore(propositions, apres.nextSibling); propositions.classList.add("en-flux"); }
    else { document.querySelector(".recherche").appendChild(propositions); propositions.classList.remove("en-flux"); }
    if (!type) propositions.hidden = true;
  }
  document.querySelectorAll("[data-clavier]").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = b.getAttribute("data-clavier");
      ouvrirClavier(c && c !== ouvert ? c : "");
      if (c) champ.focus();
    });
  });

  /* ---------- Champ de recherche ---------- */
  champ.addEventListener("input", function () { $("vider").hidden = !champ.value; mettreAJour(); });
  $("vider").addEventListener("click", function () {
    champ.value = ""; $("vider").hidden = true; mettreAJour();
    if (!clavierOuvert()) champ.focus();
  });
  champ.addEventListener("focus", function () { if (champ.value.trim()) afficherPropositions(resultats.slice(0, 8)); });
  champ.addEventListener("blur", function () { setTimeout(function () { if (!clavierOuvert()) propositions.hidden = true; }, 150); });
  champ.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); marquerProposition(indexProposition + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); marquerProposition(indexProposition - 1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      var m = resultats[indexProposition >= 0 ? indexProposition : 0];
      if (m && champ.value.trim()) ouvrirFiche(m, true);
    } else if (e.key === "Escape") { propositions.hidden = true; }
  });
  document.addEventListener("pointerdown", function (e) {
    if (!e.target.closest(".recherche, .clavier, .claviers, #propositions")) propositions.hidden = true;
  });
  $("plus").addEventListener("click", function () { vus += PAR_PAGE; afficherListe(); });

  /* ---------- Copier et partager ---------- */
  function copier(texte) {
    function repli() {
      return new Promise(function (ok, ko) {
        var z = document.createElement("textarea");
        z.value = texte; z.setAttribute("readonly", ""); z.style.position = "fixed"; z.style.opacity = "0";
        document.body.appendChild(z); z.select();
        try { if (document.execCommand("copy")) ok(); else ko(); } catch (e) { ko(e); }
        document.body.removeChild(z);
      });
    }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texte).catch(repli);
    return repli();
  }
  function message(txt) {
    etat.textContent = txt;
    setTimeout(function () { if (etat.textContent === txt) etat.textContent = ""; }, 3000);
  }
  $("copier").addEventListener("click", function () {
    if (!ficheMot) return;
    var txt = A.forPaste ? A.forPaste(ficheMot.ay) : ficheMot.ay;
    copier(txt).then(function () { message(t("copie")); }, function () { message(t("echec")); });
  });
  $("partager").addEventListener("click", function () {
    if (!ficheMot) return;
    var lien = location.href.split("#")[0] + "#" + ficheMot.cle;
    var txt = (A.forPaste ? A.forPaste(ficheMot.ay) : ficheMot.ay) + "\n" + ficheMot.fr + " - " + ficheMot.en;
    if (navigator.share) {
      navigator.share({ title: "AYNEHA Dico", text: txt, url: lien }).catch(function () { /* partage annulé */ });
    } else {
      copier(txt + "\n" + lien).then(function () { message(t("lienCopie")); }, function () { message(t("echec")); });
    }
  });

  /* ---------- Démarrage ---------- */
  fetch("version.txt", { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; })
    .then(function (v) { if (v) $("version").textContent = v.trim(); }).catch(function () { /* hors ligne */ });
  appliquerLangue();
  var h = decodeURIComponent(location.hash.slice(1));
  if (h) { var trouve = MOTS.filter(function (m) { return m.cle === h; })[0]; if (trouve) ouvrirFiche(trouve, false); }

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(function () { /* pas de hors ligne */ });
  }
})();
