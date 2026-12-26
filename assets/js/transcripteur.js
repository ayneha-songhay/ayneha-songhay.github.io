/* AYNEHA - page Transcripteur (latin ⇄ AYNEHA, version 4.0 : les deux sens).
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
   SPDX-License-Identifier: GPL-3.0-or-later */
(function () {
  "use strict";
  var EN = document.documentElement.lang === "en";
  function T(fr, en) { return EN ? en : fr; }
  var A = window.Ayneha;
  var entree = document.getElementById("tr-entree");
  var sortie = document.getElementById("tr-sortie");
  var etat = document.getElementById("tr-etat");
  var detail = document.getElementById("tr-detail");
  if (!A || !entree || !sortie) return;
  var dernier = { text: "", words: [] };
  var CLE = "ayneha-transcripteur", CLE_SENS = "ayneha-transcripteur-sens";
  var sens = "latin"; // "latin" : latin -> AYNEHA ; "ayneha" : AYNEHA -> latin
  var latinSortie = "";
  var bSens = document.getElementById("tr-sens"), label = document.getElementById("tr-label");
  var aide = document.getElementById("tr-aide"), touches = document.getElementById("tr-touches");
  var bCopier = document.getElementById("tr-copier"), bImage = document.getElementById("tr-image");
  var expl = document.getElementById("tr-explication"), note = document.getElementById("tr-note");
  var zoneClavier = document.getElementById("tr-clavier-zone"), clavier = null;

  function appliquerSens() {
    var ay = sens === "ayneha";
    entree.classList.toggle("ay", ay);
    entree.placeholder = ay ? T("Collez ici un texte écrit en AYNEHA", "Paste a text written in AYNEHA here") : T("Par exemple : Maali ni cayɛno ga", "For example: Maali ni cayɛno ga");
    label.textContent = ay ? T("Texte en AYNEHA", "Text in AYNEHA") : T("Texte en lettres latines", "Text in Latin letters");
    bSens.textContent = ay ? T("⇄ Passer du latin à AYNEHA", "⇄ Switch to Latin → AYNEHA") : T("⇄ Passer de AYNEHA au latin", "⇄ Switch to AYNEHA → Latin");
    aide.hidden = ay; touches.hidden = ay;
    if (zoneClavier) {
      zoneClavier.hidden = !ay;
      if (ay && !clavier && window.AynehaKeyboard) clavier = new window.AynehaKeyboard(document.getElementById("tr-clavier"), entree);
    }
    // Avec le clavier AYNEHA à l'écran, le clavier du téléphone ne s'ouvre pas (on peut toujours coller).
    if (ay) entree.setAttribute("inputmode", "none"); else entree.removeAttribute("inputmode"); bImage.hidden = ay; if (expl) expl.hidden = ay; if (note) note.hidden = ay;
    bCopier.textContent = ay ? T("Copier le texte latin", "Copy the Latin text") : T("Copier le texte AYNEHA", "Copy the AYNEHA text");
  }

  function message(t) { etat.textContent = t; if (t) setTimeout(function () { if (etat.textContent === t) etat.textContent = ""; }, 3500); }

  function maj() {
    var v = entree.value;
    if (sens === "ayneha") {
      latinSortie = A.toLatin(v);
      sortie.classList.remove("ay");
      if (v.trim()) { sortie.classList.remove("sortie-vide"); sortie.classList.add("sortie-latin"); sortie.textContent = latinSortie; }
      else { sortie.classList.add("sortie-vide"); sortie.classList.remove("sortie-latin"); sortie.textContent = T("Le texte en lettres latines apparaît ici.", "The text in Latin letters appears here."); }
      try { localStorage.setItem(CLE + "-ay", v); } catch (e) { /* stockage indisponible */ }
      return;
    }
    sortie.classList.add("ay"); sortie.classList.remove("sortie-latin");
    dernier = A.transcribe(v);
    if (v.trim()) {
      sortie.classList.remove("sortie-vide");
      sortie.textContent = dernier.text;
    } else {
      sortie.classList.add("sortie-vide");
      sortie.textContent = T("Le texte en AYNEHA apparaît ici.", "The AYNEHA text appears here.");
    }
    try { localStorage.setItem(CLE, v); } catch (e) { /* stockage indisponible */ }
    expliquer();
  }

  function expliquer() {
    var mots = dernier.words.slice(0, 40);
    if (!mots.length) { detail.innerHTML = '<p class="doux">' + T("Écrivez un mot pour voir comment chaque lettre est choisie.", "Type a word to see how each letter is chosen.") + '</p>'; return; }
    detail.innerHTML = "";
    mots.forEach(function (m) {
      var bloc = document.createElement("div"); bloc.className = "mot-detail";
      var h = document.createElement("h4"); h.textContent = m.latin; bloc.appendChild(h);
      var ul = document.createElement("ul");
      m.tokens.forEach(function (tk) {
        var e = A.explain(tk);
        var li = document.createElement("li");
        li.innerHTML = '<span class="ay" aria-hidden="true"></span><code></code><span></span>';
        li.children[0].textContent = e.glyph;
        li.children[1].textContent = e.raw;
        li.children[2].textContent = e.label + (EN ? ": " : " : ") + e.why;
        ul.appendChild(li);
      });
      bloc.appendChild(ul);
      detail.appendChild(bloc);
    });
  }

  document.getElementById("tr-touches").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-c]");
    if (!b) return;
    var c = b.getAttribute("data-c");
    var d = entree.selectionStart, f = entree.selectionEnd;
    entree.value = entree.value.slice(0, d) + c + entree.value.slice(f);
    entree.selectionStart = entree.selectionEnd = d + c.length;
    entree.focus();
    maj();
  });

  bSens.addEventListener("click", function () {
    var avant = sens === "latin" ? dernier.text : latinSortie;
    sens = sens === "latin" ? "ayneha" : "latin";
    try { localStorage.setItem(CLE_SENS, sens); } catch (e) { /* rien */ }
    appliquerSens();
    entree.value = avant || "";
    maj(); entree.focus();
  });

  document.getElementById("tr-copier").addEventListener("click", function () {
    if (sens === "ayneha") {
      if (!latinSortie.trim()) { message(T("Il n'y a rien à copier pour l'instant.", "There is nothing to copy yet.")); return; }
      window.aynehaCopier(latinSortie).then(function () { message(T("Texte latin copié.", "Latin text copied.")); }, function () { message(T("La copie a échoué. Sélectionnez le texte et copiez-le à la main.", "Copying failed. Select the text and copy it by hand.")); });
      return;
    }
    if (!dernier.text) { message(T("Il n'y a rien à copier pour l'instant.", "There is nothing to copy yet.")); return; }
    window.aynehaCopier(A.forPaste(dernier.text)).then(function () { message(T("Texte AYNEHA copié.", "AYNEHA text copied.")); }, function () { message(T("La copie a échoué. Sélectionnez le texte et copiez-le à la main.", "Copying failed. Select the text and copy it by hand.")); });
  });

  document.getElementById("tr-effacer").addEventListener("click", function () {
    entree.value = ""; maj(); entree.focus();
  });

  document.getElementById("tr-image").addEventListener("click", function () {
    if (!dernier.text.trim()) { message(T("Écrivez d'abord un texte.", "First write some text.")); return; }
    A.enImage(dernier.text, function (r) { message(r === "app" ? (window.AynehaApp.enregistreDansGalerie && !window.AynehaApp.enregistreDansGalerie() ? T("Choisissez où enregistrer ou envoyer l'image.", "Choose where to save or send the image.") : T("Image enregistrée dans vos images (dossier Pictures/AYNEHA).", "Image saved in your pictures (Pictures/AYNEHA folder).")) : r === "echec" ? T("L'image n'a pas pu être enregistrée.", "The image could not be saved.") : T("Image enregistrée dans vos téléchargements.", "Image saved in your downloads.")); });
  });

  try {
    if (localStorage.getItem(CLE_SENS) === "ayneha") sens = "ayneha";
    var sauve = localStorage.getItem(sens === "ayneha" ? CLE + "-ay" : CLE); if (sauve) entree.value = sauve;
  } catch (e) { /* rien */ }
  /* convertisseur.html?texte=...&sens=ayneha : texte apporté par un lien (Tata, par exemple) */
  try {
    var pa = new URLSearchParams(location.search), tx = pa.get("texte");
    if (tx) { sens = pa.get("sens") === "ayneha" ? "ayneha" : "latin"; entree.value = tx.slice(0, 2000); }
  } catch (e) { /* rien */ }
  appliquerSens();
  entree.addEventListener("input", maj);
  maj();
})();
