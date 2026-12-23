/* Nombre d'ouvertures de l'outil : envoie seulement son nom, une fois par jour et par appareil.
   Sans connexion, l'ouverture attend sur l'appareil. Aucun cookie, aucune information personnelle. */
(function (outil, adresse) {
  if (location.hostname !== "ayneha.org" || navigator.webdriver || !window.fetch) { return; }
  var CLE = "ayneha-ouvertures", enCours = false;
  function lire() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(CLE)); } catch (e) { d = null; }
    return d && d.jours && d.attente ? d : { jours: {}, attente: {} };
  }
  function garder(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); return true; } catch (e) { return false; } }
  function envoyer() {
    var a = lire().attente;
    if (enCours || navigator.onLine === false || !Object.keys(a).length) { return; }
    enCours = true;
    fetch(adresse, { method: "POST", body: JSON.stringify(a), credentials: "omit", keepalive: true })
      .then(function (r) {
        if (!r.ok) { return; }
        var d = lire();
        Object.keys(a).forEach(function (k) {
          d.attente[k] = (d.attente[k] || 0) - a[k];
          if (d.attente[k] < 1) { delete d.attente[k]; }
        });
        garder(d);
      })
      .catch(function () {})
      .then(function () { enCours = false; });
  }
  var n = new Date(), jour = n.getFullYear() + "-" + (n.getMonth() + 1) + "-" + n.getDate(), d = lire();
  if (d.jours[outil] !== jour) {
    d.jours[outil] = jour;
    d.attente[outil] = Math.min((d.attente[outil] || 0) + 1, 31);
    if (!garder(d)) { return; }
  }
  envoyer();
  window.addEventListener("online", envoyer);
})
