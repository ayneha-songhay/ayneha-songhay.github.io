# Repère tout seul ce que le site doit compter, en lisant ses pages :
#  - les outils web : les cartes de la page « Outils en ligne » (outils.html) ;
#  - les PDF : les boutons de téléchargement des pages « Enseigner AYNEHA » et « Ressources ».
# Ajouter une carte ou un PDF dans ces pages suffit : aucune liste à tenir à la main.
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later

import html
import os
import re
import unicodedata
import urllib.parse

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
DOSSIER = "assets/telechargements/"
PAGES_PDF = ("education.html", "ressources.html")

CARTE = re.compile(r'<a class="outil" href="([^"]+)"[^>]*>.*?</a>', re.S)
LIEN_PDF = re.compile(r'<a\b[^>]*\bhref="' + re.escape(DOSSIER) + r'([^"]+\.pdf)"[^>]*>', re.I)
TITRE = re.compile(r"<h3[^>]*>(.*?)</h3>", re.S)
FEMININS = {"la", "ma", "une", "affiche", "carte", "fiche", "liste", "brochure", "grille", "horloge",
            "calculatrice", "histoire", "chanson", "lecon", "leçon", "table", "frise", "notice", "présentation"}


def lire(langue, page):
    chemin = os.path.join(ICI, "pages-en" if langue == "en" else "pages", page)
    if not os.path.isfile(chemin):
        return ""
    with open(chemin, encoding="utf-8") as fh:
        return fh.read()


def feminin(titre):
    """« La répartition... », « Affiche... », « L'horloge... » : on écrit Téléchargée, Ouverte."""
    mots = re.sub(r"^l['’]", "", titre.strip().lower()).split()
    return bool(mots) and mots[0].strip(",:") in FEMININS


def titre_de(morceau):
    t = TITRE.findall(morceau)
    return html.unescape(re.sub(r"<[^>]+>|\{\{[^}]*\}\}", "", t[-1])).strip() if t else ""


def simple(texte):
    """Texte sans accent ni espace, pour un nom de fichier ou d'outil."""
    t = unicodedata.normalize("NFKD", texte).encode("ascii", "ignore").decode()
    return re.sub(r"-{2,}", "-", re.sub(r"[^A-Za-z0-9._]+", "-", t)).strip("-.")


# ---------------------------------------------------------------- outils web
def outil_de(href, anciens_noms):
    """(nom compté, page ou fichier où se fait l'ouverture), ou None (autre site)."""
    href = href.split("#")[0].split("?")[0]
    if not href or ":" in href or href.startswith("/"):
        return None
    dossier = href.split("/")[0] if "/" in href else href.rsplit(".", 1)[0]
    nom = anciens_noms.get(href) or simple(dossier).lower().replace(".", "-").replace("_", "-")[:40].strip("-")
    # Un outil qui a son propre dossier (éditeur, Dico) s'ouvre là ; sinon c'est la page elle-même
    if os.path.isfile(os.path.join(RACINE, dossier, "index.html")) and dossier not in ("en", "assets", "_src"):
        return nom, dossier + "/index.html"
    return nom, href


def outils(anciens_noms):
    res = {}
    for langue in ("fr", "en"):   # le titre français donne « Ouvert » ou « Ouverte »
        for m in CARTE.finditer(lire(langue, "outils.html")):
            o = outil_de(m.group(1), anciens_noms)
            if o and o[0] not in res:
                res[o[0]] = ("Ouverte" if langue == "fr" and feminin(titre_de(m.group(0))) else "Ouvert", o[1])
    return res


# ---------------------------------------------------------------- PDF
def pdf_de(langue, page):
    """[(fichier, titre)] des boutons de téléchargement. Un lien « target=_blank » se lit dans le
    navigateur : GitHub le ferait télécharger, il reste donc comme il est et n'est pas compté."""
    res, src = [], lire(langue, page)
    for m in LIEN_PDF.finditer(src):
        fichier = urllib.parse.unquote(html.unescape(m.group(1)))
        if "_blank" in m.group(0) or fichier in [f for f, _ in res]:
            continue
        if not os.path.isfile(os.path.join(RACINE, DOSSIER, fichier)):
            print("ATTENTION, PDF absent du site :", fichier)
            continue
        res.append((fichier, titre_de(src[:m.start()])))
    return res


