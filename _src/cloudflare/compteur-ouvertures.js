// Compteur d'ouvertures des outils web de https://ayneha.org
// Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
// SPDX-License-Identifier: GPL-3.0-or-later
//
// Ce que ce programme garde : le nom de l'outil et un nombre. Rien d'autre
// (pas d'adresse IP, pas de cookie, pas de date de visite, pas de texte).
// Base D1 reliée sous le nom DB. La table se crée toute seule.

const OUTILS = ["transcripteur", "editeur", "dico", "clavier", "calculatrice", "nombres", "horloge", "carte"];
const SITE = "https://ayneha.org";
const TABLE = "CREATE TABLE IF NOT EXISTS ouvertures (outil TEXT PRIMARY KEY, total INTEGER NOT NULL)";
const ENTETES = {
  "Access-Control-Allow-Origin": SITE,
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8",
};
const reponse = (x, code = 200) => new Response(JSON.stringify(x), { status: code, headers: ENTETES });

export default {
  async fetch(requete, env) {
    try {
      // Lecture des totaux, par le site
      if (requete.method === "GET") {
        await env.DB.prepare(TABLE).run();
        const { results } = await env.DB.prepare("SELECT outil, total FROM ouvertures").all();
        const totaux = Object.fromEntries(OUTILS.map((o) => [o, 0]));
        for (const r of results) if (r.outil in totaux) totaux[r.outil] = r.total;
        return reponse({ compteur: "ayneha-ouvertures", outils: totaux });
      }
      // Une ouverture (ou plusieurs, gardées pendant une période sans connexion)
      if (requete.method === "POST") {
        if (requete.headers.get("Origin") !== SITE) return reponse({ erreur: "origine" }, 403);
        const texte = await requete.text();
        if (texte.length > 500) return reponse({ erreur: "taille" }, 400);
        let recu;
        try { recu = JSON.parse(texte); } catch { return reponse({ erreur: "format" }, 400); }
        const ordres = [];
        for (const outil of OUTILS) {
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
