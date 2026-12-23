# Nombre d'ouvertures des outils web, compté par un petit programme de Maïgus sur Cloudflare
# (_src/cloudflare/compteur-ouvertures.js). Il ne garde que le nom de l'outil et un nombre.
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# La page d'un outil envoie son nom (ouvertures.js) ; compteurs.py relit les totaux toutes les
# 6 heures et les écrit dans assets/data/telechargements.json : pour AFFICHER les chiffres, le
# site ne contacte donc aucun autre service.
# ADRESSE vide = compteur éteint : rien n'est envoyé ni affiché.

import json
import os
import re

import reperer as REPERER

ADRESSE = "https://ayneha-ouvertures.mahamadouissiakamaiga.workers.dev"

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)

# outil : (mot affiché, page du site ou fichier de l'outil où se fait l'ouverture)
# La liste se fait toute seule : ce sont les cartes de la page « Outils en ligne » (reperer.py).
NOMS = {"convertisseur.html": "transcripteur"}
OUTILS = REPERER.outils(NOMS)
DEBUT, FIN = "<!-- ouvertures -->", "<!-- /ouvertures -->"


def script(outil):
    with open(os.path.join(ICI, "ouvertures.js"), encoding="utf-8") as fh:
        js = fh.read().strip()
    return f'{DEBUT}<script>{js}("{outil}", "{ADRESSE}");</script>{FIN}'


def script_page(nom):
    """Script d'une page du site (la même en français et en anglais), ou rien."""
    for outil, (_, page) in OUTILS.items():
        if ADRESSE and page == nom:
            return "\n" + script(outil)
    return ""


def liste_publique():
    """assets/data/outils.json : le programme Cloudflare y vérifie qu'un outil existe vraiment."""
    chemin = os.path.join(RACINE, "assets", "data", "outils.json")
    with open(chemin, "w", encoding="utf-8") as fh:
        json.dump({"outils": list(OUTILS)}, fh, indent=2)
        fh.write("\n")


def compteur(outil, balise="p"):
    if not ADRESSE:
        return ""
    return f'<{balise} class="petit compteur" data-compteur-outil="{outil}" data-mot="{OUTILS[outil][0]}" hidden></{balise}>'


def outils_copies():
    """Éditeur et Dico : fichiers à part, le script est mis (ou retiré) juste avant </body>."""
    for outil, (_, page) in OUTILS.items():
        chemin = os.path.join(RACINE, page)
        if "/" not in page or not os.path.isfile(chemin):
            continue
        with open(chemin, encoding="utf-8", newline="") as fh:
            avant = fh.read()
        apres = re.sub(re.escape(DEBUT) + r".*?" + re.escape(FIN) + r"\n?", "", avant, flags=re.S)
        if ADRESSE:
            i = apres.rindex("</body>")
            apres = apres[:i] + script(outil) + "\n" + apres[i:]
        if apres != avant:
            with open(chemin, "w", encoding="utf-8", newline="") as fh:
                fh.write(apres)


def relever(lire, anciens):
    """Totaux du compteur. Compteur éteint, en panne ou remis à zéro : on garde les anciens chiffres."""
    if not ADRESSE:
        return anciens
    try:
        recus = lire(ADRESSE).get("outils", {})
    except Exception as e:
        print(f"Ouvertures : lecture impossible ({e}), anciens chiffres conservés")
        return anciens
    res = {o: max(int(recus.get(o) or 0), int(anciens.get(o) or 0)) for o in OUTILS}
    print("Ouvertures :", res)
    return res