def livres(anciens_id):
    """Un document par PDF ; les versions française et anglaise d'un même document vont ensemble."""
    docs, groupe = [], {}
    for page in PAGES_PDF:
        fr, en = pdf_de("fr", page), pdf_de("en", page)
        noms_fr, noms_en = [f for f, _ in fr], [f for f, _ in en]
        seuls_fr = [f for f in noms_fr if f not in noms_en]
        seuls_en = [f for f in noms_en if f not in noms_fr]
        for f, titre in fr + en:
            if f not in groupe and f not in seuls_en:
                groupe[f] = {"titre": titre, "fichiers": [f]}
                docs.append(groupe[f])
        # Même nombre de PDF propres à chaque langue : même ordre dans les deux pages
        paires = dict(zip(seuls_en, seuls_fr)) if len(seuls_en) == len(seuls_fr) else {}
        for f, titre in en:
            if f in groupe:
                groupe[f].setdefault("titre_en", titre)
                continue
            if f in paires:
                groupe[f] = groupe[paires[f]]
                groupe[f]["fichiers"].append(f)
                groupe[f].setdefault("titre_en", titre)
            else:
                groupe[f] = {"titre": "", "titre_en": titre, "fichiers": [f]}
                docs.append(groupe[f])
    res, pris = [], set()
    for d in docs:
        fichiers = []
        for f in d["fichiers"]:
            nom, n = simple(f), 2
            while nom.lower() in pris:
                nom, n = simple(f[:-4]) + f"-{n}.pdf", n + 1
            pris.add(nom.lower())
            fichiers.append((f, nom))
        res.append({"id": anciens_id.get(d["fichiers"][0]) or fichiers[0][1][:-4].lower().replace(".", "-").replace("_", "-"),
                    "mot": "Téléchargée" if feminin(d["titre"]) else "Téléchargé", "fichiers": fichiers,
                    "titre": d["titre"] or d.get("titre_en", ""), "titre_en": d.get("titre_en") or d["titre"]})
    return res


# ---------------------------------------------------------------- place des compteurs dans les pages
def placer(page, src, livres, outils, anciens_noms):
    """Met la ligne du compteur dans chaque carte (la même chose en français et en anglais)."""
    if page == "outils.html":
        def carte(m):
            o = outil_de(m.group(1), anciens_noms)
            if not o:
                return m.group(0)
            bloc = re.sub(r"[ \t]*\{\{compteur-outil:[^}]*\}\}\n?", "", m.group(0))
            ligne = "{{compteur-outil:%s}}\n      " % o[0]
            i = bloc.find('<span class="lien">')
            return bloc[:i] + ligne + bloc[i:] if i > -1 else bloc[:-4] + ligne + "</a>"
        return CARTE.sub(carte, src)
    if page in PAGES_PDF:
        src = re.sub(r"[ \t]*\{\{compteur-livre:[^}]*\}\}\n?", "", src)
        ident = {f: l["id"] for l in livres for f, _ in l["fichiers"]}
        morceaux, fin = [], 0
        for m in LIEN_PDF.finditer(src):
            i = ident.get(urllib.parse.unquote(html.unescape(m.group(1))))
            if not i or "_blank" in m.group(0) or "btn" not in m.group(0):
                continue
            ou = m.start()
            avant = src[fin:ou]
            boutons = avant.rfind('<div class="boutons">')
            if boutons > -1 and "</div>" not in avant[boutons:]:
                ou = fin + boutons                      # au-dessus de la rangée de boutons
                avant = avant[:boutons]
            if avant.rstrip().endswith("</div>"):
                ou = fin + avant.rindex("</div>")       # liste de Ressources : sous le texte
            morceaux += [src[fin:ou], "{{compteur-livre:%s}}" % i]
            fin = ou
        return "".join(morceaux) + src[fin:]
    for nom, (_, ouverture) in outils.items():          # la page de l'outil elle-même
        if page in (ouverture, os.path.dirname(ouverture) + ".html") and "{{compteur-outil:" not in src:
            return re.sub(r"(<h1[^>]*>.*?</h1>)", lambda m: m.group(1) + "\n    {{compteur-outil:%s}}" % nom, src, count=1, flags=re.S)
    return src
