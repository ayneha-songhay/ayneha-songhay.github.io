// Compteur d'ouvertures des outils web de https://ayneha.org
// Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
// SPDX-License-Identifier: GPL-3.0-or-later
//
// Ce que ce programme garde : le nom de l'outil et un nombre. Rien d'autre
// (pas d'adresse IP, pas de cookie, pas de date de visite, pas de texte).
// Base D1 reliée sous le nom DB. La table se crée toute seule.
//
// Aucune liste d'outils ici : le site publie la sienne (assets/data/outils.json).
// Un outil ajouté au site est donc compté tout seul, et un faux nom est refusé.

const SITE = "https://ayneha.org";
const LISTE = SITE + "/assets/data/outils.json";
const TABLE = "CREATE TABLE IF NOT EXISTS ouvertures (outil TEXT PRIMARY KEY, total INTEGER NOT NULL)";
const ENTETES = {
  "Access-Control-Allow-Origin": SITE,
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8",
};
const reponse = (x, code = 200) => new Response(JSON.stringify(x), { status: code, headers: ENTETES });

let outils = null, lueLe = 0;
// La liste du site, relue au plus une fois par minute. Site injoignable : la dernière connue.
async function lireListe() {
  if (outils && Date.now() - lueLe < 60000) return outils;
  try {
    const r = await fetch(LISTE);
    const l = r.ok ? (await r.json()).outils : null;
    if (Array.isArray(l) && l.length) {
      outils = l.filter((o) => typeof o === "string" && /^[a-z0-9-]{1,40}$/.test(o)).slice(0, 200);
      lueLe = Date.now();
    }
  } catch { /* on garde la dernière liste connue */ }
  return outils;
}

export default {
  async fetch(requete, env) {
    try {
      // Lecture des totaux, par le site
      if (requete.method === "GET") {
        await env.DB.prepare(TABLE).run();
        const { results } = await env.DB.prepare("SELECT outil, total FROM ouvertures").all();
        const totaux = Object.fromEntries(((await lireListe()) || []).map((o) => [o, 0]));
        for (const r of results) totaux[r.outil] = r.total;
        return reponse({ compteur: "ayneha-ouvertures", version: 2, outils: totaux });
      }
      // Une ouverture (ou plusieurs, gardées pendant une période sans connexion)
      if (requete.method === "POST") {
        if (requete.headers.get("Origin") !== SITE) return reponse({ erreur: "origine" }, 403);
        const texte = await requete.text();
        if (texte.length > 5000) return reponse({ erreur: "taille" }, 400);
        let recu;
        try { recu = JSON.parse(texte); } catch { return reponse({ erreur: "format" }, 400); }
        const liste = await lireListe();
        // Liste jamais lue : l'appareil garde l'ouverture et la renverra plus tard
        if (!liste) return reponse({ erreur: "liste" }, 503);
        const ordres = [];
        for (const outil of liste) {
          const n = recu && Object.hasOwn(recu, outil) ? recu[outil] : 0;
          if (!Number.isInteger(n) || n < 1) continue;
          ordres.push(env.DB.prepare(
            "INSERT INTO ouvertures (outil, total) VALUES (?1, ?2) ON CONFLICT(outil) DO UPDATE SET total = total + ?2",
          ).bind(outil, Math.min(n, 31)));
        }
        if (ordres.length) await env.DB.batch([env.DB.prepare(TABLE), ...ordres]);
        return reponse({ ok: true });
      }
      return reponse({ erreur: "methode" }, 405);
    } catch {
      return reponse({ erreur: "base" }, 500);
    }
  },
};
