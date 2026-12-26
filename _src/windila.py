# Les écritures d'Afrique de l'Ouest recensées sur windila.org, pour la page « écritures d'Afrique ».
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# La liste vient du fichier llms.txt de windila (une ligne par fiche : nom, créateur, pays, type,
# statut Unicode). À chaque construction, build.py essaie de télécharger la version à jour ; sans
# connexion, il garde la dernière copie (_src/donnees/windila-llms.txt). Une écriture d'Afrique de
# l'Ouest ajoutée sur windila apparaît donc seule sur ayneha.org, avec son lien windila.
# Seules les années ci-dessous sont écrites à la main : elles viennent de la page elle-même
# (sources déjà citées) ou de la fiche windila ; sans source, aucune année n'est affichée.

import html
import os
import re
import urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
COPIE = os.path.join(ICI, "donnees", "windila-llms.txt")
ADRESSE = "https://windila.org/llms.txt"

OUEST = ["Mali", "Niger", "Burkina Faso", "Sénégal", "Gambie", "Guinée-Bissau", "Guinée", "Sierra Leone",
         "Libéria", "Côte d'Ivoire", "Ghana", "Togo", "Bénin", "Nigeria", "Mauritanie", "Cap-Vert"]
# Écritures hors Afrique de l'Ouest à garder malgré tout (aucune pour le moment)
GARDER = set()

PAYS_EN = {"Mali": "Mali", "Niger": "Niger", "Burkina Faso": "Burkina Faso", "Sénégal": "Senegal", "Gambie": "Gambia",
           "Guinée-Bissau": "Guinea-Bissau", "Guinée": "Guinea", "Sierra Leone": "Sierra Leone", "Libéria": "Liberia",
           "Côte d'Ivoire": "Côte d'Ivoire", "Ghana": "Ghana", "Togo": "Togo", "Bénin": "Benin", "Nigeria": "Nigeria",
           "Mauritanie": "Mauritania", "Cap-Vert": "Cape Verde", "Cameroun": "Cameroon", "Algérie": "Algeria",
           "Congo": "Congo", "Afrique de l'Ouest": "West Africa", "Sahel": "Sahel"}
TYPES_EN = {"Alphabet": "Alphabet", "Syllabaire": "Syllabary", "Abjad": "Abjad", "Alphasyllabaire": "Alphasyllabary",
            "Logographique": "Logographic", "Idéographique": "Ideographic", "À confirmer": "To be confirmed"}
UNICODE_EN = {"Encodé": "In Unicode", "Non encodé": "Not in Unicode", "Via écriture parente": "Via a parent script"}
UNICODE_FR = {"Encodé": "dans Unicode", "Non encodé": "pas dans Unicode", "Via écriture parente": "via une écriture parente"}
NOMS_EN = {"tifinagh-touareg": "Tuareg Tifinagh", "adinkra-symboles": "Adinkra (symbols)",
           "ajami-arabe-adapte": "Ajami (adapted Arabic)", "songhay-rtl-2019": "Songhay (right-to-left script, 2019)",
           "kabas": "Kabas (Zarma alphabet)", "nsibidi-moderne": "Modern Nsibidi (KBI Type 2026)",
           "ideogrammes-bambara": "Bambara ideograms", "ideogrammes-bozo": "Bozo ideograms",
           "dogon-anciens": "Ancient Dogon pictograms and ideograms", "ga-samai": "Ga Samai (Ga symbols)",
           "anjemi": "Anjẹmi (Yoruba Ajami)", "haoussa-alkanawi": "Hausa (Yusuf Zakariya Alkanawi's alphabet)",
           "haoussa-salifou-hausa": "Hausa (Salifou Hausa, Gobiri)", "haoussa-raina-kama": "Hausa (Raina Kama)",
           "haoussa-tafi": "Hausa (Tafi)", "nubien-copte-onciale": "Nubian (Coptic uncial)"}
# Années : celles de la page (sources déjà citées sur ayneha.org) et celles écrites sur la fiche windila.
ANNEES = {"vai": ("vers 1833", "around 1833"), "bamum": ("1896 - vers 1910", "1896 - around 1910"),
          "mende-kikakui": ("1921 ; vers 1917 selon windila", "1921; around 1917 according to windila"),
          "masaba": ("1930", "1930"), "n-ko": ("1949", "1949"), "bete": ("1956", "1956"), "garay": ("1961", "1961"),
          "n-ti": ("1984-1985", "1984-1985"), "adlam": ("1989", "1989"), "kore-sebeli": ("2009", "2009"),
          "ndebe": ("2009-2020", "2009-2020"), "adinkra-alphabet": ("2015", "2015"),
          "oduduwa-ohun-oduduwa": ("2016-2017", "2016-2017"), "dogon-nene": ("2019", "2019"),
          "epchos": ("vers 2019", "around 2019"), "nwagu-aneke": ("années 1950", "1950s"), "ayneha": ("2026", "2026")}

