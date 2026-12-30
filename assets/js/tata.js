/* AYNEHA - Tata, l'assistante du site.
   Tata répond aux questions avec les phrases exactes du site : elle cherche dans l'index
   produit par _src/build.py à chaque construction (assets/data/recherche-fr.json / -en.json),
   donc elle suit le site toute seule, sans liste à tenir. Rien n'est envoyé à un serveur,
   et elle marche hors connexion. Elle n'invente rien : si la réponse n'est pas sur le site,
   elle le dit.
   Mots français et anglais (assets/data/mots-fr-en.json) : voir _src/donnees/LISEZMOI-mots.md (sources et licences).
   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
   SPDX-License-Identifier: GPL-3.0-or-later */
(function () {
  "use strict";
  if (document.querySelector(".tata-bouton")) return;
  var EN = (document.documentElement.lang || "fr").indexOf("en") === 0;
  var T = EN ? {
    sous: "AYNEHA assistant - answers with the site",
    ouvrir: "Ask TATA, the AYNEHA assistant", fermer: "Close", effacer: "Clear the conversation",
    ph: "Ask your question…", envoyer: "Send",
    bonjour: "Hello, I am TATA. Ask me a question about AYNEHA: I answer with what is written on the site.",
    idees: ["How many letters does AYNEHA have?", "How are tones written?", "Where can I download the keyboard?"],
    dapres: "From the page", lire: "Read on the page", aussi: "See also:",
    rien: "I did not find the answer on the site. Tell us your question on the “Your feedback” page, or write to contact@ayneha.org.", avis: "Give my feedback",
    salut: "Hello! Ask me your question about AYNEHA.",
    merci: "You are welcome.",
    vabien: "I am fine, thank you! Ask me your question about AYNEHA.",
    revoir: "Goodbye, and see you soon on AYNEHA!",
    court: "Ask me a question with at least one word, for example: “How are tones written?”",
    lexique: "In the glossary:", charge: "TATA could not read the site index. Please try again.",
    pourquoi: "Why AYNEHA?", lirePourquoi: "Read more", sensNon: "The site does not explain the meaning of the name AYNEHA yet. Here is what it says about AYNEHA:",
    capacites: "I can: answer your questions about AYNEHA with the pages of the site; translate a word (“child in Songhay”); write a text in AYNEHA (“write in AYNEHA: …”); convert a number (“" + new Date().getFullYear() + " in N'Ko”); calculate (“12 + 5”); give the time in AYNEHA; give the download figures and the number of petition signatures.",
    robot: "I am a small program of the AYNEHA website, not a person. I am not connected to any artificial intelligence: I look for my answers in the pages of the site, even offline.",
    origine: "I am part of the AYNEHA website, created by Mahamadou Issiaka MAIGA (MAIGUS). My name, TATA, is his mother's nickname: it pays tribute to her.",
    langues: "I understand French and English. For Songhay, I know the words of the site's glossary: ask for example “child in Songhay”.",
    moi: "My name is TATA. It is the nickname of the mother of the creator of AYNEHA, Mahamadou Issiaka MAIGA (MAIGUS): this name pays tribute to her. I answer your questions with what is written on the site."
  } : {
    sous: "l'assistante AYNEHA - répond avec le site",
    ouvrir: "Poser une question à TATA, l'assistante AYNEHA", fermer: "Fermer", effacer: "Effacer la conversation",
    ph: "Posez votre question…", envoyer: "Envoyer",
    bonjour: "Bonjour, je suis TATA. Posez-moi une question sur AYNEHA : je vous réponds avec ce qui est écrit sur le site.",
    idees: ["Combien de lettres a AYNEHA ?", "Comment écrire les tons ?", "Où télécharger le clavier ?"],
    dapres: "D'après la page", lire: "Lire sur la page", aussi: "Voir aussi :",
    rien: "Je n'ai pas trouvé la réponse sur le site. Dites-nous votre question sur la page « Votre avis », ou écrivez à contact@ayneha.org.", avis: "Donner mon avis",
    salut: "Bonjour ! Posez-moi votre question sur AYNEHA.",
    merci: "Avec plaisir.",
    vabien: "Je vais bien, merci ! Posez-moi votre question sur AYNEHA.",
    revoir: "Au revoir, et à bientôt sur AYNEHA !",
    court: "Posez-moi une question avec au moins un mot, par exemple : « Comment écrire les tons ? »",
    lexique: "Dans le lexique :", charge: "TATA n'a pas pu lire l'index du site. Réessayez.",
    pourquoi: "Pourquoi AYNEHA ?", lirePourquoi: "En savoir plus", sensNon: "Le site n'explique pas encore le sens du nom AYNEHA. Voici ce qu'il en dit :",
    capacites: "Je peux : répondre à vos questions sur AYNEHA avec les pages du site ; traduire un mot (« enfant en songhay ») ; écrire un texte en AYNEHA (« transcris en AYNEHA : … ») ; convertir un nombre (« " + new Date().getFullYear() + " en nko ») ; calculer (« 12 + 5 ») ; donner l'heure en AYNEHA ; donner les chiffres des téléchargements et le nombre de signatures de la pétition.",
    robot: "Je suis un petit programme du site AYNEHA, pas une personne. Je ne suis reliée à aucune intelligence artificielle : je cherche mes réponses dans les pages du site, même sans connexion.",
    origine: "Je fais partie du site AYNEHA, créé par Mahamadou Issiaka MAIGA (MAIGUS). Mon nom, TATA, est le surnom de sa mère : il lui rend hommage.",
    langues: "Je comprends le français et l'anglais. Pour le songhay, je connais les mots du lexique du site : demandez par exemple « enfant en songhay ».",
    moi: "Je m'appelle TATA. C'est le surnom de la mère du créateur de AYNEHA, Mahamadou Issiaka MAIGA (MAIGUS) : ce nom lui rend hommage. Je réponds à vos questions avec ce qui est écrit sur le site."
  };
  var src = (document.currentScript && document.currentScript.src) || "";
  var BASE = src.indexOf("assets/js/tata.js") > -1 ? src.split("assets/js/tata.js")[0] : "";
  /* les pages du site : en anglais, celles du dossier en/ (la pétition n'existe qu'en français) */
  function PAGE(p) { return BASE + (EN && !/^petition\.html/.test(p) ? "en/" : "") + p; }
  var CLE = "ayneha-tata-" + (EN ? "en" : "fr");

  /* Mots trop courants pour aider à trouver une réponse. */
  var VIDES = (EN
    ? "a an the of to in on at for from by with and or is are was were be been it its this that these those what which who whom whose how why when where can could do does did i you we they he she my your our their me us them there here as about into than then so if not no yes will would should may might have has had get got any some all much many more most please am im i'm let lets go doing does work works working can cannot cant manage able tell know want need but so also really very just write written use used ayneha"
    : "a au aux le la les l un une des de du d et ou est sont ce cet cette ces c ca que qu qui quoi quel quelle quels quelles comment pourquoi combien ou quand est il elle on je j tu vous nous ils elles mon ma mes ta tes son sa ses notre nos votre vos leur leurs sur pour par avec dans en pas ne n plus y se s me m te t lui faire fait peut peux puis dois doit faut avoir etre ai as avez a-t-il t-il t-elle svp sil plait note noter notent noté marque marquer placer obtenir arrive arriver arrivons reussir reussis peux pouvez pouvoir peut faut fais fait faites suis es til liste listes tout toute toutes tous site signaler envoyer prendre mettre donner voir aller venir marcher marche fonctionne fonctionner possible mais donc alors aussi encore bien tres vraiment juste stp kel kelle koi ki ke pk pq cmt dire dites savoir veux voudrais aimerais trouver trouve ecrire ecrit utiliser utilise besoin est-ce qu-est-ce n-est-ce quoi ayneha y-a-t-il ya"
  ).split(" ");
  var SANS = {}; VIDES.forEach(function (m) { SANS[m] = 1; });

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'");
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  /* Quelques mots de la question dits autrement sur le site. */
  /* Mots des visiteurs -> mots du site. « a|b » : l'un ou l'autre suffit. La liste sert de dictionnaire
     des façons de dire : elle ne nomme aucune page, donc elle suit le site quand il change. */
  var AUTRE = EN ? {
    u: "you", ur: "your", r: "are", pls: "please", plz: "please", app: "application", apps: "application",
    dictionary: "dico|dictionary", glossary: "glossary|lexique", donate: "support", donation: "support", fund: "support", help: "support|help",
    ads: "advert|ads", advertising: "advert", teacher: "teach", teachers: "teach", school: "school|teach",
    journalist: "press", journalists: "press", media: "press", researcher: "research|press", research: "research|press", cite: "cite|citation|doi",
    bug: "feedback", problem: "feedback|problem", suggestion: "feedback", learn: "learn|start", beginner: "start|learn", start: "start|learn",
    cost: "free", costs: "free", price: "free", pay: "free", paid: "free", charge: "free",
    capital: "capital|uppercase|lowercase|upper or lower case|upper case", uppercase: "uppercase|capital|upper case|upper or lower", lowercase: "lowercase|lower case",
    accent: "accent|diacritic", accents: "accent|diacritic", diacritic: "diacritic|accent", diacritics: "diacritic|accent", diacritical: "diacritic|accent", direction: "right|left|direction", way: "right|left|way",
    number: "digit|number", numbers: "digit|number", zero: "zero|digit", kid: "child", kids: "child", children: "child",
    network: "internet|connection|network|bluetooth", wifi: "internet|connection", secure: "secur|encrypt|trust|data", safe: "trust|secur|safe",
    news: "new|news|already done|update", soon: "soon|coming", photo: "photo|image|press kit", picture: "photo|image",
    variety: "variety|dialect", dialect: "variety|dialect", privacy: "privacy", data: "data|personal|collect", feedback: "feedback|opinion"
  } : {
    appli: "application", applis: "application", app: "application", apps: "application", aplication: "application", aplli: "application",
    cb: "combien", cbn: "combien", kan: "quand", kand: "quand", ya: "y", tjr: "toujours", pr: "pour", ds: "dans", tt: "tout",
    dictionnaire: "dico|dictionnaire", dictionaire: "dico|dictionnaire",
    don: "soutenir", dons: "soutenir", donation: "soutenir", financer: "soutenir|financ", aider: "soutenir|aide", aide: "soutenir|aide",
    pub: "publicite", pubs: "publicite", mail: "contact|e-mail", email: "contact|e-mail", courriel: "contact|e-mail", adresse: "contact|e-mail", joindre: "contact",
    enseignant: "enseign", enseignante: "enseign", professeur: "enseign", prof: "enseign", maitre: "enseign", instituteur: "enseign", ecole: "enseign|ecole", classe: "enseign|classe",
    journaliste: "presse", journalistes: "presse", media: "presse", medias: "presse",
    chercheur: "chercheur|recherche|presse", chercheurs: "chercheur|recherche|presse", linguiste: "linguiste|recherche|presse", etudiant: "etudiant|recherche|presse",
    citer: "citer|citation|doi", citation: "citer|citation|doi", article: "citer|citation|doi|article", reference: "citer|citation|doi",
    facebook: "suivre|facebook", whatsapp: "suivre|whatsapp",
    bug: "avis", bugs: "avis", probleme: "avis|probleme", erreur: "avis|erreur", suggestion: "avis", idee: "avis|idee",
    integrer: "developpeur|integr", integration: "developpeur|integr", api: "developpeur|api",
    difference: "distingu", differences: "distingu", differe: "distingu", distinguer: "distingu",
    reconnu: "reconnaissance", reconnue: "reconnaissance", officiel: "reconnaissance|officiel", officielle: "reconnaissance|officiel",
    dangereux: "confiance|danger", danger: "confiance|danger", virus: "confiance|virus", securite: "confiance|securi|chiffr", securise: "securi|chiffr|confiance", piratage: "confiance|securi",
    iphone: "iphone|ios", ios: "iphone|ios", traduire: "lexique|dico|tradui", traduction: "lexique|dico|tradui",
    debut: "commenc|debut|apprendre", debuter: "commenc|debut|apprendre", debutant: "commenc|debut|apprendre", commencer: "commenc|debut", demarrer: "commenc|debut",
    sens: "droite|gauche|sens", direction: "droite|gauche|direction",
    diacritique: "accent|diacritique", diacritiques: "accent|diacritique",
    majuscule: "majuscul|minuscul", majuscules: "majuscul|minuscul", chiffre: "chiffre|nombre", nombre: "nombre|chiffre", numero: "chiffre|nombre", zero: "zero|chiffre",
    gamin: "enfant", gamins: "enfant", eleve: "enfant|eleve|apprenant", eleves: "enfant|eleve|apprenant",
    reseau: "internet|connexion|reseau|bluetooth", wifi: "internet|connexion", data: "internet|connexion|donnee",
    donnee: "donnee|personnel|collect", donnees: "donnee|personnel|collect",
    nouveaute: "nouveau|nouveaute|deja fait|mise a jour", nouveautes: "nouveau|nouveaute|deja fait|mise a jour", nouveau: "nouveau|nouveaute",
    bientot: "bientot|prochain", prochainement: "bientot|prochain", futur: "bientot|prochain",
    photo: "photo|image|kit", photos: "photo|image|kit", image: "image|photo",
    rediger: "editeur|ecrire|rediger", document: "document|editeur", texte: "texte|editeur",
    autorisation: "autorisation|inconnu|permission", inconnues: "autorisation|inconnu|permission", permission: "autorisation|permission",
    signature: "sign", signatures: "sign", signer: "sign",
    coute: "gratuit", coutent: "gratuit", cout: "gratuit", prix: "gratuit", payant: "gratuit", payante: "gratuit", payer: "gratuit", gratuite: "gratuit",
    variete: "variete|parler|dialecte", dialecte: "variete|parler|dialecte", parler: "variete|parler|dialecte", parlers: "variete|parler|dialecte",
    kel: "quel"
  };
  /* Racine d'un mot : « téléchargée », « téléchargés », « télécharger » donnent « telecharg ». */
  function racine(m) {
    if (/^\d+$/.test(m)) return m;
    var fins = EN ? ["ings", "ing", "ies", "ed", "es", "s"] : ["ements", "ement", "ations", "ation", "ees", "ee", "es", "er", "ez", "ent", "ir", "e", "s", "x"];
    for (var i = 0; i < fins.length; i++) {
      var f = fins[i];
      if (m.length - f.length >= (f === "ir" ? 5 : 4) && m.slice(-f.length) === f) {
        var r = m.slice(0, -f.length);
        /* féminins : « muette » -> « muet », « nouvelle » -> « nouvel », « ancienne » -> « ancien » */
        if (!EN && /(tt|ll|nn)$/.test(r)) r = r.slice(0, -1);
        if (!EN && /iv$/.test(r)) r = r.slice(0, -1) + "f";
        return r;
      }
    }
    if (m.length === 4 && /s$/.test(m)) return m.slice(0, 3);
    return m;
  }
  var SANS_R = null;
  var PHRASES = EN
    ? [[/\b(take|taking|write) notes?\b/g, " notebook "], [/\bwithout (internet|connection)\b|\boff ?line\b/g, " connection|internet|offline "], [/\b(in|on|with) (word|libre ?office|writer)\b/g, " libreoffice "],
       [/\b(my|your|a|the) (name|first name|nickname)\b/g, " name|nickname "],
       [/\b(the letter|letter|the sound|sound|the|no) u\b|\bu (sound|in ayneha|pronounced)\b|\boo (in|sound)\b|^u ?\??$/g, " pronounc letter "]]
    : [[/\b(prendre|ecrire) des notes?\b/g, " carnet "], [/\b(sans|pas d) ?(internet|connexion|reseau)\b|\bhors (ligne|connexion)\b/g, " connexion|internet "],
       [/\bn ?'? ?ko\b/g, " n'ko "], [/\b(dans|sur|avec|sous) (word|libre ?office|writer|open ?office)\b/g, " libreoffice "],
       [/\b(mon|ton|son|votre|leur|un|le) (nom|prenom|pseudo)\b/g, " nom|prenom|pseudo "],
       /* « les lettres muettes », « voyelle nasale », « consonne double » : ce sont les accents de AYNEHA */
       [/\b(?:lettres?|consonnes?|voyelles?|sons?) (muet|muette|muets|muettes|double|doubles|doublee|doublees|nasale|nasales|nasalisee|nasalisees|ouverte|ouvertes|ouvert)\b/g, " accent $1 "],
       [/\breseaux? sociaux\b|\b(sur|les) reseaux\b/g, " suivre|tiktok|facebook "], [/\b(installer|mettre|ajouter) (le|ce) site\b/g, " ecran|installer|home "],
       [/\bsources? inconnues?\b/g, " autorisation|inconnu|permission|install "], [/\bquoi de neuf\b/g, " nouveau|nouveaute|deja fait "],
       [/\b(quel|quelle|quels|lequel|laquelle|ke?l|kelle) (songhay|variete|parler|dialecte)\b/g, " variete|parler|dialecte "],
       /* la lettre U : « le u », « le son u », « u se prononce comment », « pas de u ? », « ou en ayneha » */
       [/\b(la lettre|lettre|le son|son|le|du|un|pas de) u\b|\bu (se prononce|se dit|en ayneha|ayneha|francais)\b|\b(ou|u) (en|dans) ayneha\b|^u ?\??$/g, " prononc lettre "]];
  function termes(q) {
    PHRASES.forEach(function (ph) { q = norm(q).replace(ph[0], ph[1]); });
    if (!SANS_R) { SANS_R = {}; VIDES.forEach(function (m) { if (m.length > 4) SANS_R[racine(m)] = 1; }); }
    var vus = {}, out = [];
    norm(q).split(/[^a-z0-9\u00e0-\u024f|-]+/).forEach(function (m) {
      if (m.indexOf("|") > -1) { if (!vus[m]) { vus[m] = 1; out.push(m); } return; }
      m = m.replace(/^-+|-+$/g, "");
      if (m.length < 2 || SANS[m]) return;
      if (AUTRE[m]) m = AUTRE[m];
      else if (AUTRE[racine(m)]) m = AUTRE[racine(m)];
      if (SANS[m]) return;
      if (m.indexOf("|") > -1) { if (!vus[m]) { vus[m] = 1; out.push(m); } return; }
      m = racine(m);
      if (SANS_R[m]) return; /* pluriels : « lettres » trouve « lettre » */
      if (!vus[m]) { vus[m] = 1; out.push(m); }
    });
    return out;
  }
  /* Nombre de mots du texte qui commencent par le terme. */
  function compte(t, n) {
    if (t.indexOf("|") > -1) return Math.max.apply(null, t.split("|").map(function (x) { return compte(x, n); }));
    var c = 0, i = n.indexOf(t), court = t.length <= 3;
    while (i > -1 && c < 4) {
      var apres = n.charAt(i + t.length), fin = !/[a-z0-9]/.test(apres) || (apres === "s" && !/[a-z0-9]/.test(n.charAt(i + t.length + 1)));
      if ((i === 0 || !/[a-z0-9]/.test(n.charAt(i - 1))) && (!court || fin)) c++;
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
      d.mots.forEach(function (m) { norm(m.s).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length > 3) v[w] = 1; }); });
      d._vocab = Object.keys(v);
    }
    if (t.length < 5 || t.indexOf("|") > -1 || /^\d+$/.test(t) || d._vocab.some(function (w) { return w.indexOf(t) === 0; })) return t;
    var max = t.length >= 7 ? 2 : 1, best = null, bd = 9;
    d._vocab.forEach(function (w) {
      if (Math.abs(w.length - t.length) > 3) return;
      if (w.charAt(0) !== t.charAt(0)) return;
      var dd = distance(t, w);
      if (dd < bd) { bd = dd; best = w; }
    });
    return best && bd <= max ? racine(best) : t;
  }
  var PRIVE = /(confidentialite|vie privee|donnees|donnee perso|cookie|privacy|personal data|traceur|collect|gard\w* (mes|vos|les) donn|keep my data)/;
  /* Fautes de frappe sur les mots entiers, avant de les ramener à leur racine (« ordinatuer » -> « ordinateur ») */
  function corrigerPhrase(q, d) {
    corriger("xxxxx", d); /* prépare le vocabulaire du site */
    return norm(q).replace(/[a-z]{5,}/g, function (w) {
      if (SANS[w] || AUTRE[w] || AUTRE[racine(w)] || d._vocab.indexOf(w) > -1) return w;
      if (d._vocab.some(function (v) { return v.indexOf(w) === 0; })) return w;
      var best = null, bd = 9, max = w.length >= 7 ? 2 : 1;
      d._vocab.forEach(function (v) {
        if (v.charAt(0) !== w.charAt(0) || Math.abs(v.length - w.length) > max) return;
        var dd = distance(w, v); if (dd < bd) { bd = dd; best = v; }
      });
      return best && bd <= max ? best : w;
    });
  }
  function repondre(q, d) {
    q = corrigerPhrase(q, d);
    var nq = norm(q);
    var ts = termes(q).map(function (t) { return corriger(t, d); });
    /* « c'est quoi AYNEHA ? » : le seul mot utile est AYNEHA lui-même */
    if (!ts.length && /ayneha/.test(nq)) ts = ["ayneha"];
    if (ts.length === 1 && ts[0] === "ayneha") {
      /* « AYNEHA ? », « ayneh ?? », « c'est quoi AYNEHA » : la présentation de la FAQ */
      var pres = null;
      d.pages.forEach(function (e) {
        if (pres) return;
        var ph = e.x.split(/(?<=[.!?…])\s+/);
        ph.forEach(function (p, i) { if (!pres && /^(qu'est-ce que|what is) ayneha ?\?$/.test(norm(p).trim()) && ph[i + 1]) pres = { e: e, txt: p + " " + ph[i + 1] + (ph[i + 2] && !/\?$/.test(ph[i + 2]) ? " " + ph[i + 2] : "") }; });
      });
      if (pres) return { e: pres.e, extrait: nettoyer(pres.txt), terme: "AYNEHA", aussi: [], mot: null };
    }
    if (!ts.length) return null;
    var N = d.pages.length, idf = {};
    ts.forEach(function (t) {
      var df = 0;
      d.pages.forEach(function (e) { if (compte(t, e._t + " " + e._s + " " + e._x)) df++; });
      /* un mot que le site ne dit jamais pèse lourd : la question parle sans doute d'autre chose */
      idf[t] = df ? Math.log(1 + N / df) : Math.log(1 + N) * 1.5;
    });
    var total = 0; ts.forEach(function (t) { total += idf[t]; });
    var NOMBRE = /\b(combien|cb|how many|how much)\b/.test(nq);
    var egal = function (w, t) { return w === t || (w.indexOf(t) === 0 && w.length - t.length <= 2); };
    var prive = PRIVE.test(nq) || ts.some(function (t) { return PRIVE.test(t); });
    var trouves = [];
    d.pages.forEach(function (e) {
      var sc = 0, vus = 0, poids = 0;
      var fichier = norm(e.p.replace(/\.html$/, "")).split("-");
      ts.forEach(function (t) {
        var x = compte(t, e._x), s = compte(t, e._s), ti = compte(t, e._t);
        var f = fichier.some(function (w) { return w.indexOf(t) === 0 || (t.length > 4 && t.indexOf(w) === 0 && w.length > 3); });
        if (x || s || ti || f) { vus++; poids += idf[t]; }
        sc += (Math.min(x, 2) + 4 * Math.min(s, 1) + 2 * Math.min(ti, 1) + 3 * (f ? 1 : 0)) * idf[t];
      });
      if (!vus) return;
      sc *= Math.pow(total ? poids / total : 0, 2);
      if (NOMBRE && /\d/.test(e.s + " " + e.x.slice(0, 200))) sc *= /\d/.test(e.s) ? 1.8 : 1.3;
      if (!e.s && ts.some(function (t) { return compte(t, e._t) || e.p.indexOf(t) === 0; })) sc *= ts.length === 1 ? 3 : 1.5; /* « c'est quoi X ? » : l'introduction de la page X */
      if (ts.some(function (t) { return fichier.some(function (w, i) { return (i > 0 || fichier.length === 1) && egal(w, t); }); })) sc *= 1.5; /* le nom exact de la page */
      if (fichier[0] === "ayneha" && /\bayneha\b/.test(nq) && ts.some(function (t) { return fichier.some(function (w, i) { return i > 0 && egal(w, t); }); })) sc *= 1.6; /* « AYNEHA Calc » */
      if (fichier[0] === "ayneha" && /\b(android|apk|application|appli|app|telephone|portable|smartphone|play store|palm store)\b/.test(nq)) sc *= 1.5;
      if (fichier.length === 1 && ts.some(function (t) { return fichier[0].indexOf(t) === 0; })) sc *= 1.6; /* « confidentialité » : la page générale */
      if ((e.x.match(/ · /g) || []).length > 6) sc *= 0.5; /* tableau : moins clair qu'une phrase */
      /* pages de confidentialité et mentions légales : seulement quand on parle de données, de vie privée... */
      if (/^confidentialite/.test(e.p) && !prive) sc *= 0.05;
      if (/^confidentialite/.test(e.p) && prive) {
        var app = fichier.slice(1).filter(function (w) { return w !== "ayneha"; });
        var nommee = app.length && ts.some(function (t) { return app.some(function (w) { return egal(w, t); }); });
        if (/^confidentialite(-site)?\.html$/.test(e.p)) sc *= 2; else if (!nommee) sc *= 0.4;
      }
      if (/^(captures d'ecran|screenshots)$/.test(e._s)) sc *= 0.35;
      if (e.x.length > 2000) sc *= 0.75; /* très longue liste : la réponse y est noyée */
      if (e.p === "developpeurs.html" && !/(develop|code|api|integr|programm|npm|javascript|librair|script|site web|website)/.test(nq)) sc *= 0.5;
      if (!e.s && ts.every(function (t) { return compte(t, e._x); })) sc *= 1.15; /* l'introduction d'une page qui reprend toute la question */ /* légendes d'images : rarement une réponse */
      if (/^mentions/.test(e.p) && !prive && !/(mention|legal|hebergement|heberge|editeur du site|propriete|droit)/.test(nq)) sc *= 0.3;
      /* les publications de la page presse répètent les titres des livres : moins utiles qu'une vraie page */
      if (e.p === "presse.html" && /^(apprendre ayneha|mon imagier|learn ayneha|my ayneha)/.test(e._s)) sc *= 0.4;
      trouves.push({ e: e, sc: sc, vus: vus });
    });
    /* Questions déjà posées sur le site (FAQ, « Une question ? ») : si l'une reprend tous les mots
       de la question, c'est sa réponse qui est donnée. */
    var faq = null;
    d.pages.forEach(function (e) {
      if (/^confidentialite/.test(e.p) && !prive) return;
      var ph = e.x.split(/(?<=[.!?…])\s+/);
      if (/\?$/.test(e.s)) ph = [e.s].concat(ph);
      ph.forEach(function (p, i) {
        if (!/\?$/.test(p) || p.length > 140 || !ph[i + 1]) return;
        var n = norm(p), ok = 0, w = 0;
        ts.forEach(function (t) { if (compte(t, n)) { ok++; w += idf[t]; } });
        if (ok < ts.length) return;
        var longueur = n.split(/\s+/).length;
        var note = w * 10 - longueur * 0.3;
        if (!faq || note > faq.note) faq = { note: note, e: e, i: i, ph: ph };
      });
    });
    trouves.sort(function (a, b) { return b.sc - a.sc; });
    /* Les mots de la question doivent être proches les uns des autres dans le passage,
       sinon ce n'est pas une vraie réponse (mots éparpillés dans une longue liste). */
    /* (au moins 60 % du poids de la question : un mot très courant peut manquer, pas un mot rare) */
    trouves = trouves.slice(0, 30).filter(function (o) { o.pr = proches(o.e, ts, idf); return o.pr >= total * 0.6 - 1e-9; });
    var mot = null;
    ts.forEach(function (t) { d.mots.forEach(function (m) { if (!mot && m._m === t) mot = m; }); });
    /* « comment dit-on père en songhay ? » : on cherche le sens dans le lexique */
    if (!mot && (/\b(dit|dire|dis|appelle|appelle t on|say|said|called|translate|traduire|traduction)\b/.test(nq) || /\b(mot|word) (pour|for|de)\b/.test(nq))) {
      ts.forEach(function (t) {
        if (mot || /^(songhay|dit|dire|veut|vouloir|want|mean|means|signifie)$/.test(t)) return;
        d.mots.forEach(function (m) { if (!mot && norm(m.s).split(/[^a-z0-9]+/).indexOf(t) > -1) mot = m; });
        if (!mot) d.mots.forEach(function (m) { if (!mot && norm(m.s).split(/[^a-z0-9]+/).some(function (w) { return w.indexOf(t) === 0 && w.length - t.length <= 2; })) mot = m; });
      });
      if (mot) return { mot: mot, aussi: [] };
    }
    var best = trouves[0];
    if (faq && (!best || faq.e === best.e || best.vus < ts.length || ts.length >= 2 || ts[0] === "ayneha")) {
      var txt = faq.ph[faq.i] + " " + faq.ph[faq.i + 1];
      if (txt.length < 150 && faq.ph[faq.i + 2] && !/\?$/.test(faq.ph[faq.i + 2])) txt += " " + faq.ph[faq.i + 2];
      var autres = trouves.filter(function (o) { return o.e.p !== faq.e.p; }).slice(0, 2).map(function (o) { return o.e; });
      return { e: faq.e, extrait: nettoyer(txt), terme: ts.slice().sort(function (a, b) { return idf[b] - idf[a]; })[0], aussi: autres, mot: mot, mode: "faq" };
    }
    /* Il faut que le passage contienne l'essentiel de la question (au moins 2 mots sur 3). */
    var assez = !!best;
    if (!assez && !mot) return { rien: true };
    var r = { mot: mot, aussi: [] };
    if (assez) {
      r.e = best.e;
      r.mode = best.e.s && ts.some(function (t) { return compte(t, best.e._s); }) ? "section" : (!best.e.s ? "intro" : "");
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
  function nettoyer(txt) {
    return txt.replace(/^(En savoir plus|Learn more|Read more|Voir les étapes|See the steps)\s+/i, "").replace(/\s+(En savoir plus|Learn more|Read more)$/i, "").trim();
  }

  /* Poids des mots de la question trouvés ensemble (titre, section ou un même morceau de texte). */
  function proches(e, ts, idf) {
    var fixes = 0, pos = [], fichier = norm(e.p.replace(/\.html$/, "")).split("-");
    var poids = function (k) { return idf ? idf[ts[k]] : 1; };
    ts.forEach(function (t, k) {
      if (compte(t, e._t) || compte(t, e._s) || fichier.some(function (w) { return w.indexOf(t) === 0; })) { fixes += poids(k); return; }
      t.split("|").forEach(function (a) {
        var i = e._x.indexOf(a);
        while (i > -1) {
          if (i === 0 || !/[a-z0-9]/.test(e._x.charAt(i - 1))) pos.push([i, k]);
          i = e._x.indexOf(a, i + a.length);
        }
      });
    });
    pos.sort(function (a, b) { return a[0] - b[0]; });
    var max = 0;
    for (var a = 0; a < pos.length; a++) {
      var vus = {}, n = 0;
      for (var b = a; b < pos.length && pos[b][0] - pos[a][0] <= 220; b++) if (!vus[pos[b][1]]) { vus[pos[b][1]] = 1; n += poids(pos[b][1]); }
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
      '<a class="tata-lien" href="' + esc(PAGE(page)) + '">→ ' + esc(T.lire + " " + titrePageLien) + "</a>";
    return h;
  }

  /* Distance d'édition (fautes de frappe : une lettre en trop, en moins ou changée). */
  function distance(a, b) {
    /* deux lettres inversées (« ordinatuer ») comptent pour une seule faute */
    if (a === b) return 0;
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      var c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[m][n];
  }

  /* ---------- Traduire : « enfant en songhay », « enfant en ayneha », « comment dit-on père ? »,
     « baaba » (mot songhay) - le mot, son écriture AYNEHA et les autres mots du lexique où il apparaît ---------- */
  var ALPHA = null;
  function chargerAlphabet() {
    if (window.Ayneha && window.Ayneha.transcribe) return Promise.resolve();
    if (ALPHA) return ALPHA;
    ALPHA = new Promise(function (ok) {
      var sc = document.createElement("script"); sc.src = BASE + "assets/js/ayneha.js";
      sc.onload = sc.onerror = function () { ok(); }; document.head.appendChild(sc);
    });
    return ALPHA;
  }
  function enAyneha(m) {
    try { return window.Ayneha && Ayneha.transcribe ? Ayneha.transcribe(m).text : ""; } catch (e) { return ""; }
  }
  function questionTraduction(q, d) {
    var n = norm(q).replace(/[?!.,;:«»"]/g, " ").replace(/\s+/g, " ").trim(), mot = null, sens = "fr";
    var m;
    if ((m = n.match(/^(?:comment (?:on )?(?:dit|dire|ecrit|ecrire)(?: on)?|comment se dit|comment s ecrit|traduire|traduction de|traduis|traduit|how (?:do you|to) (?:say|write)|translate|what is)\s+(?:le mot |the word |l |le |la |les |un |une |a |an |the )?(.+?)(?:\s+(?:en|in)\s+(?:songhay|ayneha|songhai|sonrai))?$/))) mot = m[1];
    else if ((m = n.match(/^(?:le mot |the word |l |le |la |les |un |une |a |an |the )?(.+?)\s+(?:en|in|on)\s+(?:songhay|ayneha|songhai|sonrai)(?:\s+(?:c est quoi|svp|stp|please))?$/))) mot = m[1];
    else if ((m = n.match(/^(?:mot|word)\s+(?:pour|for|de)\s+(.+)$/))) mot = m[1];
    if (mot) mot = mot.replace(/^(le mot|the word|l|le|la|les|un|une|a|an|the)\s+/, "").trim();
    /* un mot songhay tapé seul (ex. « baaba ») */
    if (!mot) {
      var seul = d.mots.filter(function (x) { return x._m === n; });
      if (seul.length) { mot = n; sens = "songhay"; }
    }
    if (!mot || mot.split(" ").length > 4 || mot.length < 2) return null;
    var explicite = sens === "songhay" || /\b(en|in) (songhay|ayneha|songhai|sonrai)\b|\b(dit|dire|se dit|traduire|traduction|traduis|traduit|say|translate)\b|^(mot|word) /.test(n);
    return { mot: mot, sens: sens, explicite: explicite };
  }
  /* Les sens du lexique dans l'autre langue (« traduit dog » sur une page en français, et l'inverse) */
  var AUTRE_LEXIQUE = null;
  function chargerAutreLexique() {
    if (AUTRE_LEXIQUE) return Promise.resolve(AUTRE_LEXIQUE);
    return fetch(BASE + "assets/data/recherche-" + (EN ? "fr" : "en") + ".json").then(function (r) { return r.json(); })
      .then(function (x) { AUTRE_LEXIQUE = x.mots.map(function (m) { return { m: m.m, s: m.s, _m: norm(m.m) }; }); return AUTRE_LEXIQUE; })
      .catch(function () { return []; });
  }
  /* Mot songhay écrit à la française ou sans signes : « djiney », « tchiri », « haari »... */
  function sansSignes(w) {
    return norm(w).replace(/ŋ/g, "ng").replace(/ɲ/g, "ny").replace(/[ɛ]/g, "e").replace(/[ɔ]/g, "o").replace(/š/g, "sh")
      .replace(/tch/g, "c").replace(/dj/g, "j").replace(/ch/g, "sh").replace(/ou/g, "u").replace(/gn/g, "ny").replace(/(.)\1+/g, "$1").replace(/[^a-z ]/g, "");
  }
  function chercherSonghay(mot, d) {
    var c = sansSignes(mot);
    if (c.length < 3) return [];
    var exacts = d.mots.filter(function (x) { return sansSignes(x.m) === c; });
    if (exacts.length) return exacts;
    return d.mots.filter(function (x) { var y = sansSignes(x.m); return c.length >= 4 && Math.abs(y.length - c.length) <= 1 && y.charAt(0) === c.charAt(0) && distance(y, c) <= 1; }).slice(0, 4);
  }
  function repondreTraduction(t, d) {
    var cible = norm(t.mot), cibleR = racine(cible);
    var mots = function (txt) { return norm(txt).split(/[^a-z0-9']+/).filter(Boolean); };
    var parties = function (s) { return norm(s).split(/\s*[\/,;()]\s*/).map(function (x) { return x.trim(); }).filter(Boolean); };
    var principaux = [], autres = [];
    if (t.sens === "songhay") {
      d.mots.forEach(function (x) { if (x._m === cible) principaux.push(x); });
      d.mots.forEach(function (x) { if (principaux.indexOf(x) < 0 && mots(x.m).indexOf(cible) > -1) autres.push(x); });
    } else {
      /* le sens est exactement ce mot (« enfant », ou « enfant / fils / fille ») */
      d.mots.forEach(function (x) { if (parties(x.s).some(function (p) { return p === cible || racine(p) === cibleR; })) principaux.push(x); });
      /* le mot apparaît dans d'autres sens (mot entier : « eau » ne prend pas « peau ») */
      d.mots.forEach(function (x) {
        if (principaux.indexOf(x) > -1) return;
        if (mots(x.s).some(function (w) { return w === cible || racine(w) === cibleR; })) autres.push(x);
      });
      /* et les expressions songhay qui contiennent le mot trouvé (ex. « zãka no ») */
      principaux.forEach(function (p) {
        d.mots.forEach(function (x) { if (x !== p && principaux.indexOf(x) < 0 && autres.indexOf(x) < 0 && mots(x.m).indexOf(p._m) > -1 && x._m !== p._m) autres.push(x); });
      });
    }
    if (!principaux.length && !autres.length) return null;
    if (!principaux.length && !t.explicite) return null; /* « comment écrire les tons ? » n'est pas une demande de traduction */
    var ligne = function (x, grand) {
      return "<li><b>" + esc(x.m) + "</b><small>" + esc(x.s) + '</small><span class="ay' + (grand ? " tata-ay-grand" : "") + '">' + esc(enAyneha(x.m)) + "</span></li>";
    };
    var h = '<small class="tata-source">' + esc(EN ? "From the Songhay glossary:" : "D'après le lexique songhay :") + "</small>";
    if (principaux.length) h += '<ul class="tata-mots">' + principaux.slice(0, 4).map(function (x) { return ligne(x, true); }).join("") + "</ul>";
    else h += "<p>" + esc(EN ? "The glossary has no entry for exactly this word, but it appears in:" : "Le lexique n'a pas ce mot tout seul, mais on le trouve dans :") + "</p>";
    if (autres.length) {
      if (principaux.length) h += '<small class="tata-source">' + esc(EN ? "Also in other words and expressions:" : "On le retrouve aussi dans d'autres mots et expressions :") + "</small>";
      h += '<ul class="tata-mots">' + autres.slice(0, 8).map(function (x) { return ligne(x, false); }).join("") + "</ul>";
      if (autres.length > 8) h += '<small class="tata-aussi">' + esc((EN ? "and " : "et ") + (autres.length - 8) + (EN ? " more in the glossary" : " autres dans le lexique")) + "</small>";
    }
    h += '<a class="tata-lien" href="' + esc(PAGE("lexique.html?q=" + encodeURIComponent(t.sens === "songhay" ? t.mot : t.mot))) + '">→ ' + esc(EN ? "See in the glossary" : "Voir dans le lexique") + "</a>";
    return { html: h, type: "traduction" };
  }

  /* ---------- Mots français et anglais (assets/data/mots-fr-en.json, chargé seulement si besoin) ----------
     Pour faire la différence entre un mot français ou anglais et un mot songhay écrit en lettres latines. */
  var MOTS = null;
  function chargerMots() {
    if (MOTS) return Promise.resolve(MOTS);
    return fetch(BASE + "assets/data/mots-fr-en.json").then(function (r) { return r.json(); }).then(function (x) {
      MOTS = { fr: {}, en: {}, parTaille: {} };
      ["fr", "en"].forEach(function (l) {
        (x[l] || "").split(" ").forEach(function (w) {
          if (!w) return;
          MOTS[l][w] = 1;
          var k = w.length + w.charAt(0);
          (MOTS.parTaille[k] = MOTS.parTaille[k] || []).push([w, l]);
        });
      });
      return MOTS;
    }).catch(function () { MOTS = { fr: {}, en: {}, parTaille: {} }; return MOTS; });
  }
  /* « fr », « en », « songhay » ou "" (inconnu). Les lettres ɛ ɔ ŋ ɲ š et les voyelles nasales sont du songhay ;
     un mot du lexique songhay passe avant les listes ; une faute d'une lettre est reconnue (mots de 5 lettres et plus). */
  function langueMot(w, d) {
    var m = norm(w).replace(/[^a-z'\u0254\u025b\u014b\u0272\u0161-]/g, "");
    if (!m) return "";
    if (/[\u0254\u025b\u014b\u0272\u0161]/.test(m) || /[ãẽĩõũ]/.test(w)) return "songhay";
    if (d && d.mots.some(function (x) { return x._m === m; })) return "songhay";
    if (!MOTS) return "";
    if (MOTS.fr[m]) return "fr";
    if (MOTS.en[m]) return "en";
    if (m.length >= 5) {
      for (var dl = -1; dl <= 1; dl++) {
        var liste = MOTS.parTaille[(m.length + dl) + m.charAt(0)] || [];
        for (var i = 0; i < liste.length; i++) if (distance(liste[i][0], m) <= 1) return liste[i][1];
      }
    }
    return "";
  }

  /* ---------- Les outils du site, directement dans la conversation ----------
     Transcrire, convertir un nombre, calculer, l'heure : Tata fait le travail avec les mêmes fichiers
     que les outils (ayneha.js, nombres.js) et donne le lien pour continuer dans l'outil. */
  function chargerScript(f, test) {
    if (test()) return Promise.resolve();
    return new Promise(function (ok) {
      var sc = document.createElement("script"); sc.src = BASE + "assets/js/" + f;
      sc.onload = sc.onerror = function () { ok(); }; document.head.appendChild(sc);
    });
  }
  function chargerNombres() {
    return chargerAlphabet().then(function () { return chargerScript("nombres.js", function () { return !!window.AynehaNombres; }); });
  }
  function continuer(page, txt) { return '<a class="tata-lien" href="' + esc(PAGE(page)) + '">→ ' + esc(txt) + "</a>"; }
  var PUA = /[\u{F0000}-\u{FFFFD}]/u;

  /* Transcrire : « transcris en AYNEHA : hantum », « écris hantum en ayneha », « ayneha: bonjour », un texte AYNEHA collé */
  function questionTranscrire(q, brut) {
    if (PUA.test(brut) && brut.replace(/[\s\u{F0000}-\u{FFFFD}.,;:!?«»"'-]/gu, "").length < 3) return { texte: brut.trim(), sens: "ayneha" };
    var n = q, m;
    var verbe = "(?:transcri\\w*|ecri\\w*|ecrit|mets?|mettre|met|convert\\w*|tape\\w*|transcribe\\w*|write|convert|put|type)";
    var re1 = new RegExp("^" + verbe + "?\\s*(?:le mot |le texte |la phrase |mon nom |the word |the text |my name )?(?:en|in)\\s+(?:lettres? |letters? )?ayneha\\s*[:\\-]\\s*(.+)$");
    var re2 = new RegExp("^" + verbe + "\\s+(?:le mot |le texte |la phrase |the word |the text )?[«\"']?(.+?)[»\"']?\\s+(?:en|in)\\s+(?:lettres? |letters? )?ayneha$");
    var re3 = new RegExp("^" + verbe + "\\s*(?:en|in)\\s+ayneha\\s+(.+)$");
    var re4 = /^ayneha\s*:\s*(.+)$/;
    if ((m = n.match(re1)) || (m = n.match(re4))) return { texte: m[1].replace(/^[«"'\s]+|[»"'\s]+$/g, ""), sens: "latin", sur: true };
    if ((m = n.match(re2)) || (m = n.match(re3))) return { texte: m[1].replace(/^[«"'\s]+|[»"'\s]+$/g, ""), sens: "latin", sur: /[«"']/.test(brut) };
    return null;
  }
  function repondreTranscrire(t) {
    return chargerAlphabet().then(function () {
      var A = window.Ayneha; if (!A) return null;
      if (t.sens === "ayneha") {
        var lat = A.toLatin ? A.toLatin(t.texte) : "";
        lat = typeof lat === "string" ? lat : (lat && lat.text) || "";
        return { html: '<small class="tata-source">' + esc(EN ? "In Latin letters:" : "En lettres latines :") + "</small><p class=\"tata-grand\">" + esc(lat) + "</p>" +
          continuer("convertisseur.html?sens=ayneha&texte=" + encodeURIComponent(t.texte), EN ? "Continue in the transcriber" : "Continuer dans le transcripteur"), type: "transcrire" };
      }
      var ay = A.transcribe(t.texte).text;
      return { html: '<small class="tata-source">' + esc(EN ? "In AYNEHA (automatic transcription, as in the transcriber):" : "En AYNEHA (transcription automatique, comme le transcripteur) :") + "</small>" +
        '<p class="ay tata-ay-texte">' + esc(ay) + '</p><small class="tata-aussi">' + esc(t.texte) + "</small>" +
        continuer("convertisseur.html?texte=" + encodeURIComponent(t.texte), EN ? "Continue in the transcriber" : "Continuer dans le transcripteur"), type: "transcrire" };
    });
  }

  /* Nombres : « 1234 en nko », « convertir 2026 », « comment on écrit 45 en songhay », « 75 » */
  var SYS_MOTS = { ayneha: /\bayneha\b/, nko: /\bn ?'? ?ko\b|\bnko\b/, adlam: /\badlam\b|\bpeul\b|\bfulfulde\b|\bfula\b/, dogon: /\bdogon\b|\bnene\b/, arabe: /\barabe?\b|\barabic\b/, francais: /\bfrancais\b|\blatin\b|\bwestern\b|\bnormal\b/ };
  function questionNombre(q) {
    var n = q.replace(/(\d)[\s.](?=\d{3}\b)/g, "$1");
    var m = n.match(/\b(\d{1,17})\b/);
    if (!m) return null;
    var autour = n.replace(m[1], " ").trim();
    var demande = /\b(convert\w*|ecri\w*|ecrit|transcri\w*|chiffres?|nombres?|number|digits?|en lettres|toutes lettres|in words|dit|dire|say|write|lire|lit)\b/.test(n);
    var systemes = Object.keys(SYS_MOTS).filter(function (k) { return SYS_MOTS[k].test(n); });
    var songhay = /\b(songhay|en lettres|toutes lettres|in words)\b/.test(n);
    var seul = /^[\s?!.]*$/.test(autour);
    /* « les 10 chiffres », « 27 lettres » : ce sont des questions sur l'écriture, pas des conversions */
    if (/\b(les|des|the)\s+\d+\s+(chiffres|lettres|regles|accents|consonnes|voyelles|digits|letters|rules)\b/.test(n)) return null;
    if (!seul && !systemes.length && !(demande && /\b(en|in)\b/.test(n)) && !/^(convert|ecri|transcri)/.test(n)) return null;
    return { nombre: m[1].replace(/^0+(?=\d)/, ""), systemes: systemes, songhay: songhay };
  }
  function repondreNombre(c) {
    return chargerNombres().then(function () {
      var N = window.AynehaNombres; if (!N) return null;
      var choix = c.systemes.length ? c.systemes : N.ORDRE;
      var h = '<small class="tata-source">' + esc((EN ? "The number " : "Le nombre ") + Number(c.nombre).toLocaleString(EN ? "en" : "fr-FR") + (EN ? ", as in the number converter:" : ", comme dans le convertisseur de nombres :")) + '</small><ul class="tata-nombres">';
      choix.forEach(function (sys) {
        var S = N.SYSTEMES[sys];
        h += '<li><small>' + esc(S.nom) + '</small><span class="nb-' + sys + (S.rtl ? " nb-rtl" : "") + '">' + esc(N.versSysteme(c.nombre, sys)) + "</span></li>";
      });
      h += "</ul>";
      var mots = N.enLettres(parseInt(c.nombre, 10));
      if (mots && (c.songhay || !c.systemes.length)) {
        h += '<small class="tata-source">' + esc(EN ? "In words (Songhay):" : "En toutes lettres (songhay) :") + '</small><p class="tata-lettres"><b>' + esc(mots) + '</b><span class="ay">' + esc(enAyneha(mots)) + "</span></p>";
      }
      h += continuer("nombres.html?n=" + c.nombre, EN ? "Continue in the number converter" : "Continuer dans le convertisseur de nombres");
      return { html: h, type: "nombre" };
    });
  }

  /* Calcul : « combien font 12 + 5 », « 125 x 4 », « calcule 100 / 4 » */
  function questionCalcul(q) {
    var n = q.replace(/\b(combien (font|fait|ca fait)|calcule[rz]?|calcul|what is|how much is|whats|resultat de|egal|=)\b/g, " ").replace(/\bfois\b/g, "*").replace(/\bplus\b/g, "+").replace(/\bmoins\b/g, "-").replace(/\bdivise par\b/g, "/").replace(/\btimes\b/g, "*").replace(/\bminus\b/g, "-");
    n = n.replace(/[?=]/g, " ").trim();
    if (!/^[\d\s+\-*/x×÷().,]+$/.test(n) || !/\d\s*[+\-*/x×÷]\s*\d/.test(n)) return null;
    var expr = n.replace(/[x×]/g, "*").replace(/÷/g, "/").replace(/,/g, ".").replace(/\s+/g, "");
    if (!/^[\d.+\-*/()]+$/.test(expr)) return null;
    var v; try { v = Function('"use strict";return (' + expr + ")")(); } catch (e) { return null; }
    if (typeof v !== "number" || !isFinite(v)) return null;
    return { expr: expr, valeur: Math.round(v * 1e6) / 1e6 };
  }
  function repondreCalcul(c) {
    return chargerAlphabet().then(function () {
      var A = window.Ayneha, txt = String(c.valeur).replace(".", EN ? "." : ",");
      var ay = A && A.digits ? txt.replace(/\d/g, function (d) { return A.digits(d); }) : "";
      return { html: '<small class="tata-source">' + esc(c.expr.replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/\+/g, " + ").replace(/(\d)-/g, "$1 - ") + " =") + '</small><p class="tata-grand">' + esc(txt) +
        ' <span class="ay nb-rtl">' + esc(ay) + "</span></p>" + continuer("calculatrice.html", EN ? "Continue in the calculator" : "Continuer dans la calculatrice"), type: "calcul" };
    });
  }

  /* L'heure et la date en AYNEHA */
  function questionHeure(q) {
    return /\b(quelle heure|l heure|heure actuelle|il est quelle heure|what time|the time|time is it|date d aujourd hui|quel jour|on est quel jour|today s date|what day)\b/.test(q);
  }
  function repondreHeure() {
    return chargerAlphabet().then(function () {
      var A = window.Ayneha, d = new Date(), deux = function (x) { return (x < 10 ? "0" : "") + x; };
      var hh = deux(d.getHours()) + ":" + deux(d.getMinutes());
      var ay = A && A.digits ? hh.replace(/\d/g, function (x) { return A.digits(x); }) : "";
      var jour = d.toLocaleDateString(EN ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      return { html: '<small class="tata-source">' + esc(EN ? "On your device, now:" : "Sur votre appareil, maintenant :") + '</small><p class="tata-grand">' + esc(hh) + ' <span class="ay nb-rtl">' + esc(ay) + "</span></p><p>" + esc(jour) + "</p>" +
        continuer("horloge.html", EN ? "Open the clock and calendar" : "Ouvrir l'horloge et le calendrier"), type: "heure" };
    });
  }

  /* ---------- Pétition : le nombre de signatures, lu en direct comme sur la page Pétition ---------- */
  function questionPetition(q) {
    var n = norm(q);
    if (!ressemble(n, ["petition", "signat", "signataire"])) return false;
    return /(combien|cb|nombre|nbre|nb|total|objectif|ou en est|how many|how much|count|signatures?|signataires?|signe|signed)/.test(n) && !/(comment signer|how to sign|ou signer|signer la)/.test(n);
  }
  function repondrePetition(d) {
    var lien = '<a class="tata-lien" href="' + esc(PAGE("petition.html")) + '">→ ' + esc(T.lire + " " + (titreDe("petition.html", d) || (EN ? "Petition" : "Pétition"))) + "</a>";
    return fetch(BASE + "assets/data/tata.json").then(function (r) { return r.json(); }).then(function (cfg) {
      var p = cfg.petition;
      if (!p || !p.url) throw new Error("sans adresse");
      return fetch(p.url, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (x) {
        if (!x || !x.ok) throw new Error("illisible");
        var nb = x.total || 0, fr = function (v) { return v.toLocaleString(EN ? "en" : "fr-FR"); };
        var pct = p.objectif ? (nb / p.objectif * 100).toLocaleString(EN ? "en" : "fr-FR", { maximumFractionDigits: 1 }) : "";
        var txt = EN ? "The petition has " + fr(nb) + (nb > 1 ? " signatures" : " signature") + (p.objectif ? ", for a goal of " + fr(p.objectif) + " (" + pct + " %)." : ".")
          : "La pétition compte " + fr(nb) + (nb > 1 ? " signatures" : " signature") + (p.objectif ? ", pour un objectif de " + fr(p.objectif) + " (" + pct + " %)." : ".");
        return { html: '<small class="tata-source">' + esc(EN ? "Live figure from the petition:" : "Chiffre en direct de la pétition :") + "</small><p>" + esc(txt) + "</p>" + lien, type: "petition" };
      });
    }).catch(function () {
      return { html: "<p>" + esc(EN ? "I could not read the number of signatures right now (no connection?). It is shown at the top of the Petition page." : "Je n'ai pas pu lire le nombre de signatures pour le moment (pas de connexion ?). Il s'affiche en haut de la page Pétition.") + "</p>" + lien, type: "petition" };
    });
  }

  /* ---------- Questions sur Tata elle-même et sur le créateur ---------- */
  function intention(q) {
    var n = norm(q).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(), mots = n.split(" ");
    var proche = function (cible, tol) { return mots.some(function (w) { return w.length >= 5 && w.charAt(0) === cible.charAt(0) && distance(w, cible) <= tol; }); };
    /* Questions sur TATA elle-même, même mal écrites : « qui es-tu », « qui est tu », « t'es qui », « c'est qui toi »... */
    var tata = mots.some(function (w) { return w === "tata" || (w.length === 4 && distance(w, "tata") <= 1 && /^t/.test(w)); });
    var toi = /\b(tu|t|toi|vous|you|u|your|ur)\b/.test(n);
    if (/\b(qui|ki|kel|quel|quelle) (t|vous|tu)? ?(a|as|avez|ont)? ?(cree|creee|creer|fait|faite|programme|programmee|concu|concue|invente|inventee)\b/.test(n) && /\b(t|tu|vous|toi)\b/.test(n)
      || /\b(who (made|created|built|programmed|designed) (you|u))\b|\b(d ou (tu )?viens|tu viens d ou|where (do )?you come from)\b/.test(n)) return "tata-origine";
    if (/\b(tu es|t es|es tu|etes vous|vous etes|est tu|tes|are you|r u|you are|youre)\b.*\b(robot|machine|ia|i a|intelligence|artificielle|humain|humaine|personne|vraie|reelle|programme|bot|chatbot|ai|human|real|person)\b/.test(n)
      || /^(robot|ia|bot|chatbot|ai)( \?)?$/.test(n)) return "tata-robot";
    if (/\b(tu (sers|sert) a quoi|a quoi (tu )?(sers|sert)|tu fais quoi|que (sais|peux) tu faire|qu est ce que tu (sais|peux) faire|tu sais faire quoi|tu peux faire quoi|tu peux m aider|aide moi|aidez moi|comment (tu )?(marches|fonctionnes)|what can you do|how can you help|help me|what do you do)\b/.test(n)) return "tata-capacites";
    if (/\b(tu parles?|parles tu|vous parlez|tu comprends|tu connais) (le |la )?(songhay|bambara|francais|anglais|arabe|zarma|peul|langue|langues)\b|\b(do you speak|can you speak|which languages)\b/.test(n)) return "tata-langues";
    if (/\b(qui (es|est|et|e|etes) (tu|toi|vous)|(tu|t) (es|est|et|e) qui|tes qui|t es qui|c est qui (toi|vous)|qui (tu es|t es|vous etes)|toi c est qui|toi t es qui|qui etes vous|vous etes qui|presente toi|presentez vous|ton nom|tu t appelles?|comment (tu t appelles?|t appelles tu|vous appelez vous)|c est quoi ton nom|t es quoi|tu es quoi|qui parle|who are you|what are you|who r u|what is your name|whats your name|your name|introduce yourself)\b/.test(n)
      || (tata && (mots.length <= 2 || /\b(qui|quoi|koi|ki|pourquoi|pk|nom|signifie|veut dire|who|what|why|name|mean)\b/.test(n)))) return "tata";
    /* le créateur : son nom complet ou MAIGUS, même mal écrit, ou « qui a créé AYNEHA ? » */
    if (proche("maigus", 2) || proche("maiga", 1) || proche("mahamadou", 2) || proche("issiaka", 2)
      || /\b(createur|creatrice|concepteur|inventeur|auteur|creator|inventor|author|designer)\b/.test(n)
      || /\b(qui|ki|who)\b.*\b(cree|creer|invente|concu|fait|created|invented|made|designed)\b/.test(n)) return "createur";
    return null;
  }
  /* « que veut dire X ? », « X ça veut dire quoi ? », « what does X mean? » : le mot dont on demande le sens */
  function questionSens(q) {
    var n = norm(q).replace(/[?!.,;:«»"']/g, " ").replace(/\s+/g, " ").trim(), m;
    if ((m = n.match(/^(?:que|qu est ce que|ca|sa|kesk|ke|keu|kes|k|q) (?:veut|veu|veux|ve|vx|vt) (?:dire|dir|dir|dire) (?:le mot |le nom |the word )?(.+)$/))
      || (m = n.match(/^(?:que signifie|ce que signifie|signification (?:de|du)|sens (?:de|du)|definition (?:de|du)|c est quoi le sens (?:de|du)|what does|what s the meaning of|what is the meaning of|meaning of)\s+(?:le mot |le nom |nom |mot |the word |the name |name |word |l |le |la )?(.+?)(?:\s+means?)?$/))
      || (m = n.match(/^(?:le mot |le nom |the word |the name )?(.+?)\s+(?:ca |sa )?(?:(?:veut|veu|veux|ve|vx|vt) (?:dire|dir) (?:quoi|koi|kwa)|(?:veut|veu|veux|ve|vx|vt) (?:dire|dir)|signifie quoi|signifie|means what|mean|means|meaning)$/))) {
      var mot = m[1].replace(/\s+(?:en|in) (?:songhay|francais|french|anglais|english)$/, "").trim();
      /* lettres séparées par des points ou des espaces : « A.Y.N.E.H.A », « a y n e h a » */
      if (/^([a-z] )+[a-z]$/.test(mot)) mot = mot.replace(/ /g, "");
      var compact = mot.replace(/[\s.\-_'’*]+/g, "");
      if (estAyneha(compact)) mot = compact;
      if (mot && mot.split(" ").length <= 4) return mot;
    }
    return null;
  }
  function estAyneha(w) { w = norm(w).replace(/[\s'’.\-_*]+/g, ""); return w === "ayneha" || (w.length >= 4 && w.length <= 8 && distance(w, "ayneha") <= 2 && /^[ae]/.test(w)); }
  /* Le sens du nom AYNEHA : la question de la FAQ qui en parle, sinon ce que le site dit de AYNEHA */
  function repondreSensAyneha(d) {
    var rep = null, quoi = null;
    d.pages.forEach(function (e) {
      var ph = e.x.split(/(?<=[.!?…])\s+/);
      ph.forEach(function (p, i) {
        var np = norm(p).trim();
        var mq = !rep && ph[i + 1] && np.match(/(que veut dire|que signifie|d'ou vient|what does|what is the meaning of|where does) (le nom |the name )?ayneha( mean| come from)? ?\?$/);
        if (mq) { var rr = [], j = i + 1; while (j < ph.length && rr.length < 4 && !/\?$/.test(ph[j].trim())) rr.push(ph[j++]); rep = { e: e, q: p.slice(mq.index), r: rr.join(" ") }; }
        if (!quoi && /^(qu'est-ce que|what is) ayneha ?\?$/.test(np) && ph[i + 1]) quoi = { e: e, r: ph[i + 1] };
      });
    });
    if (rep) return { html: '<small class="tata-source">' + esc(rep.q) + "</small><p>" + esc(rep.r) + "</p>" + '<a class="tata-lien" href="' + esc(lien(rep.e, "AYNEHA")) + '">→ ' + esc(T.lire + " " + rep.e.t) + "</a>", type: "tata" };
    if (quoi) return { html: "<p>" + esc(T.sensNon) + "</p><q>" + esc(quoi.r) + "</q>" + '<a class="tata-lien" href="' + esc(lien(quoi.e, "AYNEHA")) + '">→ ' + esc(T.lire + " " + quoi.e.t) + "</a>", type: "tata" };
    return null;
  }
  /* « Qui es-tu ? » : TATA se présente, puis présente AYNEHA et pourquoi il existe (textes du site) */
  function presentation(d) {
    var h = "<p>" + esc(T.moi) + "</p>";
    var faq = null, pq = null;
    d.pages.forEach(function (e) {
      if (!faq) { var ph = e.x.split(/(?<=[.!?…])\s+/); ph.forEach(function (p, i) { if (!faq && /^(qu'est-ce que|what is) ayneha ?\?$/.test(norm(p).trim()) && ph[i + 1]) faq = ph[i + 1]; }); }
      if (!pq && e.p === "index.html" && /^(pourquoi une ecriture|why a writing)/.test(e._s)) pq = e;
    });
    if (faq) h += '<small class="tata-source">AYNEHA</small><p>' + esc(faq) + "</p>";
    if (pq) {
      var phr = pq.x.split(/(?<=[.!?])\s+/).slice(0, 3).join(" ");
      h += '<small class="tata-source">' + esc(T.pourquoi) + "</small><p>" + esc(phr) + "</p>" +
        '<a class="tata-lien" href="' + esc(lien(pq, "")) + '">→ ' + esc(T.lirePourquoi) + "</a>";
    }
    return { html: h, type: "tata" };
  }
  function repondreCreateur(d) {
    var e = null;
    d.pages.forEach(function (x) { if (!e && x.p === "apropos.html" && /^(le createur|the creator)$/.test(norm(x.s))) e = x; });
    if (!e) return null;
    var ph = e.x.split(/(?<=[.!?])\s+/);
    return { e: { p: e.p, t: e.t, s: e.s, a: e.a }, extrait: ph.slice(0, 3).join(" "), terme: "MAIGUS", aussi: [], mot: null };
  }

  /* Pas de réponse : le visiteur peut poser sa question sur la page « Votre avis » */
  function pasTrouve() { return "<p>" + esc(T.rien) + "</p>" + '<a class="tata-lien" href="' + esc(PAGE("avis.html")) + '">→ ' + esc(T.avis) + "</a>"; }
  function lien(e, terme) {
    return PAGE(e.p) + (terme ? "?trouver=" + encodeURIComponent(terme) : "") + (e.a ? "#" + e.a : "");
  }
  function titrePage(e) { return e.s && e.s !== e.t ? e.t + " - " + e.s : e.t; }

  /* ---------- Fenêtre ---------- */
  var ICONE = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18l1.5-3.6A7.5 7 0 1 1 8.5 18.5z"/><path d="M9 10h.01M12.5 10h.01M16 10h.01"/></svg>';
  var bouton = document.createElement("button");
  bouton.type = "button"; bouton.className = "tata-bouton";
  bouton.setAttribute("aria-label", T.ouvrir); bouton.setAttribute("aria-expanded", "false");
  bouton.innerHTML = ICONE + '<span class="tata-nom">TATA</span>';
  var fen = document.createElement("section");
  fen.className = "tata-fenetre"; fen.hidden = true; fen.setAttribute("aria-label", "TATA");
  fen.innerHTML =
    '<header class="tata-tete"><span class="tata-pastille" aria-hidden="true">' + ICONE + '</span>' +
    '<div><strong>TATA</strong><small>' + esc(T.sous) + '</small></div>' +
    '<button type="button" class="tata-effacer" aria-label="' + esc(T.effacer) + '" title="' + esc(T.effacer) + '">↺</button>' +
    '<button type="button" class="tata-fermer" aria-label="' + esc(T.fermer) + '">✕</button></header>' +
    '<div class="tata-fil" aria-live="polite"></div>' +
    '<div class="tata-touches" role="group" aria-label="' + esc(EN ? "Letters that are hard to type" : "Lettres difficiles à taper") + '"></div>' +
    '<form class="tata-saisie"><input type="text" maxlength="200" autocomplete="off" aria-label="' + esc(T.ph) + '" placeholder="' + esc(T.ph) + '">' +
    '<button type="submit" aria-label="' + esc(T.envoyer) + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg></button></form>';
  document.body.appendChild(fen);
  document.body.appendChild(bouton);
  document.body.classList.add("avec-tata");
  var fil = fen.querySelector(".tata-fil"), champ = fen.querySelector("input");
  /* Lettres difficiles à taper, fixées au-dessus du champ : la liste vient du transcripteur (tata.json) */
  var zoneTouches = fen.querySelector(".tata-touches");
  function dessinerTouches(liste) {
    zoneTouches.innerHTML = liste.map(function (c) { return '<button type="button" data-tata-c="' + esc(c) + '" aria-label="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
  }
  dessinerTouches(["ŋ", "ɲ", "š", "ɛ", "ɔ", "ã", "ẽ", "ĩ", "õ", "ũ"]);
  fetch(BASE + "assets/data/tata.json").then(function (r) { return r.json(); }).then(function (d) { if (d.touches && d.touches.length) dessinerTouches(d.touches); }).catch(function () {});
  /* le clavier du téléphone ne se ferme pas : on garde le champ actif */
  zoneTouches.addEventListener("mousedown", function (e) { if (e.target.closest("[data-tata-c]")) e.preventDefault(); });
  zoneTouches.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tata-c]"); if (!b) return;
    var c = b.getAttribute("data-tata-c"), d0 = champ.selectionStart != null ? champ.selectionStart : champ.value.length, f0 = champ.selectionEnd != null ? champ.selectionEnd : d0;
    champ.value = champ.value.slice(0, d0) + c + champ.value.slice(f0);
    champ.focus(); try { champ.setSelectionRange(d0 + c.length, d0 + c.length); } catch (er) {}
  });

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
      /* l'entrée de la réponse suit la question : FAQ, titre de section qui reprend ses mots, ou page */
      var tete = r.mode === "faq" ? (EN ? "This question is answered on the page " + r.e.t + ":" : "Cette question a sa réponse sur la page " + r.e.t + " :")
        : r.mode === "section" ? (EN ? "About “" + r.e.s + "”, the page " + r.e.t + " says:" : "Sur « " + r.e.s + " », la page " + r.e.t + " dit :")
        : r.mode === "intro" ? (EN ? "The page " + r.e.t + " says:" : "La page " + r.e.t + " dit :")
        : T.dapres + " " + titrePage(r.e) + (EN ? ":" : " :");
      h += '<small class="tata-source">' + esc(tete) + "</small>" +
        "<q>" + esc(r.extrait) + "</q>" +
        '<a class="tata-lien" href="' + esc(lien(r.e, r.terme)) + '">→ ' + esc(T.lire) + " " + esc(r.e.t) + "</a>";
      if (r.aussi.length) h += '<small class="tata-aussi">' + esc(T.aussi) + " " +
        r.aussi.map(function (e) { return '<a href="' + esc(lien(e, r.terme)) + '">' + esc(titrePage(e)) + "</a>"; }).join(" · ") + "</small>";
    }
    if (r.mot) h += (h ? "<hr>" : "") + '<small class="tata-source">' + esc(T.lexique) + "</small><strong>" + esc(r.mot.m) + "</strong> - " + esc(r.mot.s) +
      '<a class="tata-lien" href="' + esc(PAGE("lexique.html?q=" + encodeURIComponent(r.mot.m))) + '">→ ' + esc(T.lire) + (EN ? " Glossary" : " Lexique") + "</a>";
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
  /* Les noms qui s'écrivent de mille façons : on les ramène à la forme du site avant tout le reste. */
  var NOMS = {
    songhay: ["songhay", "songhai", "songhoy", "songhoi", "songoy", "songay", "songhaï", "sonrai", "sonray", "sonrhai", "sonrhay", "sonhrai", "sonhai", "sonray", "sonraï", "sonrhaï", "songhey", "songhei", "sonhgay", "sonhay", "soghay", "songhy"],
    ayneha: ["ayneha", "aineha", "aynéha", "ayneah", "aynaha", "ayneeha", "aynea", "ayeneha", "aynehaa", "aynhea", "ayheha", "anyeha"],
    zarma: ["zarma", "djerma", "zerma", "dyerma", "jerma", "zarmaci"],
    tombouctou: ["tombouctou", "tomboctou", "tombouktou", "timbouctou", "timbuktu", "timbuctoo", "tumbutu"],
    koyraboro: ["koyraboro", "koyra", "koroboro", "koyraboro senni"],
    tata: ["tata", "tatta", "tataa"]
  };
  var NOMS_INV = {};
  Object.keys(NOMS).forEach(function (k) { NOMS[k].forEach(function (v) { NOMS_INV[norm(v)] = k; }); });
  function canon(q) {
    var n = norm(q);
    /* lettres ou syllabes séparées : « AY NE HA », « A-Y-N-E-H-A », « song hay » */
    n = n.replace(/\b(?:[a-z]{1,4}[\s.\-_]+){1,5}[a-z]{1,4}\b/g, function (bloc) {
      var colle = bloc.replace(/[\s.\-_]+/g, "");
      for (var k in NOMS) {
        if (k === "tata") continue;
        if (NOMS[k].some(function (v) { v = norm(v).replace(/\s+/g, ""); return v === colle || (colle.length >= 5 && colle.charAt(0) === v.charAt(0) && Math.abs(v.length - colle.length) <= 1 && distance(v, colle) <= 1); })) return k;
      }
      return bloc;
    });
    return n.replace(/[a-z0-9]+/g, function (w) {
      if (NOMS_INV[w]) return NOMS_INV[w];
      /* une faute de plus : « songhoyy », « aynehaa »... */
      if (w.length >= 5) for (var k in NOMS) {
        if (k === "tata" || w.charAt(0) !== k.charAt(0)) continue;
        if (NOMS[k].some(function (v) { v = norm(v); return Math.abs(v.length - w.length) <= 2 && distance(v, w) <= (v.length >= 7 ? 2 : 1); })) return k;
      }
      return w;
    });
  }

  /* Comprendre la question et préparer la réponse (sans toucher à la fenêtre). */
  function analyser(q) {
    var brut = q;
    q = canon(q);
    var outil = questionTranscrire(norm(brut).replace(/\s+/g, " ").trim().replace(/^(tata[, ]+)/, ""), brut);
    if (outil) {
      /* le texte à transcrire garde ses lettres d'origine (ɛ, ɔ, ŋ...) */
      var i = brut.toLowerCase().lastIndexOf(":");
      if (outil.sens === "latin" && i > -1) outil.texte = brut.slice(i + 1).trim();
      if (outil.sur || outil.sens === "ayneha") return repondreTranscrire(outil);
      /* « écris hantum en ayneha » : à transcrire ; « écrire un texte en ayneha » : une question sur le site */
      var aTranscrire = outil;
      return charger().then(function (d) {
        var r = repondre(q, d);
        return (r && !r.rien) ? null : repondreTranscrire(aTranscrire);
      }).then(function (rt) { return rt || analyserSuite(q); });
    }
    return analyserSuite(q);
  }
  function analyserSuite(q) {
    var qq = q.replace(/[?!]/g, " ").replace(/\s+/g, " ").trim();
    var calc = questionCalcul(qq);
    if (calc) return repondreCalcul(calc);
    var nb = questionNombre(qq);
    if (nb) return repondreNombre(nb);
    if (questionHeure(qq.replace(/'/g, " "))) return repondreHeure();
    var n = norm(q).replace(/[^a-z ]/g, " ").trim();
    /* Salutations et remerciements, même abrégés ou mal tapés (bjr, bjt, slt, mrc...). Une salutation
       suivie d'une question (« bonjour, combien de lettres ? ») : Tata répond à la question. */
    var SALUT = ["bonjour", "bonsoir", "salut", "coucou", "bjr", "bsr", "slt", "cc", "hello", "hi", "hey", "salam", "salamalekoum", "good", "morning", "evening", "afternoon", "yo"];
    var MERCI = ["merci", "mrc", "mci", "thanks", "thank", "thx", "ty"];
    var RESTE = ["ok", "okay", "oki", "dac", "daccord", "tata", "beaucoup", "bcp", "you", "a", "toi", "vous", "madame", "maman", "much", "lot", "so", "very", "et", "and"];
    var reconnait = function (w, liste) {
      /* « morning », « evening »... seulement bien écrits : sinon « meaning » serait pris pour « morning » */
      return liste.some(function (x) { return w === x || (x.length >= 3 && w.length >= 3 && !/^(good|morning|evening|afternoon)$/.test(x) && w.charAt(0) === x.charAt(0) && distance(w, x) <= (x.length >= 6 ? 2 : 1)); });
    };
    var mots = n.split(/\s+/).filter(Boolean), salut = false, merci = false, k = 0;
    /* « bonjour en songhay » : c'est une demande de traduction, pas une salutation */
    if (/\b(en|in) (songhay|ayneha|songhai|sonrai)\b/.test(n)) k = mots.length + 1;
    while (k < mots.length) {
      if (reconnait(mots[k], SALUT)) salut = true;
      else if (reconnait(mots[k], MERCI)) merci = true;
      else if (RESTE.indexOf(mots[k]) < 0 && !(mots[k].length === 4 && distance(mots[k], "tata") <= 1 && /^t/.test(mots[k]))) break;
      k++;
    }
    var nn = mots.slice(k).join(" ");
    if (/^(ca va|cv|comment (ca )?va|comment vas tu|comment allez vous|tu vas bien|vous allez bien|la forme|bien ou bien|how are you|how r u|how are u|are you ok|you ok)( tata)?$/.test(nn))
      return Promise.resolve({ texte: T.vabien, type: "salut" });
    if (/^(au revoir|aurevoir|a plus|a\+|a bientot|bye|goodbye|see you|bonne nuit|bonne journee|bonne soiree)( tata)?$/.test(nn))
      return Promise.resolve({ texte: T.revoir, type: "salut" });
    if (/^(ok|okay|d accord|dacord|super|genial|top|cool|parfait|bravo|tres bien|bien|nice|great|perfect|thank you very much)( tata)?$/.test(nn))
      return Promise.resolve({ texte: T.merci, type: "merci" });
    if (k > mots.length) k = 0;
    if (k === mots.length && (salut || merci)) return Promise.resolve({ texte: merci ? T.merci : T.salut, type: merci ? "merci" : "salut" });
    if (k > 0 && k < mots.length && (salut || merci || /^(tata|ok|okay|oki)$/.test(mots[0]))) q = q.split(/\s+/).slice(k).join(" ");
    var qui = intention(q);
    if (qui === "tata-robot") return Promise.resolve({ texte: T.robot, type: "tata" });
    if (qui === "tata-origine") return Promise.resolve({ texte: T.origine, type: "tata" });
    if (qui === "tata-capacites") return Promise.resolve({ texte: T.capacites, type: "tata" });
    if (qui === "tata-langues") return Promise.resolve({ texte: T.langues, type: "tata" });
    if (qui === "tata") return charger().then(presentation, function () { return { texte: T.moi, type: "tata" }; });
    return charger().then(function (d) {
      if (qui === "createur") { var rc = repondreCreateur(d); if (rc) return rc; }
      if (questionPetition(q)) return repondrePetition(d);
      var sx = questionSens(q);
      if (sx && estAyneha(sx)) { var ra = repondreSensAyneha(d); if (ra) return ra; }
      if (sx) {
        var nsx = norm(sx);
        if (d.mots.some(function (x) { return x._m === nsx; })) return chargerAlphabet().then(function () { return repondreTraduction({ mot: nsx, sens: "songhay", explicite: true }, d); });
      }
      var tr = questionTraduction(q, d);
      /* « les chiffres en AYNEHA », « comment écrire les accents » : une question sur l'écriture elle-même
         (titres des pages L'alphabet et Commencer ici), pas une traduction */
      if (tr && tr.sens === "fr" && !/\b(dit|dire|se dit|traduire|traduction|traduis|traduit|say|translate)\b/.test(norm(q))) {
        var w0 = norm(tr.mot).replace(/^(les|des|the) /, ""), cr = AUTRE[w0] || AUTRE[racine(w0)] || racine(w0);
        if (d.pages.some(function (e) { return (e.p === "alphabet.html" || e.p === "apprendre.html") && e._s && compte(cr, e._s); })) tr = null;
      }
      if (tr) return Promise.all([chargerAlphabet(), chargerAutreLexique()]).then(function (v) {
        var rt = repondreTraduction(tr, d);
        if (rt) return rt;
        /* demande de traduction claire (« traduit », « comment dit-on », « translate »...) : on cherche plus loin */
        var fort = /\b(traduire|traduction|traduis|traduit|traduisez|dit|se dit|dire|say|translate|translation)\b|^(mot|word) (pour|for|de)\b/.test(norm(q));
        if (!fort) {
          var rs0 = suite(d);
          /* « hantum en ayneha » : ni dans le lexique, ni sur le site, alors on l'écrit en AYNEHA */
          if (tr.sens === "fr" && /\b(en|in) ayneha\b/.test(norm(q)) && rs0.type === "rien") return repondreTranscrire({ texte: tr.mot, sens: "latin" });
          return rs0;
        }
        /* l'autre langue (anglais sur une page française, ou l'inverse) */
        if (tr.sens === "fr" && v[1].length) { rt = repondreTraduction(tr, { mots: v[1] }); if (rt) return rt; }
        /* un mot songhay mal orthographié ou écrit à la française */
        var proches = chercherSonghay(tr.mot, d);
        if (proches.length) return repondreTraduction({ mot: proches[0].m, sens: "songhay", explicite: true }, d);
        if (!/\b(en|in) ayneha\b/.test(norm(q))) {
          return chargerMots().then(function () {
            var lienP = '<a class="tata-lien" href="' + esc(PAGE("lexique.html#proposer-un-mot")) + '">→ ' + esc(EN ? "Suggest a word for the glossary" : "Proposer un mot au lexique") + "</a>";
            var mots = norm(tr.mot).split(/\s+/), langs = mots.map(function (w) { return langueMot(w, d); });
            if (langs.every(function (l) { return l === "fr" || l === "en"; })) {
              var lg = langs.indexOf("en") > -1 && langs.indexOf("fr") < 0 ? (EN ? "English" : "anglais") : (EN ? "French" : "français");
              return { html: "<p>" + esc(EN ? "“" + tr.mot + "” is an " + lg + " word that is not yet in the site's Songhay glossary." : "« " + tr.mot + " » est un mot " + lg + " qui n'est pas encore dans le lexique songhay du site.") + "</p>" + lienP, type: "traduction" };
            }
            return repondreTranscrire({ texte: tr.mot, sens: "latin" }).then(function (rt2) {
            var lienProp = '<a class="tata-lien" href="' + esc(PAGE("lexique.html#proposer-un-mot")) + '">→ ' + esc(EN ? "Suggest a word for the glossary" : "Proposer un mot au lexique") + "</a>";
            return { html: "<p>" + esc(EN ? "“" + tr.mot + "” is not yet in the site's Songhay glossary. If it is a Songhay word, here is how it is written in AYNEHA:" : "« " + tr.mot + " » n'est pas encore dans le lexique songhay du site. Si c'est un mot songhay, voici comment il s'écrit en AYNEHA :") + "</p>" + (rt2 ? rt2.html : "") + lienProp, type: "traduction" };
          });
          });
        }
        /* « hantum en ayneha » : ni dans le lexique, ni sur le site, alors on l'écrit en AYNEHA */
        var rs = suite(d);
        if (tr.sens === "fr" && /\b(en|in) ayneha\b/.test(norm(q)) && rs.type === "rien") return repondreTranscrire({ texte: tr.mot, sens: "latin" });
        return rs;
      });
      var c = questionChiffres(q);
      if (c || /(telecharg|download)/.test(norm(q))) {
        return chargerStats().then(function (st) {
          c = questionChiffres(q);
          return c ? { html: repondreChiffres(c, st, d), type: "chiffres", genre: c.genre } : suite(d);
        }, function () { return suite(d); });
      }
      return suite(d);
    });
    function suite(d) {
      var r = repondre(q, d);
      if (!r) return { texte: T.court, type: "court" };
      if (r.rien) {
        /* un ou deux mots que le site ne connaît pas (« hantumey ») : peut-être du songhay -> on montre son écriture AYNEHA */
        var ms = norm(q).split(/\s+/).filter(Boolean);
        /* un mot songhay écrit autrement que dans le lexique (« haari » pour « hari ») */
        if (ms.length <= 2) {
          var pr = chercherSonghay(q, d);
          if (pr.length) return chargerAlphabet().then(function () { return repondreTraduction({ mot: pr[0].m, sens: "songhay", explicite: true }, d); });
        }
        if (ms.length <= 3 && ms.every(function (w) { return /^[a-z'-]{2,}$/.test(w) && !SANS[w]; }) && !/\d/.test(q)) {
          return chargerMots().then(function () {
            /* des mots français ou anglais : ce n'est pas du songhay à transcrire */
            if (ms.every(function (w) { var l = langueMot(w, d); return l === "fr" || l === "en"; })) return { html: pasTrouve(), type: "rien" };
            return repondreTranscrire({ texte: q.trim(), sens: "latin" }).then(function (rt) {
            if (!rt) return { html: pasTrouve(), type: "rien" };
            return { html: "<p>" + esc(EN ? "I did not find this word on the site. If it is Songhay, here is how it is written in AYNEHA:" : "Je n'ai pas trouvé ce mot sur le site. Si c'est du songhay, voici comment il s'écrit en AYNEHA :") + "</p>" + rt.html, type: "rien" };
          });
          });
        }
        return { html: pasTrouve(), type: "rien" };
      }
      return { e: r.e ? { p: r.e.p, t: r.e.t, s: r.e.s, a: r.e.a } : null, extrait: r.extrait, terme: r.terme,
        aussi: r.aussi.map(function (e) { return { p: e.p, t: e.t, s: e.s, a: e.a }; }), mot: r.mot ? { m: r.mot.m, s: r.mot.s } : null, mode: r.mode || "" };
    }
  }
  function demander(q) {
    q = (q || "").trim();
    if (!q) return;
    bulle("vous", esc(q));
    var att = bulle("elle", '<span class="tata-attente" aria-label="…"><i></i><i></i><i></i></span>');
    analyser(q).then(function (r) {
      setTimeout(function () {
        att.innerHTML = rendu(r);
        HIST.push({ q: q, r: r }); garder();
        fil.scrollTop = fil.scrollHeight;
      }, 280);
    }).catch(function () { att.innerHTML = esc(T.charge); });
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
  window.AYNEHA_TATA = { ouvrir: ouvrir, demander: function (q) { ouvrir(); demander(q); }, analyser: analyser, _termes: termes };
})();
