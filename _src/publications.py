# Publications de la page Presse, prises automatiquement dans la page Ressources.
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Chaque livre de la page Ressources (<li class="livre"> avec son titre, sa description, son DOI
# et son bouton « Télécharger le PDF ») apparaît aussi dans la page Presse, avec une citation prête
# à copier. Pour un nouveau livre, il suffit de l'ajouter à la page Ressources, comme d'habitude :
# la page Presse suit seule. La couverture et le bouton « Feuilleter » viennent de apercus.py.

import html
import os
import re

ICI = os.path.dirname(os.path.abspath(__file__))
AUTEUR = "MAIGA, Mahamadou Issiaka (MAIGUS)"
LIVRE = re.compile(r'<li\b[^>]*class="livre"[^>]*>(.*?)</li>', re.S)


def _texte(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def livres(lang="fr"):
    chemin = os.path.join(ICI, "pages-en" if lang == "en" else "pages", "ressources.html")
    src = open(chemin, encoding="utf-8").read()
    sortie = []
    for m in LIVRE.finditer(src):
        bloc = m.group(1)
        titre = re.search(r"<h3>(.*?)</h3>", bloc, re.S)
        desc = re.search(r"</h3>\s*<p>(.*?)</p>", bloc, re.S)
        doi = re.search(r"https://doi\.org/(10\.[^\"<\s]+)", bloc)
        bouton = re.search(r'<a\b[^>]*\bdownload\b[^>]*>.*?</a>', bloc, re.S)
        if not (titre and bouton):
            continue
        sortie.append({"titre": _texte(titre.group(1)), "desc": desc.group(1) if desc else "",
                       "doi": doi.group(1) if doi else "", "bouton": bouton.group(0)})
    return sortie


def citation(livre, annee):
    c = f"{AUTEUR} ({annee}). {livre['titre']}. Zenodo."
    if livre["doi"]:
        c += f" https://doi.org/{livre['doi']}"
    return c


def rendu(lang="fr", annee=2026):
    en = lang == "en"
    copier = "Copy the citation" if en else "Copier la citation"
    citer = "Cite:" if en else "Citer :"
    items = []
    for lv in livres(lang):
        c = citation(lv, annee)
        items.append(
            f'<li class="livre"><div><h3>{html.escape(lv["titre"])}</h3><p>{lv["desc"]}</p>'
            f'<p class="citation"><span>{citer}</span> <q>{html.escape(c)}</q> '
            f'<button type="button" class="lien-bouton" data-copier="{html.escape(c, quote=True)}">{copier}</button></p></div>'
            f'{lv["bouton"]}</li>')
    return '<ul class="ressources publications">' + "".join(items) + "</ul>"


def nombre(lang="fr"):
    return len(livres(lang))