LIGNE = re.compile(r"- \[(.+?)\]\(https://windila\.org/fr/([^)]+)\.html\) : (.*)$")


def actualiser():
    """Télécharge le llms.txt de windila s'il est joignable ; sinon garde la copie."""
    try:
        with urllib.request.urlopen(urllib.request.Request(ADRESSE, headers={"User-Agent": "ayneha.org-build"}), timeout=8) as r:
            texte = r.read().decode("utf-8")
        if texte.startswith("# windila") and "## Fiches" in texte:
            with open(COPIE, "w", encoding="utf-8") as fh:
                fh.write(texte)
    except Exception:
        pass


def ecritures():
    sortie = []
    for ligne in open(COPIE, encoding="utf-8"):
        m = LIGNE.match(ligne.strip())
        if not m:
            continue
        nom, slug, reste = m.group(1), m.group(2), m.group(3)
        parts = [p.strip() for p in reste.split(" · ")]
        if len(parts) < 4:
            continue
        pays_txt, typ, uni = parts[-4], parts[-3], parts[-2]
        # mot entier : « Niger » ne doit pas trouver « Nigeria », ni « Guinée » « Guinée-Bissau »
        pays = [p for p in OUEST if re.search(r"(?<![\w-])" + re.escape(p) + r"(?![\w-])", pays_txt)]
        if not pays and ("Afrique de l'Ouest" in pays_txt or "Sahel" in pays_txt):
            pays = ["Afrique de l'Ouest" if "Afrique de l'Ouest" in pays_txt else "Sahel"]
        if "Cameroun" in pays_txt and slug in GARDER:
            pays = ["Cameroun"]
        if not pays:
            continue
        sortie.append({"slug": slug, "nom": nom, "pays": pays, "type": typ, "unicode": uni})
    sortie.sort(key=lambda e: e["nom"].lower().replace("é", "e").replace("'", ""))
    return sortie


def _court(nom, tous):
    """« Wolof Saaliw Wi (Saaliw-wi, « Wolof wi ») » -> « Wolof Saaliw Wi », si ce nom court reste unique."""
    if "(" not in nom or len(nom) <= 30:
        return nom
    court = nom.split("(")[0].strip()
    return nom if sum(1 for n in tous if n.split("(")[0].strip() == court) > 1 else court


def rendu(en=False):
    liste = ecritures()
    tous = [e["nom"] for e in liste]
    langue = "en" if en else "fr"
    pays_compte = {}
    items = []
    for e in liste:
        nom = NOMS_EN.get(e["slug"], _court(e["nom"], tous)) if en else _court(e["nom"], tous)
        pays = [PAYS_EN.get(p, p) if en else p for p in e["pays"]]
        for p in pays:
            pays_compte[p] = pays_compte.get(p, 0) + 1
        typ = TYPES_EN.get(e["type"], e["type"]) if en else e["type"]
        uni = (UNICODE_EN if en else UNICODE_FR).get(e["unicode"], e["unicode"])
        annee = ANNEES.get(e["slug"], ("", ""))[1 if en else 0]
        details = " · ".join(x for x in [", ".join(pays), typ, annee, uni] if x)
        lien = f"https://windila.org/{langue}/{e['slug']}.html"
        classe = ' class="ecr-ayneha"' if e["slug"] == "ayneha" else ""
        items.append(f'<li{classe} data-pays="{html.escape("|".join(pays))}"><strong>{html.escape(nom)}</strong>'
                     f'<span>{html.escape(details)}</span><a href="{lien}" rel="noopener">windila.org/{langue}/{e["slug"]}</a></li>')
    tous_txt = "All" if en else "Toutes"
    puces = [f'<button type="button" class="actif" data-filtre="">{tous_txt} ({len(liste)})</button>']
    for p, n in sorted(pays_compte.items(), key=lambda x: (-x[1], x[0])):
        puces.append(f'<button type="button" data-filtre="{html.escape(p)}">{html.escape(p)} ({n})</button>')
    titre = "Filter by country" if en else "Filtrer par pays"
    return (f'<div class="ecr-filtres" role="group" aria-label="{titre}">{"".join(puces)}</div>'
            f'<ul class="ecr-liste">{"".join(items)}</ul>'
            '<script>(function(){var z=document.currentScript.previousElementSibling,f=z.previousElementSibling;'
            'f.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;'
            'f.querySelectorAll("button").forEach(function(x){x.classList.toggle("actif",x===b)});var p=b.getAttribute("data-filtre");'
            'z.querySelectorAll("li").forEach(function(li){li.hidden=!!p&&("|"+li.getAttribute("data-pays")+"|").indexOf("|"+p+"|")<0})})})();</script>')


def nombre():
    return len(ecritures())


def lien(slug, en=False):
    return f"https://windila.org/{'en' if en else 'fr'}/{slug}.html"
