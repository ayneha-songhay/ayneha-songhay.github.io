# Livres et documents à imprimer dont le site compte les téléchargements.
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Les PDF se déposent dans assets/telechargements/, comme avant. compteurs.py (toutes les
# 6 heures, sur GitHub) les met lui-même dans une « Release » de ce dépôt, où GitHub compte
# les téléchargements. Si un PDF change, il crée une nouvelle release et additionne tout :
# ne jamais supprimer une ancienne release « livres-... » (ses téléchargements sortiraient du total).
#
# build.py marque les liens vers ces PDF ; assets/js/site.js les fait passer par la release
# SEULEMENT si elle contient exactement le même fichier (empreinte SHA-256). Sinon le lien reste
# celui du site.
#
# "fichiers" : (fichier du site, nom dans la release - sans espace ni accent, règle de GitHub).
# Les versions française et anglaise d'un même document sont additionnées.

import hashlib
import json
import os
import urllib.parse
import urllib.request

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = "assets/telechargements/"
DEPOT = "ayneha-songhay/ayneha-songhay.github.io"
PREFIXE = "livres-"

LIVRES = [
    {"id": "livre-adultes", "mot": "Téléchargé", "fichiers": [
        ("Apprendre AYNEHA - Adultes - Mahamadou Issiaka MAIGA.pdf", "Apprendre-AYNEHA-Adultes-Mahamadou-Issiaka-MAIGA.pdf")]},
    {"id": "livre-enfants", "mot": "Téléchargé", "fichiers": [
        ("Apprendre AYNEHA - Enfants - Mahamadou Issiaka MAIGA.pdf", "Apprendre-AYNEHA-Enfants-Mahamadou-Issiaka-MAIGA.pdf")]},
    {"id": "affiche", "mot": "Téléchargée", "fichiers": [
        ("ayneha-affiche-alphabet.pdf", "ayneha-affiche-alphabet.pdf"),
        ("ayneha-alphabet-poster.pdf", "ayneha-alphabet-poster.pdf")]},
    {"id": "cahier", "mot": "Téléchargé", "fichiers": [
        ("ayneha-cahier-trace.pdf", "ayneha-cahier-trace.pdf"),
        ("ayneha-tracing-workbook.pdf", "ayneha-tracing-workbook.pdf")]},
]


def empreinte(fichier):
    chemin = os.path.join(RACINE, DOSSIER, fichier)
    if not os.path.isfile(chemin):
        return ""
    with open(chemin, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


# ---------------------------------------------------------------- pages (build.py)
def marquer_liens(src):
    """Ajoute data-livre et data-empreinte aux liens vers les PDF comptés."""
    for livre in LIVRES:
        for fichier, nom in livre["fichiers"]:
            lien = f'href="{DOSSIER}{urllib.parse.quote(fichier)}"'
            src = src.replace(lien, f'data-livre="{nom}" data-empreinte="{empreinte(fichier)}" {lien}')
    return src


def compteur(ident):
    livre = next(x for x in LIVRES if x["id"] == ident)
    return f'<p class="petit doux compteur" data-compteur-livre="{ident}" data-mot="{livre["mot"]}" style="margin:6px 0 0" hidden></p>'


# ---------------------------------------------------------------- releases (compteurs.py)
def envoyer(url, corps, type_corps):
    req = urllib.request.Request(url, data=corps, method="POST", headers={
        "Accept": "application/vnd.github+json", "Content-Type": type_corps, "User-Agent": "ayneha.org-compteurs",
        "Authorization": "Bearer " + os.environ["GITHUB_TOKEN"]})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.load(r)


def lire_releases(lire):
    toutes, page = [], 1
    while True:
        lot = lire(f"https://api.github.com/repos/{DEPOT}/releases?per_page=100&page={page}")
        toutes += lot
        if len(lot) < 100:
            break
        page += 1
    return [r for r in toutes if (r.get("tag_name") or "").startswith(PREFIXE) and not r.get("draft")]


def en_place(releases):
    """Pour chaque nom de fichier : (date, lien, empreinte) de la release la plus récente."""
    res = {}
    for r in sorted(releases, key=lambda x: x.get("published_at") or ""):
        for f in r.get("assets", []):
            if f.get("state", "uploaded") == "uploaded":
                res[f["name"]] = {"lien": f.get("browser_download_url", ""), "sha256": (f.get("digest") or "").split(":")[-1].lower()}
    return res


def compter(lire, maintenant):
    """Met les PDF nouveaux ou changés dans une release, puis additionne les téléchargements."""
    releases = lire_releases(lire)
    actuels = en_place(releases)
    a_publier = []
    for livre in LIVRES:
        for fichier, nom in livre["fichiers"]:
            e = empreinte(fichier)
            if e and actuels.get(nom, {}).get("sha256") != e:
                a_publier.append((fichier, nom))
    # Publication seulement dans GitHub Actions, où le jeton a le droit d'écrire dans ce dépôt
    if a_publier and os.environ.get("GITHUB_ACTIONS") and os.environ.get("GITHUB_TOKEN"):
        rel = envoyer(f"https://api.github.com/repos/{DEPOT}/releases", json.dumps({
            "tag_name": PREFIXE + maintenant.strftime("%Y%m%d-%H%M%S"),
            "name": "Livres AYNEHA - " + maintenant.strftime("%d/%m/%Y"),
            "body": "PDF proposés sur https://ayneha.org (créés par Mahamadou Issiaka MAIGA). Release faite automatiquement pour compter les téléchargements : ne pas la supprimer.",
        }).encode("utf-8"), "application/json")
        base = rel["upload_url"].split("{")[0]
        for fichier, nom in a_publier:
            with open(os.path.join(RACINE, DOSSIER, fichier), "rb") as fh:
                envoyer(base + "?name=" + urllib.parse.quote(nom), fh.read(), "application/pdf")
            print("Livre publié :", nom)
        releases = lire_releases(lire)
        actuels = en_place(releases)
    elif a_publier:
        print("Livres à publier par GitHub Actions :", ", ".join(n for _, n in a_publier))

    livres = {}
    for livre in LIVRES:
        noms = [n for _, n in livre["fichiers"]]
        livres[livre["id"]] = {
            "total": sum(int(f.get("download_count") or 0) for r in releases for f in r.get("assets", []) if f["name"] in noms),
            "fichiers": {n: actuels[n] for n in noms if n in actuels},
        }
        print(f"{livre['id']} : {livres[livre['id']]['total']} téléchargements")
    return livres
