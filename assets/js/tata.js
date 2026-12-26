/* AYNEHA - Tata, l'assistante du site.
   Tata répond aux questions avec les phrases exactes du site : elle cherche dans l'index
   produit par _src/build.py à chaque construction (assets/data/recherche-fr.json / -en.json),
   donc elle suit le site toute seule, sans liste à tenir. Rien n'est envoyé à un serveur,
   et elle marche hors connexion. Elle n'invente rien : si la réponse n'est pas sur le site,
   elle le dit.
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
   SPDX-License-Identifier: GPL-3.0-or-later */
(function () {
  "use strict";
  if (document.querySelector(".tata-bouton")) return;
  var EN = (document.documentElement.lang || "fr").indexOf("en") === 0;
  var T = EN ? {
    sous: "AYNEHA assistant - answers with the site",
    ouvrir: "Ask Tata, the AYNEHA assistant", fermer: "Close", effacer: "Clear the conversation",
    ph: "Ask your question…", envoyer: "Send",
    bonjour: "Hello, I am Tata. Ask me a question about AYNEHA: I answer with what is written on the site.",
    idees: ["How many letters does AYNEHA have?", "How are tones written?", "Where can I download the keyboard?"],
    dapres: "From the page", lire: "Read on the page", aussi: "See also:",
    rien: "I did not find the answer on the site. You can write to contact@ayneha.org.",
    salut: "Hello! Ask me your question about AYNEHA.",
    merci: "You are welcome.",
    court: "Ask me a question with at least one word, for example: “How are tones written?”",
    lexique: "In the glossary:", charge: "Tata could not read the site index. Please try again.",
    moi: "My name is Tata. It is the nickname of the mother of the creator of AYNEHA, Mahamadou Issiaka MAIGA (MAIGUS): this name pays tribute to her. I answer your questions with what is written on the site."
  } : {
    sous: "l'assistante AYNEHA - répond avec le site",
    ouvrir: "Poser une question à Tata, l'assistante AYNEHA", fermer: "Fermer", effacer: "Effacer la conversation",
    ph: "Posez votre question…", envoyer: "Envoyer",
    bonjour: "Bonjour, je suis Tata. Posez-moi une question sur AYNEHA : je vous réponds avec ce qui est écrit sur le site.",
    idees: ["Combien de lettres a AYNEHA ?", "Comment écrire les tons ?", "Où télécharger le clavier ?"],
    dapres: "D'après la page", lire: "Lire sur la page", aussi: "Voir aussi :",
    rien: "Je n'ai pas trouvé la réponse sur le site. Vous pouvez écrire à contact@ayneha.org.",
    salut: "Bonjour ! Posez-moi votre question sur AYNEHA.",
    merci: "Avec plaisir.",
    court: "Posez-moi une question avec au moins un mot, par exemple : « Comment écrire les tons ? »",
    lexique: "Dans le lexique :", charge: "Tata n'a pas pu lire l'index du site. Réessayez.",
    moi: "Je m'appelle Tata. C'est le surnom de la mère du créateur de AYNEHA, Mahamadou Issiaka MAIGA (MAIGUS) : ce nom lui rend hommage. Je réponds à vos questions avec ce qui est écrit sur le site."
  };
  var src = (document.currentScript && document.currentScript.src) || "";
  var BASE = src.indexOf("assets/js/tata.js") > -1 ? src.split("assets/js/tata.js")[0] : "";
  var CLE = "ayneha-tata-" + (EN ? "en" : "fr");

  /* Mots trop courants pour aider à trouver une réponse. */
  var VIDES = (EN
    ? "a an the of to in on at for from by with and or is are was were be been it its this that these those what which who whom whose how why when where can could do does did i you we they he she my your our their me us them there here as about into than then so if not no yes will would should may might have has had get got any some all much many more most please tell know want need but so also really very just write written use used ayneha"
    : "a au aux le la les l un une des de du d et ou est sont ce cet cette ces c ca que qu qui quoi quel quelle quels quelles comment pourquoi combien ou quand est il elle on je j tu vous nous ils elles mon ma mes ta tes son sa ses notre nos votre vos leur leurs sur pour par avec dans en pas ne n plus y se s me m te t lui faire fait peut peux puis dois doit faut avoir etre ai as avez a-t-il t-il t-elle svp sil plait mais donc alors aussi encore bien tres vraiment juste stp kel kelle koi ki ke pk pq cmt dire dites savoir veux voudrais aimerais trouver trouve ecrire ecrit utiliser utilise besoin est-ce qu-est-ce n-est-ce quoi ayneha y-a-t-il ya"
  ).split(" ");
  var SANS = {}; VIDES.forEach(function (m) { SANS[m] = 1; });

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'");
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  /* Quelques mots de la question dits autrement sur le site. */
  var AUTRE = EN
    ? { u: "you", ur: "your", r: "are", pls: "please", plz: "please", app: "application", apps: "application",
        cost: "free", costs: "free", price: "free", pay: "free", paid: "free", charge: "free" }
    : { kel: "quel", kelle: "quelle", koi: "quoi", ki: "qui", ke: "que", pk: "pourquoi", pq: "pourquoi", cmt: "comment", cmnt: "comment",
        stp: "svp", appli: "application", applis: "application", app: "application", apps: "application",
        coute: "gratuit", coutent: "gratuit", cout: "gratuit", prix: "gratuit", payant: "gratuit", payante: "gratuit", payer: "gratuit", gratuite: "gratuit" };
  /* Racine d'un mot : « téléchargée », « téléchargés », « télécharger » donnent « telecharg ». */
  function racine(m) {
    if (/^\d+$/.test(m)) return m;
    var fins = EN ? ["ings", "ing", "ies", "ed", "es", "s"] : ["ements", "ement", "ations", "ation", "ees", "ee", "es", "er", "ez", "ent", "e", "s", "x"];
    for (var i = 0; i < fins.length; i++) {
      var f = fins[i];
      if (m.length - f.length >= 4 && m.slice(-f.length) === f) return m.slice(0, -f.length);
    }
    if (m.length === 4 && /s$/.test(m)) return m.slice(0, 3);
    return m;
  }
  var SANS_R = null;
  function termes(q) {
    if (!SANS_R) { SANS_R = {}; VIDES.forEach(function (m) { if (m.length > 4) SANS_R[racine(m)] = 1; }); }
    var vus = {}, out = [];
    norm(q).split(/[^a-z0-9\u00e0-\u024f-]+/).forEach(function (m) {
      m = m.replace(/^-+|-+$/g, "");
      if (m.length < 2 || SANS[m]) return;
      if (AUTRE[m]) m = AUTRE[m];
      if (SANS[m]) return;
      m = racine(m);
      if (SANS_R[m]) return; /* pluriels : « lettres » trouve « lettre » */
      if (!vus[m]) { vus[m] = 1; out.push(m); }
    });
    return out;
  }
  /* Nombre de mots du texte qui commencent par le terme. */
  function compte(t, n) {
    var c = 0, i = n.indexOf(t);
    while (i > -1 && c < 4) {
      if (i === 0 || !/[a-z0-9]/.test(n.charAt(i - 1))) c++;
      i = n.indexOf(t, i + t.length);
    }
    return c;
  }

  /* ---------- Index (le même que la recherche du site) ---------- */
  var INDEX = null, chargement = null;
  function charger() {
    if (INDEX) return Promise.resolve(INDEX);
    if (chargement) return chargement;
    chargement = fetch(BASE + "assets/data/recherche-" + (EN ? "en" : "fr") + ".json")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        d.pages.forEach(function (e) { e._t = norm(e.t); e._s = norm(e.s); e._x = norm(e.x); });
        d.mots.forEach(function (m) { m._m = norm(m.m); });
        INDEX = d; return d;
      })
      .catch(function (e) { chargement = null; throw e; });
    return chargement;
  }

  /* Fautes de frappe : un mot que le site ne connaît pas est remplacé par le mot du site le plus proche. */
  function corriger(t, d) {
    if (!d._vocab) {
      var v = {};
      d.pages.forEach(function (e) { (e._t + " " + e._s + " " + e._x).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length > 3) v[w] = 1; }); });
      d._vocab = Object.keys(v);
    }
    if (t.length < 4 || /^\d+$/.test(t) || d._vocab.some(function (w) { return w.indexOf(t) === 0; })) return t;
    var max = t.length >= 7 ? 2 : 1, best = null, bd = 9;
    d._vocab.forEach(function (w) {
      if (Math.abs(w.length - t.length) > 3) return;
      var dd = Math.min(distance(t, w), distance(t, w.slice(0, t.length)));
      if (dd < bd) { bd = dd; best = w; }
    });
    return best && bd <= max ? racine(best) : t;
  }
  function repondre(q, d) {
    var ts = termes(q).map(function (t) { return corriger(t, d); });
    if (!ts.length) return null;
    var N = d.pages.length, idf = {};
    ts.forEach(function (t) {
      var df = 0;
      d.pages.forEach(function (e) { if (compte(t, e._t + " " + e._s + " " + e._x)) df++; });
      idf[t] = df ? Math.log(1 + N / df) : 0;
    });
    var total = 0; ts.forEach(function (t) { total += idf[t]; });
    var NOMBRE = /^(combien|how many|how much)/.test(norm(q)) || /\b(combien|how many)\b/.test(norm(q));
    var trouves = [];
    d.pages.forEach(function (e) {
      var sc = 0, vus = 0, poids = 0;
      ts.forEach(function (t) {
        var x = compte(t, e._x), s = compte(t, e._s), ti = compte(t, e._t);
        if (x || s || ti) { vus++; poids += idf[t]; }
        sc += (Math.min(x, 2) + 4 * Math.min(s, 1) + 2 * Math.min(ti, 1)) * idf[t];
      });
      if (!vus) return;
      sc *= Math.pow(total ? poids / total : 0, 2);
      if (NOMBRE && /\d/.test(e.s + " " + e.x.slice(0, 200))) sc *= /\d/.test(e.s) ? 1.8 : 1.3;
      if (!e.s && ts.some(function (t) { return compte(t, e._t); })) sc *= ts.length === 1 ? 3 : 1.5; /* « c'est quoi X ? » : l'introduction de la page X */
      if ((e.x.match(/ · /g) || []).length > 6) sc *= 0.5; /* tableau : moins clair qu'une phrase */
      if (/^(confidentialite|mentions)/.test(e.p) && !ts.some(function (t) { return compte(t, e._t); })) sc *= 0.3;
      trouves.push({ e: e, sc: sc, vus: vus });
    });
    trouves.sort(function (a, b) { return b.sc - a.sc; });
    /* Les mots de la question doivent être proches les uns des autres dans le passage,
       sinon ce n'est pas une vraie réponse (mots éparpillés dans une longue liste). */
    var besoin = Math.ceil(ts.length * 0.6);
    trouves = trouves.slice(0, 25).filter(function (o) { return proches(o.e, ts) >= besoin; });
    var mot = null;
    ts.forEach(function (t) { d.mots.forEach(function (m) { if (!mot && m._m === t) mot = m; }); });
    var best = trouves[0];
    /* Il faut que le passage contienne l'essentiel de la question (au moins 2 mots sur 3). */
    var assez = best && best.vus >= Math.ceil(ts.length * 0.6);
    if (!assez && !mot) return { rien: true };
    var r = { mot: mot, aussi: [] };
    if (assez) {
      r.e = best.e;
      r.extrait = extrait(best.e, ts);
      r.terme = ts.filter(function (t) { return compte(t, best.e._x); }).sort(function (a, b) { return idf[b] - idf[a]; })[0] || "";
      var pages = {}; pages[best.e.p] = 1;
      for (var i = 1; i < trouves.length && r.aussi.length < 2; i++) {
        var o = trouves[i];
        if (pages[o.e.p] || o.sc < best.sc * 0.35) continue;
        pages[o.e.p] = 1; r.aussi.push(o.e);
      }
    }
    return r;
  }

  function proches(e, ts) {
    var fixes = 0, pos = [];
    ts.forEach(function (t, k) {
      if (compte(t, e._t) || compte(t, e._s)) { fixes++; return; }
      var i = e._x.indexOf(t);
      while (i > -1) {
        if (i === 0 || !/[a-z0-9]/.test(e._x.charAt(i - 1))) pos.push([i, k]);
        i = e._x.indexOf(t, i + t.length);
      }
    });
    pos.sort(function (a, b) { return a[0] - b[0]; });
    var max = 0;
    for (var a = 0; a < pos.length; a++) {
      var vus = {}, n = 0;
      for (var b = a; b < pos.length && pos[b][0] - pos[a][0] <= 220; b++) if (!vus[pos[b][1]]) { vus[pos[b][1]] = 1; n++; }
      if (n > max) max = n;
    }
    return fixes + max;
  }

  /* La ou les phrases du passage qui répondent le mieux. */
  function extrait(e, ts) {
    var phrases = e.x.split(/(?<=[.!?…])\s+|\s·\s/).filter(function (p) { return p.trim().length > 1; });
    if (!phrases.length) return e.x;
    var meilleur = 0, msc = -1;
    phrases.forEach(function (p, i) {
      var n = norm(p), sc = 0;
      ts.forEach(function (t) { if (compte(t, n)) sc += 1; });
      if (sc > msc) { msc = sc; meilleur = i; }
    });
    var txt = phrases[meilleur].trim();
    if (meilleur === 0) { /* début de page : on retire le titre et les étiquettes (« Mise à jour 1.3.0 »...) */
      var mots = e.t.split(/[^\w\u00c0-\u024f']+/).filter(Boolean).map(function (m) { return m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
      if (mots.length) txt = txt.replace(new RegExp("^" + mots.join("[^\\w\u00c0-\u024f']+") + "\\s*"), "").trim();
      var avant;
      do { avant = txt; txt = txt.replace(/^(Version de test|Test version|Mise à jour [\d.]+|Update [\d.]+|Nouveau|Nouvelle|New|Bientôt|Coming soon)\s*/i, ""); } while (txt !== avant);
      if (!txt) txt = phrases[0].trim();
    }
    /* question de FAQ : on donne aussi la réponse qui suit */
    if ((txt.length < 90 || /\?$/.test(txt)) && phrases[meilleur + 1]) txt += " " + phrases[meilleur + 1].trim();
    if (/\?$/.test(phrases[meilleur].trim()) && txt.length < 140 && phrases[meilleur + 2]) txt += " " + phrases[meilleur + 2].trim();
    txt = txt.replace(/^(En savoir plus|Learn more|Read more|Voir les étapes|See the steps)\s+/i, "").replace(/\s+(En savoir plus|Learn more|Read more|Voir les étapes|See the steps)$/i, "");
    if (txt.length > 320) { /* passage sans ponctuation : on garde le morceau autour du mot cherché */
      var n = norm(txt), pos = -1;
      ts.forEach(function (t) { var i = n.indexOf(t); if (i > -1 && (pos < 0 || i < pos)) pos = i; });
      var deb = Math.max(0, pos - 80), fin = Math.min(txt.length, deb + 300);
      var morceau = txt.slice(deb, fin);
      if (deb > 0) morceau = "…" + morceau.replace(/^\S*\s+/, "");
      if (fin < txt.length) morceau = morceau.replace(/\s+\S*$/, "") + "…";
      txt = morceau;
    }
    return txt;
  }

  /* ---------- Chiffres : téléchargements des applications et des documents, ouvertures des outils ----------
     Les chiffres viennent de assets/data/telechargements.json (mis à jour toutes les 6 heures sur
     GitHub) et les noms de assets/data/tata.json (écrit par build.py) : tout suit le site tout seul. */
  var STATS = null;
  function chargerStats() {
    if (STATS) return Promise.resolve(STATS);
    var lire = function (f, opt) { return fetch(BASE + "assets/data/" + f, opt).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
    return Promise.all([lire("telechargements.json", { cache: "no-cache" }), lire("tata.json").catch(function () { return { livres: [], outils: [] }; })])
      .then(function (v) { STATS = { c: v[0], noms: v[1] }; return STATS; });
  }
  /* Un mot de la question ressemble-t-il à une racine (fautes de frappe comprises) ? */
  function ressemble(n, racines) {
    var mots = n.split(/[^a-z0-9]+/);
    return racines.some(function (r) {
      return mots.some(function (w) {
        if (w.indexOf(r) === 0) return true;
        if (r.length < 6 || w.length < r.length - 1) return false;
        var tol = r.length >= 8 ? 2 : 1;
        return distance(w.slice(0, r.length), r) <= tol || distance(w.slice(0, r.length + 1), r) <= tol;
      });
    });
  }
  function questionChiffres(q) {
    var n = norm(q);
    var TELE = ["telecharg", "download", "telechar"], OUV = ["ouvert", "ouvre", "utilise", "utilisation", "opened", "used", "visite"];
    var tele = ressemble(n, TELE), ouv = ressemble(n, OUV);
    var genre = ressemble(n, ["livre", "document", "pdf", "affiche", "cahier", "imagier", "book", "poster", "workbook", "hymne", "anthem"]) ? "livres"
      : ressemble(n, ["outil", "tool", "transcripteur", "transcriber", "calculatrice", "calculator", "dico", "quiz", "carte", "editeur", "editor"]) && !/\bapp/.test(n) ? "outils" : "apps";
    var recent = genre === "apps" && /\b(appli|application|app|apps)/.test(n) && /(recente|recent|nouvelle|derniere|dernier|latest|newest)/.test(n);
    var populaire = /(populaire|popular|aime|prefere|favorite|favourite)/.test(n);
    if (!tele && !ouv && !recent && !populaire) return null;
    if (genre === "apps" && ouv && !tele) genre = "outils";
    var sens = recent ? "recent" : /(\bmoin|least|fewest|faible|pire)/.test(n) ? "moins"
      : /(\bplu|\bmost|premier|meilleur|\bbest|\btop)/.test(n) || populaire ? "plus" : "";
    var total = /(total|en tout|au total|altogether|overall|toutes|tous|all)/.test(n);
    var nombre = /(combien|how many|how much|chiffre|nombre|number|classement|ranking|stat)/.test(n);
    if (!sens && !total && !nombre) return null;
    return { genre: genre, sens: sens, total: total, n: n };
  }
  function dateTexte(iso) {
    var p = (iso || "").split("-"); if (p.length !== 3) return iso || "";
    var mois = EN ? ["January","February","March","April","May","June","July","August","September","October","November","December"]
      : ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
    return EN ? mois[+p[1] - 1] + " " + (+p[2]) + ", " + p[0] : (+p[2] === 1 ? "1er" : +p[2]) + " " + mois[+p[1] - 1] + " " + p[0];
  }
  function titreDe(page, d) {
    var nom = null;
    if (d) d.pages.forEach(function (e) { if (!nom && e.p === page) nom = e.t; });
    return nom;
  }
  function repondreChiffres(c, st, d) {
    var cpt = st.c, noms = st.noms;
    var fois = function (x) { return x.toLocaleString(EN ? "en" : "fr-FR") + (EN ? (x > 1 ? " times" : " time") : " fois"); };
    var liste = [], page, titrePageLien, quoi;
    if (c.genre === "livres") {
      var tl = {}; (noms.livres || []).forEach(function (l) { tl[l.id] = EN ? l.en : l.fr; });
      Object.keys(cpt.livres || {}).forEach(function (k) {
        liste.push({ k: k, nom: tl[k] || k, n: (cpt.livres[k] || {}).total || 0 });
      });
      /* « le livre... » : seulement les livres ; « document », « PDF »... : tous les documents */
      var livresSeuls = ressemble(c.n, ["livre", "book"]) && !ressemble(c.n, ["document", "pdf"]);
      if (livresSeuls) {
        var l2 = liste.filter(function (x) { return /(livre|imagier|book)/.test(norm(x.nom)); });
        if (l2.length) liste = l2; else livresSeuls = false;
      }
      page = "ressources.html";
      quoi = livresSeuls ? (EN ? "Books downloaded from this site" : "Livres téléchargés depuis ce site")
        : (EN ? "Books and documents downloaded from this site" : "Livres et documents téléchargés depuis ce site");
    } else if (c.genre === "outils") {
      var po = {}; (noms.outils || []).forEach(function (o) { po[o.id] = o.page; });
      Object.keys(cpt.outils || {}).forEach(function (k) {
        liste.push({ k: k, nom: titreDe(po[k], d) || k, n: cpt.outils[k] || 0 });
      });
      page = "outils.html"; quoi = EN ? "Openings of the online tools" : "Ouvertures des outils en ligne";
    } else {
      Object.keys(cpt.applications).forEach(function (k) {
        var a = cpt.applications[k];
        liste.push({ k: k, nom: titreDe(k + ".html", d) || k, n: a.total || 0, depuis: a.depuis });
      });
      page = "applications.html"; quoi = EN ? "Apps downloaded from this site" : "Applications téléchargées depuis ce site";
    }
    titrePageLien = titreDe(page, d) || page;
    /* une seule chose nommée dans la question (ex. « AYNEHA School », « le livre des enfants ») */
    var vise = null, meilleur = 0;
    liste.forEach(function (x) {
      var mots = norm(x.nom).replace(/\bayneha\b/g, " ").split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3 && !SANS[w]; });
      if (!mots.length) return;
      var ok = mots.filter(function (w) { return ressemble(c.n, [w.length > 5 ? w.slice(0, -1) : w]); }).length;
      var note = ok / mots.length + ok / 100;
      if (ok >= Math.max(1, mots.length - 1) && note > meilleur) { meilleur = note; vise = x; }
    });
    if (!vise) liste.forEach(function (x) {
      var cle = x.k.replace(/^ayneha-/, "").split("-")[0];
      if (cle.length > 3 && new RegExp("\\b" + cle).test(c.n)) vise = x;
    });
    liste.sort(function (a, b) { return c.sens === "recent" ? (b.depuis || "").localeCompare(a.depuis || "") : c.sens === "moins" ? a.n - b.n : b.n - a.n; });
    var somme = liste.reduce(function (t, x) { return t + x.n; }, 0);
    var h = '<small class="tata-source">' + esc(quoi + (EN ? ", figures of " + dateTexte(cpt.maj) + ":" : ", chiffres du " + dateTexte(cpt.maj) + " :")) + "</small>";
    var fem = c.genre !== "outils" || true;
    if (vise && !c.sens) {
      h += "<p>" + esc(EN ? vise.nom + ": " + fois(vise.n) + (vise.depuis ? " since " + dateTexte(vise.depuis) : "") + "."
        : vise.nom + " : " + fois(vise.n) + (vise.depuis ? " depuis le " + dateTexte(vise.depuis) : "") + ".") + "</p>";
    } else if (c.sens === "recent") {
      h += "<p>" + esc(EN ? "The newest: " + liste[0].nom + ", on the site since " + dateTexte(liste[0].depuis) + "."
        : "La plus récente : " + liste[0].nom + ", sur le site depuis le " + dateTexte(liste[0].depuis) + ".") + "</p>";
    } else if (c.sens && liste.length) {
      var v = liste[0].n, egaux = liste.filter(function (x) { return x.n === v; });
      var ns = egaux.map(function (x) { return x.nom; });
      var tous = ns.length > 1 ? ns.slice(0, -1).join(", ") + (EN ? " and " : " et ") + ns[ns.length - 1] : ns[0];
      var f = c.genre === "apps", pl = egaux.length > 1;
      var mot = EN ? (c.sens === "moins" ? "Least " : "Most ") + (c.genre === "outils" ? "opened" : "downloaded") + ": "
        : (f ? (pl ? "Les " : "La ") : (pl ? "Les " : "Le ")) + (c.sens === "moins" ? "moins " : "plus ")
          + (c.genre === "outils" ? "ouvert" : "téléchargé") + (f ? "e" : "") + (pl ? "s" : "") + " : ";
      h += "<p>" + esc(mot + tous + " (" + fois(v) + (pl ? (EN ? " each" : (f ? " chacune" : " chacun")) : "") + ").") + "</p>";
    } else {
      h += "<p>" + esc(EN ? "In all: " + fois(somme) + "." : "En tout : " + fois(somme) + ".") + "</p>";
    }
    h += '<ol class="tata-liste">' + liste.map(function (x) {
      return "<li" + (vise && x.k === vise.k ? ' class="tata-ici"' : "") + "><span>" + esc(x.nom) + "</span><b>" + esc(fois(x.n)) + "</b>" +
        (x.depuis ? "<small>" + esc(EN ? "since " + dateTexte(x.depuis) : "depuis le " + dateTexte(x.depuis)) + "</small>" : "") + "</li>";
    }).join("") + "</ol>" +
      '<a class="tata-lien" href="' + esc(BASE + page) + '">→ ' + esc(T.lire + " " + titrePageLien) + "</a>";
    return h;
  }

  /* Distance d'édition (fautes de frappe : une lettre en trop, en moins ou changée). */
  function distance(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length, v = [], i, j;
    for (j = 0; j <= n; j++) v[j] = j;
    for (i = 1; i <= m; i++) {
      var prec = v[0]; v[0] = i;
      for (j = 1; j <= n; j++) {
        var t = v[j];
        v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prec + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        prec = t;
      }
    }
    return v[n];
  }

  /* ---------- Questions sur Tata elle-même et sur le créateur ---------- */
  function intention(q) {
    var n = norm(q).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(), mots = n.split(" ");
    var proche = function (cible, tol) { return mots.some(function (w) { return w.length >= 5 && w.charAt(0) === cible.charAt(0) && distance(w, cible) <= tol; }); };
    /* « qui es-tu ? », « c'est qui Tata ? », « pourquoi Tata ? », « who are you? » */
    var tata = mots.some(function (w) { return w === "tata" || (w.length === 4 && distance(w, "tata") <= 1 && /^t/.test(w)); });
    if (/\b(qui es tu|tu es qui|t es qui|qui etes vous|vous etes qui|ton nom|tu t appelles|comment tu t appelles|who are you|what is your name|your name)\b/.test(n)
      || (tata && (mots.length <= 2 || /\b(qui|quoi|koi|ki|pourquoi|pk|nom|signifie|veut dire|who|what|why|name|mean)\b/.test(n)))) return "tata";
    /* le créateur : son nom complet ou MAIGUS, même mal écrit, ou « qui a créé AYNEHA ? » */
    if (proche("maigus", 2) || proche("maiga", 1) || proche("mahamadou", 2) || proche("issiaka", 2)
      || /\b(createur|creatrice|concepteur|inventeur|auteur|creator|inventor|author|designer)\b/.test(n)
      || /\b(qui|ki|who)\b.*\b(cree|creer|invente|concu|fait|created|invented|made|designed)\b/.test(n)) return "createur";
    return null;
  }
  function repondreCreateur(d) {
    var e = null;
    d.pages.forEach(function (x) { if (!e && x.p === "apropos.html" && /^(le createur|the creator)$/.test(norm(x.s))) e = x; });
    if (!e) return null;
    var ph = e.x.split(/(?<=[.!?])\s+/);
    return { e: { p: e.p, t: e.t, s: e.s, a: e.a }, extrait: ph.slice(0, 3).join(" "), terme: "MAIGUS", aussi: [], mot: null };
  }

  function lien(e, terme) {
    return BASE + e.p + (terme ? "?trouver=" + encodeURIComponent(terme) : "") + (e.a ? "#" + e.a : "");
  }
  function titrePage(e) { return e.s && e.s !== e.t ? e.t + " - " + e.s : e.t; }

  /* ---------- Fenêtre ---------- */
  var ICONE = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18l1.5-3.6A7.5 7 0 1 1 8.5 18.5z"/><path d="M9 10h.01M12.5 10h.01M16 10h.01"/></svg>';
  var bouton = document.createElement("button");
  bouton.type = "button"; bouton.className = "tata-bouton";
  bouton.setAttribute("aria-label", T.ouvrir); bouton.setAttribute("aria-expanded", "false");
  bouton.innerHTML = ICONE + '<span class="tata-nom">Tata</span>';
  var fen = document.createElement("section");
  fen.className = "tata-fenetre"; fen.hidden = true; fen.setAttribute("aria-label", "Tata");
  fen.innerHTML =
    '<header class="tata-tete"><span class="tata-pastille" aria-hidden="true">' + ICONE + '</span>' +
    '<div><strong>Tata</strong><small>' + esc(T.sous) + '</small></div>' +
    '<button type="button" class="tata-effacer" aria-label="' + esc(T.effacer) + '" title="' + esc(T.effacer) + '">↺</button>' +
    '<button type="button" class="tata-fermer" aria-label="' + esc(T.fermer) + '">✕</button></header>' +
    '<div class="tata-fil" aria-live="polite"></div>' +
    '<form class="tata-saisie"><input type="text" maxlength="200" autocomplete="off" aria-label="' + esc(T.ph) + '" placeholder="' + esc(T.ph) + '">' +
    '<button type="submit" aria-label="' + esc(T.envoyer) + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>';
  document.body.appendChild(fen);
  document.body.appendChild(bouton);
  document.body.classList.add("avec-tata");
  var fil = fen.querySelector(".tata-fil"), champ = fen.querySelector("input");

  /* La conversation suit le visiteur d'une page à l'autre pendant sa visite. */
  var HIST = [];
  try { HIST = JSON.parse(sessionStorage.getItem(CLE) || "[]"); } catch (e) { HIST = []; }
  function garder() { try { sessionStorage.setItem(CLE, JSON.stringify(HIST.slice(-30))); } catch (e) {} }

  function bulle(qui, html) {
    var b = document.createElement("div");
    b.className = "tata-bulle tata-" + qui; b.innerHTML = html;
    fil.appendChild(b); fil.scrollTop = fil.scrollHeight;
    return b;
  }
  function accueil() {
    bulle("elle", esc(T.bonjour) + '<div class="tata-idees">' +
      T.idees.map(function (i) { return '<button type="button" data-tata-q="' + esc(i) + '">' + esc(i) + '</button>'; }).join("") + '</div>');
  }
  function rendu(r) {
    if (r.html) return r.html;
    if (r.texte) return esc(r.texte);
    var h = "";
    if (r.e) {
      h += '<small class="tata-source">' + esc(T.dapres) + " " + esc(titrePage(r.e)) + " :</small>" +
        "<q>" + esc(r.extrait) + "</q>" +
        '<a class="tata-lien" href="' + esc(lien(r.e, r.terme)) + '">→ ' + esc(T.lire) + " " + esc(r.e.t) + "</a>";
      if (r.aussi.length) h += '<small class="tata-aussi">' + esc(T.aussi) + " " +
        r.aussi.map(function (e) { return '<a href="' + esc(lien(e, r.terme)) + '">' + esc(titrePage(e)) + "</a>"; }).join(" · ") + "</small>";
    }
    if (r.mot) h += (h ? "<hr>" : "") + '<small class="tata-source">' + esc(T.lexique) + "</small><strong>" + esc(r.mot.m) + "</strong> - " + esc(r.mot.s) +
      '<a class="tata-lien" href="' + esc(BASE + "lexique.html?q=" + encodeURIComponent(r.mot.m)) + '">→ ' + esc(T.lire) + (EN ? " Glossary" : " Lexique") + "</a>";
    return h;
  }
  function afficherHist() {
    fil.innerHTML = "";
    accueil();
    HIST.forEach(function (m) {
      if (m.q) bulle("vous", esc(m.q));
      if (m.r) bulle("elle", rendu(m.r));
    });
  }
  function demander(q) {
    q = (q || "").trim();
    if (!q) return;
    bulle("vous", esc(q));
    var att = bulle("elle", '<span class="tata-attente" aria-label="…"><i></i><i></i><i></i></span>');
    var n = norm(q).replace(/[^a-z ]/g, " ").trim();
    /* Salutations et remerciements, même abrégés ou mal tapés (bjr, bjt, slt, mrc...). Une salutation
       suivie d'une question (« bonjour, combien de lettres ? ») : Tata répond à la question. */
    var SALUT = ["bonjour", "bonsoir", "salut", "coucou", "bjr", "bsr", "slt", "cc", "hello", "hi", "hey", "salam", "salamalekoum", "good", "morning", "evening", "afternoon", "yo"];
    var MERCI = ["merci", "mrc", "mci", "thanks", "thank", "thx", "ty"];
    var RESTE = ["tata", "beaucoup", "bcp", "you", "a", "toi", "vous", "madame", "maman", "much", "lot", "so", "very", "et", "and"];
    var reconnait = function (w, liste) {
      return liste.some(function (x) { return w === x || (x.length >= 3 && w.length >= 3 && w.charAt(0) === x.charAt(0) && distance(w, x) <= (x.length >= 6 ? 2 : 1)); });
    };
    var mots = n.split(/\s+/).filter(Boolean), salut = false, merci = false, k = 0;
    while (k < mots.length) {
      if (reconnait(mots[k], SALUT)) salut = true;
      else if (reconnait(mots[k], MERCI)) merci = true;
      else if (RESTE.indexOf(mots[k]) < 0 && !(mots[k].length === 4 && distance(mots[k], "tata") <= 1 && /^t/.test(mots[k]))) break;
      k++;
    }
    var simple = null;
    if (k === mots.length && (salut || merci)) simple = { texte: merci ? T.merci : T.salut };
    else if (k > 0 && k < mots.length) q = q.split(/\s+/).slice(k).join(" ");
    var fini = function (r) {
      att.innerHTML = rendu(r);
      HIST.push({ q: q, r: r }); garder();
      fil.scrollTop = fil.scrollHeight;
    };
    if (simple) { setTimeout(function () { fini(simple); }, 250); return; }
    var qui = intention(q);
    if (qui === "tata") { setTimeout(function () { fini({ texte: T.moi }); }, 250); return; }
    if (qui === "createur") {
      charger().then(function (d) {
        var r = repondreCreateur(d);
        if (r) setTimeout(function () { fini(r); }, 300); else suite(d);
      }).catch(function () { att.innerHTML = esc(T.charge); });
      return;
    }
    var c0 = questionChiffres(q);
    if (c0 || /(telecharg|download)/.test(norm(q))) {
      Promise.all([charger(), chargerStats()]).then(function (v) {
        var c = questionChiffres(q);
        if (c) { setTimeout(function () { fini({ html: repondreChiffres(c, v[1], v[0]) }); }, 300); return; }
        suite(v[0]);
      }).catch(function () { charger().then(suite).catch(function () { att.innerHTML = esc(T.charge); }); });
      return;
    }
    charger().then(suite).catch(function () { att.innerHTML = esc(T.charge); });
    function suite(d) {
      var r = repondre(q, d);
      if (!r) r = { texte: T.court };
      else if (r.rien) r = { texte: T.rien };
      else r = { e: r.e ? { p: r.e.p, t: r.e.t, s: r.e.s, a: r.e.a } : null, extrait: r.extrait, terme: r.terme,
        aussi: r.aussi.map(function (e) { return { p: e.p, t: e.t, s: e.s, a: e.a }; }), mot: r.mot ? { m: r.mot.m, s: r.mot.s } : null };
      setTimeout(function () { fini(r); }, 300);
    }
  }

  function ouvrir() {
    if (!fil.childNodes.length) afficherHist();
    fen.hidden = false; bouton.setAttribute("aria-expanded", "true"); bouton.classList.add("ouvert");
    charger().catch(function () {});
    setTimeout(function () { champ.focus(); fil.scrollTop = fil.scrollHeight; }, 30);
    try { sessionStorage.setItem(CLE + "-ouvert", "1"); } catch (e) {}
  }
  function fermer() {
    fen.hidden = true; bouton.setAttribute("aria-expanded", "false"); bouton.classList.remove("ouvert");
    try { sessionStorage.removeItem(CLE + "-ouvert"); } catch (e) {}
    bouton.focus();
  }
  bouton.addEventListener("click", function () { if (fen.hidden) ouvrir(); else fermer(); });
  fen.querySelector(".tata-fermer").addEventListener("click", fermer);
  fen.querySelector(".tata-effacer").addEventListener("click", function () { HIST = []; garder(); afficherHist(); champ.focus(); });
  fen.querySelector("form").addEventListener("submit", function (ev) {
    ev.preventDefault(); var q = champ.value; champ.value = ""; demander(q);
  });
  fil.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-tata-q]");
    if (b) demander(b.getAttribute("data-tata-q"));
  });
  fen.addEventListener("keydown", function (ev) { if (ev.key === "Escape") fermer(); });
  try { if (sessionStorage.getItem(CLE + "-ouvert") && window.innerWidth > 700) ouvrir(); } catch (e) {}
  window.AYNEHA_TATA = { ouvrir: ouvrir, demander: function (q) { ouvrir(); demander(q); } };
})();
