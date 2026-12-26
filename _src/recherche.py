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
        # page écrite à part (ex. petition.html) : on prend le corps, sans menus ni scripts
        m = re.search(r"<body\b[^>]*>(.*)</body>", page_html, re.S)
        if not m:
            return []
    main = re.sub(r"<(script|style|nav|header|footer|form|noscript)\b.*?</\1>", " ", m.group(1), flags=re.S)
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
    if m:
        h1 = re.sub(r'<span class="etiquette[^"]*"[^>]*>.*?</span>', "", m.group(1), flags=re.S)
        if _texte(h1):
            return _texte(h1)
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
            if "<main" not in src:  # page écrite à part : son titre d'onglet est plus parlant
                mt = re.search(r"<title>(.*?)</title>", src, re.S)
                if mt:
                    tp = _texte(mt.group(1)).split(" | ")[0].strip() or tp
            for titre, ancre, txt in _sections(src):
                entrees.append({"p": nom, "t": tp, "s": titre, "a": ancre, "x": txt})
        if lang == "en":
            # pages écrites seulement en français (ex. petition.html) : Tata et la recherche anglaises les trouvent aussi
            deja = {e["p"] for e in entrees}
            for chemin in sorted(pages):
                if chemin.startswith("en/") or chemin in deja or _IGNORER.match(chemin) or ("en/" + chemin) in pages:
                    continue
                src = open(os.path.join(racine, chemin), encoding="utf-8").read()
                if "<main" in src or 'name="robots" content="noindex"' in src:
                    continue
                mt = re.search(r"<title>(.*?)</title>", src, re.S)
                tp = _texte(mt.group(1)).split(" | ")[0].strip() if mt else chemin
                for titre, ancre, txt in _sections(src):
                    entrees.append({"p": chemin, "t": tp, "s": titre, "a": ancre, "x": txt})
        mots = [{"m": m[0], "s": (m[2] if lang == "en" else m[1]), "c": m[3]} for m in lexique.MOTS]
        dossier = os.path.join(racine, "assets", "data")
        os.makedirs(dossier, exist_ok=True)
        with open(os.path.join(dossier, f"recherche-{lang}.json"), "w", encoding="utf-8") as fh:
            json.dump({"pages": entrees, "mots": mots}, fh, ensure_ascii=False, separators=(",", ":"))


def sommaire(page_html, en=False, force=False):
    """Barre « Sur cette page » : un lien par titre h2 du contenu, placée sous l'en-tête de page.
    Ajoutée seule aux pages qui ont au moins 4 sections (ou si force=True)."""
    if "pages-ancres" in page_html:
        # barre écrite à la main dans l'en-tête de page : on la sort pour qu'elle reste visible au défilement
        nav = re.search(r'\s*<nav class="pages-ancres"[^>]*>.*?</nav>', page_html, re.S)
        tete = re.search(r'<section class="page-tete">.*?</section>', page_html, re.S)
        if nav and tete and tete.start() < nav.start() < tete.end():
            bloc = nav.group(0).strip()
            sans = page_html[:nav.start()] + page_html[nav.end():]
            tete = re.search(r'<section class="page-tete">.*?</section>', sans, re.S)
            return sans[:tete.end()] + '\n<div class="sommaire-zone"><div class="wrap">' + bloc + "</div></div>" + sans[tete.end():]
        return page_html
    m = re.search(r"<main\b[^>]*>(.*)</main>", page_html, re.S)
    if not m:
        return page_html
    main = m.group(1)
    titres = []
    for t in re.finditer(r'<h2\b([^>]*)>(.*?)</h2>', main, re.S):
        ident = re.search(r'\bid="([^"]+)"', t.group(1))
        texte = _texte(t.group(2))
        if ident and texte and "visually-hidden" not in t.group(1):
            titres.append((ident.group(1), texte))
    if len(titres) < (2 if force else 4):
        return page_html
    etiquette = "On this page" if en else "Sur cette page"
    liens = "".join(f'<a href="#{i}">{html.escape(x if len(x) <= 42 else x[:40].rsplit(" ", 1)[0] + "…")}</a>' for i, x in titres)
    barre = f'<nav class="pages-ancres sommaire-auto" aria-label="{etiquette}"><span class="sommaire-etiquette">{etiquette}</span>{liens}</nav>'
    # après l'en-tête de page s'il y en a un, sinon au début du contenu
    fin_tete = re.search(r'<section class="page-tete">.*?</section>', page_html, re.S)
    if fin_tete:
        pos = fin_tete.end()
        return page_html[:pos] + '\n<div class="sommaire-zone"><div class="wrap">' + barre + "</div></div>" + page_html[pos:]
    pos = page_html.find(">", page_html.find("<main")) + 1
    return page_html[:pos] + '\n<div class="sommaire-zone"><div class="wrap">' + barre + "</div></div>" + page_html[pos:]
