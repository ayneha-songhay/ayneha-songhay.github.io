# Aperçus des livres et documents PDF : une vignette de la couverture et un bouton « Feuilleter ».
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Tout est automatique : chaque bouton « Télécharger le PDF » d'un fichier de assets/telechargements/
# reçoit sa vignette et son aperçu. Les images sont faites à partir du PDF lui-même (pdftoppm) et
# gardées dans assets/img/apercus/<nom>/ ; elles ne sont refaites que si le PDF change (empreinte).
# Sans pdftoppm (par ex. sur GitHub), les images déjà présentes sont gardées telles quelles.

import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import tempfile
import urllib.parse

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER_PDF = os.path.join(RACINE, "assets", "telechargements")
DOSSIER_IMG = os.path.join(RACINE, "assets", "img", "apercus")
INDEX = os.path.join(DOSSIER_IMG, "apercus.json")
LARGEUR = 560          # largeur des pages de l'aperçu (px)
MAX_PAGES = 6          # couverture + 5 pages prises dans tout le document

TEXTES = {"fr": ("Feuilleter", "Aperçu de"), "en": ("Preview", "Preview of")}


def _nom(fichier):
    base = re.sub(r"[^a-z0-9]+", "-", fichier[:-4].lower()).strip("-")
    return base or "document"


def _empreinte(chemin):
    with open(chemin, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def _lire_index():
    try:
        with open(INDEX, encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return {}


def _pages_choisies(n):
    if n <= MAX_PAGES:
        return list(range(1, n + 1))
    choix = [1] + [max(2, round(n * f)) for f in (0.12, 0.3, 0.48, 0.66, 0.84)]
    return sorted(set(choix))


def _nombre_pages(chemin):
    sortie = subprocess.run(["pdfinfo", chemin], capture_output=True, text=True, check=True).stdout
    return int(re.search(r"Pages:\s+(\d+)", sortie).group(1))


def _fabriquer(fichier, index):
    """Fait (ou garde) les images d'un PDF ; renvoie la liste des chemins web des pages."""
    chemin = os.path.join(DOSSIER_PDF, fichier)
    if not os.path.isfile(chemin):
        return []
    nom, sha = _nom(fichier), _empreinte(chemin)
    deja = index.get(fichier)
    if deja and deja.get("sha256") == sha and all(os.path.isfile(os.path.join(RACINE, p)) for p in deja["pages"]):
        return deja["pages"]
    if not (shutil.which("pdftoppm") and shutil.which("pdfinfo")):
        return deja["pages"] if deja else []
    from PIL import Image
    dossier = os.path.join(DOSSIER_IMG, nom)
    shutil.rmtree(dossier, ignore_errors=True)
    os.makedirs(dossier)
    pages = []
    with tempfile.TemporaryDirectory() as tmp:
        for p in _pages_choisies(_nombre_pages(chemin)):
            subprocess.run(["pdftoppm", "-r", "110", "-png", "-f", str(p), "-l", str(p), "-singlefile",
                            chemin, os.path.join(tmp, "p")], check=True)
            im = Image.open(os.path.join(tmp, "p.png")).convert("RGB")
            im = im.resize((LARGEUR, round(im.height * LARGEUR / im.width)), Image.LANCZOS)
            web = f"assets/img/apercus/{nom}/p{p:03d}.webp"
            im.save(os.path.join(RACINE, web), "WEBP", quality=80)
            pages.append(web)
    index[fichier] = {"sha256": sha, "pages": pages}
    return pages


_INDEX = None
def _pages(fichier):
    global _INDEX
    if _INDEX is None:
        _INDEX = _lire_index()
    avant = json.dumps(_INDEX, sort_keys=True)
    pages = _fabriquer(fichier, _INDEX)
    if json.dumps(_INDEX, sort_keys=True) != avant:
        os.makedirs(DOSSIER_IMG, exist_ok=True)
        with open(INDEX, "w", encoding="utf-8") as fh:
            json.dump(_INDEX, fh, ensure_ascii=False, indent=1, sort_keys=True)
    return pages


LIEN = re.compile(r'<a\b[^>]*href="assets/telechargements/([^"]+\.pdf)"[^>]*\bdownload\b[^>]*>.*?</a>', re.S)


def ajouter(src, lang="fr"):
    """Ajoute la vignette et le bouton « Feuilleter » à chaque bouton de téléchargement d'un PDF."""
    t = TEXTES["en" if lang == "en" else "fr"]
    morceaux, fin = [], 0
    for m in LIEN.finditer(src):
        fichier = urllib.parse.unquote(html.unescape(m.group(1)))
        pages = _pages(fichier)
        if not pages:
            continue
        # conteneur : le <li> ou l'encadré qui contient ce bouton
        debut = max(src.rfind("<li", 0, m.start()), src.rfind('<div class="encadre"', 0, m.start()))
        if debut < fin:
            continue
        ouv = src.index(">", debut) + 1
        titre = re.search(r"<h3>(.*?)</h3>", src[ouv:m.start()], re.S)
        titre = re.sub(r"<[^>]+>", "", titre.group(1)).strip() if titre else fichier
        donnees = html.escape(json.dumps(pages), quote=True)
        attrs = f'data-apercu="{donnees}" data-apercu-titre="{html.escape(titre, quote=True)}"'
        vignette = (f'<button type="button" class="apercu-vignette" {attrs} aria-label="{t[1]} {html.escape(titre)}">'
                    f'<img src="{pages[0]}" alt="" loading="lazy" width="120" height="170"></button>')
        voir_deja = re.search(r'href="assets/telechargements/' + re.escape(m.group(1)) + r'"[^>]*target="_blank"', src[ouv:m.start()])
        bouton = "" if voir_deja else f'<button type="button" class="btn btn-ligne btn-petit" {attrs}>{t[0]}</button>'
        tag = src[debut:ouv]
        if tag.startswith("<li"):
            tag = tag.replace("<li", '<li data-avec-apercu', 1)
        lien = m.group(0)
        if bouton:
            dans_boutons = src.rfind('<div class="boutons">', ouv, m.start()) != -1
            lien = lien + bouton if dans_boutons else f'<div class="boutons">{lien}{bouton}</div>'
        morceaux.append(src[fin:debut] + tag + vignette + src[ouv:m.start()] + lien)
        fin = m.end()
    morceaux.append(src[fin:])
    return "".join(morceaux)
