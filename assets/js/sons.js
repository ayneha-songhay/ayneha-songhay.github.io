/* AYNEHA - lecteur des sons (voix de Maïgus), commun aux pages Alphabet, Lexique et Horloge.
   Un son est chargé seulement quand on le demande.
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
   SPDX-License-Identifier: GPL-3.0-or-later */
(function () {
  "use strict";
  var BASE = ((document.currentScript && document.currentScript.src) || "").split("assets/js/")[0];
  var HP = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var audio = null, enCours = null, gardes = {}, demande = 0;
  function finir() {
    if (enCours) { enCours.onended = null; try { enCours.stop(); } catch (e) { /* déjà fini */ } enCours = null; }
    var l = document.querySelectorAll(".joue");
    for (var i = 0; i < l.length; i++) l[i].classList.remove("joue");
  }
  function charger(adresse) {
    if (!gardes[adresse]) {
      gardes[adresse] = fetch(BASE + adresse).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      }).then(function (b) {
        return new Promise(function (ok, ko) { audio.decodeAudioData(b, ok, ko); });
      });
      gardes[adresse].catch(function () { delete gardes[adresse]; });   /* connexion coupée : on réessaiera */
    }
    return gardes[adresse];
  }
  /* adresses : un son, ou plusieurs à dire l'un après l'autre */
  function jouer(adresses, bouton) {
    adresses = [].concat(adresses || []);
    if (!adresses.length) return;
    var AC = window.AudioContext || window.webkitAudioContext, moi = ++demande;
    finir();
    if (!AC) { new Audio(BASE + adresses[0]).play(); return; }
    audio = audio || new AC();
    if (audio.state !== "running") audio.resume();
    Promise.all(adresses.map(charger)).then(function (sons) {
      if (moi !== demande) return;
      if (bouton) bouton.classList.add("joue");
      (function suivant(i) {
        if (moi !== demande) return;
        if (i >= sons.length) { finir(); return; }
        enCours = audio.createBufferSource();
        enCours.buffer = sons[i];
        enCours.connect(audio.destination);
        enCours.onended = function () { suivant(i + 1); };
        enCours.start(i ? audio.currentTime + 0.25 : 0);
      })(0);
    }).catch(function () { if (moi === demande) finir(); });
  }
  window.AynehaSon = { jouer: jouer, HP: HP };
})();
