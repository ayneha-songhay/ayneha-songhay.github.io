# Compteurs de téléchargements des applications AYNEHA.
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Lancé chaque jour par .github/workflows/compteurs.yml (et à la demande).
# Pour chaque application qui a un "depot" dans applications.py, lit les
# « Releases » publiques sur GitHub et additionne le nombre de téléchargements
# des fichiers .apk (chiffre compté par GitHub lui-même, sans aucun traceur).
# Les livres et documents à imprimer sont comptés de la même façon : voir livres.py.
# Résultat : assets/data/telechargements.json, lu par assets/js/site.js.
#
# Essai à la main :  python3 _src/compteurs.py

import datetime
import json
import os
import sys
import urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
sys.path.insert(0, ICI)
import applications as APPS  # noqa: E402
import livres as LIVRES  # noqa: E402
import ouvertures as OUVERTURES  # noqa: E402

SORTIE = os.path.join(RACINE, "assets", "data", "telechargements.json")


def lire(url):
    req = urllib.request.Request(url, headers={
        "Accept": "application/vnd.github+json",
        "User-Agent": "ayneha.org-compteurs",
    })
    jeton = os.environ.get("GITHUB_TOKEN")
    if jeton:
        req.add_header("Authorization", f"Bearer {jeton}")
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def lire_simple(url):
    """Lecture sans le jeton GitHub (compteur d'ouvertures sur Cloudflare)."""
    req = urllib.request.Request(url, headers={"User-Agent": "ayneha.org-compteurs"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def main():
    ancien = {}
    anciens_livres = {}
    anciens_outils = {}
    if os.path.isfile(SORTIE):
        with open(SORTIE, encoding="utf-8") as fh:
            donnees = json.load(fh)
            ancien = donnees.get("applications", {})
            anciens_livres = donnees.get("livres", {})
            anciens_outils = donnees.get("outils", {})

    apps = {}
    for app in APPS.APPS:
        depot = app.get("depot")
        if not depot:
            continue
        try:
            releases = []
            page = 1
            while True:
                lot = lire(f"https://api.github.com/repos/{depot}/releases?per_page=100&page={page}")
                releases += lot
                if len(lot) < 100:
                    break
                page += 1
        except Exception as e:  # réseau ou GitHub indisponible : on garde l'ancien chiffre
            print(f"{app['id']} : lecture impossible ({e}), ancien chiffre conservé")
            if app["id"] in ancien:
                apps[app["id"]] = ancien[app["id"]]
            continue

        total = 0
        lien = ""
        empreinte = ""
        depuis = ""
        version_site = app.get("version", "")
        derniere = {}   # dernière release publiée avec un APK (applications "source": "release")
        quand = ""
        for rel in releases:
            if rel.get("draft"):
                continue
            date = (rel.get("published_at") or rel.get("created_at") or "")[:10]
            if date and (not depuis or date < depuis):
                depuis = date
            tag = (rel.get("tag_name") or "").lstrip("vV")
            for f in rel.get("assets", []):
                if not f.get("name", "").lower().endswith(".apk"):
                    continue
                total += int(f.get("download_count") or 0)
                publie = rel.get("published_at") or rel.get("created_at") or ""
                if publie > quand:
                    quand = publie
                    derniere = {"version": tag, "lien": f.get("browser_download_url", ""),
                                "sha256": (f.get("digest") or "").split(":")[-1].lower(),
                                "taille": int(f.get("size") or 0),
                                "date": publie[:10]}
                # Lien du bouton : l'APK de la release qui a la même version que le site
                if tag == version_site and not lien:
                    lien = f.get("browser_download_url", "")
                    empreinte = (f.get("digest") or "").split(":")[-1].lower()
        if app.get("source") == "release" and derniere.get("lien"):
            version_site, lien, empreinte = derniere["version"], derniere["lien"], derniere["sha256"]
        apps[app["id"]] = {"total": total, "depuis": depuis, "version": version_site, "lien": lien, "sha256": empreinte}
        if app.get("source") == "release" and derniere:
            apps[app["id"]]["derniere"] = derniere
        print(f"{app['id']} : {total} téléchargements depuis {depuis or '?'} ; lien {'trouvé' if lien else 'ABSENT (bouton vers le site)'}")

    # Livres et documents à imprimer : comptés à part (le total des applications ne change pas)
    try:
        livres = LIVRES.compter(lire, datetime.datetime.now(datetime.timezone.utc))
    except Exception as e:
        print(f"Livres : lecture impossible ({e}), anciens chiffres conservés")
        livres = anciens_livres

    OUVERTURES.outils_copies()  # un outil remplacé par sa nouvelle version retrouve son compteur
    outils = OUVERTURES.relever(lire_simple, anciens_outils)

    donnees = {
        "maj": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d"),
        "total": sum(a["total"] for a in apps.values()),
        "applications": apps,
        "livres": livres,
        "outils": outils,
    }
    os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
    # On ne réécrit pas le fichier si seuls les chiffres de la date changent
    if ancien == apps and anciens_livres == livres and anciens_outils == outils and os.path.isfile(SORTIE):
        print("Aucun changement.")
    else:
        with open(SORTIE, "w", encoding="utf-8") as fh:
            json.dump(donnees, fh, indent=2, ensure_ascii=False)
            fh.write("\n")
        print("Total :", donnees["total"])
    # Nouvelle release d'une application "source": "release" : on reconstruit le site
    # (fiche, bouton, mises-a-jour.json) sans que personne n'ait à toucher au site.
    nouvelles = [a["id"] for a in APPS.APPS if a.get("source") == "release"
                 and (apps.get(a["id"]) or {}).get("derniere") != (ancien.get(a["id"]) or {}).get("derniere")]
    if nouvelles:
        print("Nouvelle version publiée :", ", ".join(nouvelles), "- reconstruction du site")
        import subprocess
        subprocess.run([sys.executable, os.path.join(ICI, "build.py")], check=True)
    liens_mises_a_jour()


def liens_mises_a_jour():
    """mises-a-jour.json : lien de la release si c'est exactement le même APK, sinon le site."""
    import releases as RELEASES
    chemin = os.path.join(RACINE, "mises-a-jour.json")
    if not os.path.isfile(chemin):
        return
    with open(chemin, encoding="utf-8") as fh:
        majs = json.load(fh)
    par_id = {a["id"]: a for a in APPS.APPS}
    change = False
    for item in majs.get("applications", []):
        app = par_id.get(item.get("id"))
        if not app or not app.get("apk") or app["apk"].startswith("http"):
            continue
        voulu = RELEASES.lien_release(app["id"], item.get("version", ""), item.get("sha256", "")) \
            or "https://ayneha.org/" + app["apk"]
        print(f"{app['id']} : mises à jour depuis {'la release GitHub' if 'github.com' in voulu else 'le site'}")
        if item.get("apk") != voulu:
            item["apk"] = voulu
            change = True
    if change:
        with open(chemin, "w", encoding="utf-8") as fh:
            json.dump(majs, fh, indent=2, ensure_ascii=False)
            fh.write("\n")


if __name__ == "__main__":
    main()
