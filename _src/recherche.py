# Recherche dans tout le site AYNEHA.
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# 1. ancrer() donne un identifiant (id) à chaque titre h2/h3 du contenu qui n'en a pas,
#    pour que la recherche puisse mener droit à la bonne section.
# 2. ecrire_index() lit toutes les pages produites et écrit assets/data/recherche-fr.json et
#    recherche-en.json : une entrée par section (page, titre de section, ancre, texte), plus les
#    mots du lexique. Tout se fait à la construction : une nouvelle page ou un nouveau mot
#    arrive seul dans la recherche, sans liste à tenir à la main.

import html
import json
import os
import re
import unicodedata

# Zone privée Unicode (caractères AYNEHA) : on ne les indexe pas, ils ne se tapent pas au clavier latin.
_PUA = re.compile("[\U000F0000-\U0010FFFF\uE000-\uF8FF]")
_TITRE = re.compile(r"<(h[23])\b([^>]*)>(.*?)</\1>", re.S | re.I)
_BALISE = re.compile(r"<[^>]+>")


def _texte(fragment):
    fragment = re.sub(r"<(script|style|svg|template)\b.*?</\1>", " ", fragment, flags=re.S | re.I)
    fragment = re.sub(r"</(td|th)>", " · ", fragment, flags=re.I)
    t = html.unescape(_BALISE.sub(" ", fragment))
    t = _PUA.sub(" ", t)
    return re.sub(r"\s+", " ", t).strip()


def _slug(texte):
    t = unicodedata.normalize("NFKD", texte)
    t = "".join(c for c in t if not unicodedata.combining(c)).lower()
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t[:48] or "section"


def ancrer(page_html):
    """Ajoute un id aux h2/h3 du <main> qui n'en ont pas (identifiants uniques dans la page)."""
    debut = page_html.find("<main")
    fin = page_html.find("</main>")
    if debut < 0 or fin < 0:
        return page_html
    vus = set(re.findall(r'\bid="([^"]+)"', page_html))
    main = page_html[debut:fin]

    def rep(m):
        balise, attrs, contenu = m.group(1), m.group(2), m.group(3)
        if re.search(r'\bid="', attrs):
            return m.group(0)
        base = _slug(_texte(contenu))
        ident, i = base, 2
        while ident in vus:
            ident, i = f"{base}-{i}", i + 1
        vus.add(ident)
        return f'<{balise}{attrs} id="{ident}">{contenu}</{balise}>'

    return page_html[:debut] + _TITRE.sub(rep, main) + page_html[fin:]


def _sections(page_html):
    """Découpe le <main> d'une page en sections : (titre, ancre, texte)."""
    m = re.search(r"<main\b[^>]*>(.*)</main>", page_html, re.S)
    if not m:
        return []
    main = m.group(1)
    morceaux = []
    pos, titre, ancre = 0, "", ""
    for t in _TITRE.finditer(main):
        morceaux.append((titre, ancre, main[pos:t.start()]))
        titre = _texte(t.group(3))
        a = re.search(r'\bid="([^"]+)"', t.group(2))
        ancre = a.group(1) if a else ""
        pos = t.end()
    morceaux.append((titre, ancre, main[pos:]))
    sortie = []
    for titre, ancre, frag in morceaux:
        txt = _texte(frag)
        if txt or titre:
            sortie.append((titre, ancre, txt[:4000]))
    return sortie


def _titre_page(page_html):
    m = re.search(r"<h1\b[^>]*>(.*?)</h1>", page_html, re.S)
    if m and _texte(m.group(1)):
        return _texte(m.group(1))
    m = re.search(r"<title>(.*?)</title>", page_html, re.S)
    return html.unescape(m.group(1)).split(" - ")[0].strip() if m else ""


# Pages qui n'ont rien à faire dans les résultats (vérification Google, erreur 404).
_IGNORER = re.compile(r"^(google[0-9a-f]+\.html|404\.html)$")


def ecrire_index(racine, pages, lexique):
    """pages : liste des chemins produits (ex. "alphabet.html", "en/faq.html")."""
    for lang in ("fr", "en"):
        entrees = []
        for chemin in sorted(pages):
            est_en = chemin.startswith("en/")
            if est_en != (lang == "en"):
                continue
            nom = chemin[3:] if est_en else chemin
            if _IGNORER.match(nom):
                continue
            src = open(os.path.join(racine, chemin), encoding="utf-8").read()
            if 'name="robots" content="noindex"' in src:
                continue
            tp = _titre_page(src)
            for titre, ancre, txt in _sections(src):
                entrees.append({"p": nom, "t": tp, "s": titre, "a": ancre, "x": txt})
        mots = [{"m": m[0], "s": (m[2] if lang == "en" else m[1]), "c": m[3]} for m in lexique.MOTS]
        dossier = os.path.join(racine, "assets", "data")
        os.makedirs(dossier, exist_ok=True)
        with open(os.path.join(dossier, f"recherche-{lang}.json"), "w", encoding="utf-8") as fh:
            json.dump({"pages": entrees, "mots": mots}, fh, ensure_ascii=False, separators=(",", ":"))
