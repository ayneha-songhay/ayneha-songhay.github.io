#!/usr/bin/env python3
# Générateur du site AYNEHA : assemble les pages (_src/pages/*.html) avec l'en-tête et
# le pied de page communs, produit assets/js/ayneha.js, manifest.json et version.txt.
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Utilisation (depuis la racine du dépôt) :  python3 _src/build.py

import datetime
import html
import json
from urllib.parse import quote
import os
import re
import shutil
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
sys.path.insert(0, ICI)
import glyphs as G  # noqa: E402
import applications as APPS  # noqa: E402
import applications_en as APPS_EN  # noqa: E402
import releases as RELEASES  # noqa: E402
import confidentialite as CONF  # noqa: E402
import confidentialite_en as CONF_EN  # noqa: E402
import cartes as CARTES  # noqa: E402
import lexique as LEXIQUE  # noqa: E402
import captures as CAPTURES  # noqa: E402
import livres as LIVRES  # noqa: E402
import reperer as REPERER  # noqa: E402
import ouvertures as OUVERTURES  # noqa: E402
import apercus as APERCUS  # noqa: E402
import recherche as RECHERCHE  # noqa: E402
import publications as PUBLICATIONS  # noqa: E402
import windila as WINDILA  # noqa: E402

SITE_URL = "https://ayneha.org"
CONTACT = "contact@ayneha.org"
# Sur le site, tout contact passe par l'e-mail pro de AYNEHA (décision de Maïgus, 9 nov. 2026).
# L'alias du développeur (ALIAS_DEV) reste seulement dans les dépôts GitHub maigus223 ;
# s'il arrive sur le site avec une copie d'outil (ex. editeur/), il est remplacé à la construction.
CONTACT_DEV = CONTACT
ALIAS_DEV = "gwokmt2q@duck.com"
ANNEE = 2026

NAV = [
    ("index", "index.html", "Accueil"),
    ("alphabet", "alphabet.html", "L'alphabet"),
    ("quiz", "quiz.html", "Quiz"),
    ("applications", "applications.html", "Applications"),
    ("outils", "outils.html", "Outils en ligne"),
    ("education", "education.html", "Enseigner AYNEHA"),
    ("galerie", "galerie.html", "Galerie"),
    ("lexique", "lexique.html", "Lexique"),
    ("ressources", "ressources.html", "Ressources"),
    ("apropos", "apropos.html", "À propos"),
]


NAV_EN = [
    ("index", "index.html", "Home"),
    ("alphabet", "alphabet.html", "The alphabet"),
    ("quiz", "quiz.html", "Quiz"),
    ("applications", "applications.html", "Apps"),
    ("outils", "outils.html", "Online tools"),
    ("education", "education.html", "Teaching AYNEHA"),
    ("galerie", "galerie.html", "Gallery"),
    ("lexique", "lexique.html", "Glossary"),
    ("ressources", "ressources.html", "Resources"),
    ("apropos", "apropos.html", "About"),
]
# Pages traduites en anglais : _src/pages-en/<nom>.html  ->  en/<nom>.html
PAGES_EN = set()


def page_en_existe(nom):
    return nom in PAGES_EN


def bascule_langue(nom, lang):
    """Lien FR | EN de l'en-tête, vers la même page dans l'autre langue."""
    if lang == "fr":
        cible = "en/" + (nom if page_en_existe(nom) else "index.html")
        return f'<div class="langues" role="group" aria-label="Langue / Language"><span aria-current="true">FR</span><a href="{cible}" hreflang="en" lang="en">EN</a></div>'
    return f'<div class="langues" role="group" aria-label="Language / Langue"><a href="../{nom}" hreflang="fr" lang="fr">FR</a><span aria-current="true">EN</span></div>'


# ---------------------------------------------------------------- macros AYNEHA
def ay_span(names, cls="", label=None):
    txt = G.text(names)
    lecture = label if label is not None else G.reading(names)
    c = "ay" + (" " + cls if cls else "")
    if lecture == "":
        return f'<span class="{c}" aria-hidden="true">{txt}</span>'
    return f'<span class="{c}" role="img" aria-label="{html.escape(lecture)}">{txt}</span>'


def placer_compteurs(nom, corps):
    return REPERER.placer(nom, corps, LIVRES.LIVRES, OUVERTURES.OUTILS, OUVERTURES.NOMS)


def macros(src, lang="fr"):
    # {{ay:A Y:m N E H A}}  ou  {{ay:A Y:m N E H A|classe|lecture}}
    def rep(m):
        parts = m.group(1).split("|")
        names = parts[0].strip()
        cls = parts[1].strip() if len(parts) > 1 else ""
        lab = parts[2].strip() if len(parts) > 2 else None
        return ay_span(names, cls, lab)
    src = re.sub(r"\{\{ay:([^}]*)\}\}", rep, src)
    src = re.sub(r"\{\{lecture:([^}]*)\}\}", lambda m: html.escape(G.reading(m.group(1))), src)
    src = ajouter_maj_titres(src, en=(lang == "en"))
    src = src.replace("{{applications}}", rendu_apps_grille())
    src = src.replace("{{apps-accueil}}", rendu_apps_accueil())
    src = src.replace("{{portes}}", rendu_portes(lang == "en"))
    src = src.replace("{{publications}}", PUBLICATIONS.rendu(lang, ANNEE))
    src = src.replace("{{windila-ouest}}", WINDILA.rendu(lang == "en"))
    src = src.replace("{{windila-nombre}}", str(WINDILA.nombre()))
    src = re.sub(r"\{\{windila:([a-z0-9-]+)\}\}", lambda m: f'<a class="lien-windila" href="{WINDILA.lien(m.group(1), lang == "en")}" rel="noopener">windila</a>', src)
    src = src.replace("{{nb-publications}}", str(PUBLICATIONS.nombre(lang)))
    src = src.replace("{{nb-apps}}", str(len(APPS.APPS)))
    src = src.replace("{{nb-outils}}", str(len(OUVERTURES.OUTILS)))
    src = re.sub(r"\{\{apps-nav:([a-z-]+)\}\}", lambda m: apps_nav(m.group(1), lang == "en"), src)
    src = re.sub(r"\{\{version-([a-z]+)\}\}", lambda m: version_outil(m.group(1)), src)
    src = LIVRES.marquer_liens(src)
    src = APERCUS.ajouter(src, lang)
    src = re.sub(r"\{\{compteur-livre:([a-z0-9-]+)\}\}", lambda m: LIVRES.compteur(m.group(1)), src)
    src = re.sub(r"\{\{compteur-outil:([a-z0-9-]+)\}\}", lambda m: OUVERTURES.compteur(m.group(1)), src)
    src = src.replace("{{dico-mots}}", "{:,}".format(len(LEXIQUE.MOTS)).replace(",", "\u202f"))
    src = src.replace("{{dico-themes}}", str(len({m[3] for m in LEXIQUE.MOTS})))
    src = src.replace("{{contact-dev}}", CONTACT_DEV).replace("{{contact}}", CONTACT).replace("{{annee}}", str(ANNEE))
    return src


E = html.escape
SOUS_PAGES = [("installer-apk", "Installer un APK"), ("developpeurs", "Développeurs")]
SOUS_PAGES_EN = {"installer-apk": "Installing an APK", "developpeurs": "Developers"}


def app_en(a):
    """La fiche d'une application avec ses textes anglais (liens inchangés)."""
    b = dict(a)
    t = APPS_EN.TEXTES[a["id"]]
    for k, v in t.items():
        if k != "outil":
            b[k] = v
    if a.get("outil"):
        b["outil"] = (a["outil"][0], t.get("outil", a["outil"][1]))
    return b


def empreinte_img(nom):
    """Empreinte courte du contenu d'une image d'application : quand l'image change,
    son adresse change aussi, et le navigateur ne garde pas l'ancienne en cache."""
    import hashlib
    try:
        with open(os.path.join(RACINE, "assets", "img", "apps", nom), "rb") as fh:
            return hashlib.md5(fh.read()).hexdigest()[:8]
    except OSError:
        return "0"


def logo_app(a, taille=""):
    return f'<img class="app-logo{taille}" src="assets/img/apps/{a["id"]}-logo.png?v={empreinte_img(a["id"] + "-logo.png")}" width="256" height="256" alt="">'


JOURS_MISE_A_JOUR = 14
JOURS_NOUVEAU = 30


def etiquette_nouveau(a, en=False):
    """« Nouveau » pendant 30 jours, sans rien retirer à la main : à partir de "en_ligne" (date
    d'arrivée sur le site) ou, à défaut, de la première release GitHub ("depuis", compteurs.py).
    data-fin : site.js retire l'étiquette ensuite, même si le site n'a pas été reconstruit."""
    d = a.get("en_ligne") or a.get("depuis")
    if not d or a.get("statut"):
        return ""
    try:
        fin = datetime.date.fromisoformat(d) + datetime.timedelta(days=JOURS_NOUVEAU)
    except ValueError:
        return ""
    if datetime.date.today() >= fin:
        return ""
    return f'<span class="etiquette" data-fin="{fin.isoformat()}">{"New" if en else "Nouveau"}</span>'


def etiquette_maj(a, en=False):
    """« Mise à jour X.Y.Z » pendant 14 jours après la publication de la release GitHub.
    data-fin : site.js retire l'étiquette ensuite, même si le site n'a pas été reconstruit."""
    d = a.get("date_maj")
    if not d or etiquette_nouveau(a, en):  # une seule étiquette à la fois
        return ""
    try:
        debut = datetime.date.fromisoformat(d)
    except ValueError:
        return ""
    fin = debut + datetime.timedelta(days=JOURS_MISE_A_JOUR)
    if datetime.date.today() >= fin:
        return ""
    v = E(a.get("version", ""))
    return f'<span class="etiquette etiquette-maj" data-fin="{fin.isoformat()}">{"Update" if en else "Mise à jour"} {v}</span>'


def etiquette(a, en=False):
    return etiquette_statut(a, en) + etiquette_nouveau(a, en) + etiquette_maj(a, en)


def version_carte(a, balise="span"):
    """Numéro de version sur la carte de l'application : toujours visible, avant et après les 14 jours."""
    if not a.get("version") or a.get("statut") == "preparation":
        return ""
    return f'<{balise} class="petit doux version-app">Version {E(a["version"])}</{balise}>'


def ajouter_maj_titres(src, en=False):
    """Pages écrites à la main (liste des applications en anglais, accueil...) : ajoute l'étiquette
    « Mise à jour » après le nom de l'application dans les titres <h3>/<h4>, sans rien écrire à la main."""
    for a in APPS.APPS:
        m = etiquette_nouveau(a, en) + etiquette_maj(a, en)
        if not m:
            continue
        for h in ("h3", "h4"):
            src = re.sub(r'(<%s>\s*<a href="%s\.html">%s</a>)' % (h, re.escape(a["id"]), re.escape(E(a["nom"]))),
                         lambda x: x.group(1) + " " + m, src)
    # Listes écrites à la main (ex. applications en anglais) : numéro de version avant le compteur.
    for a in APPS.APPS:
        v = version_carte(a, "p")
        if v:
            # seulement dans les listes (<li>) : la page de l'application affiche déjà sa version
            src = src.replace(f'<p class="petit doux compteur" data-compteur="{a["id"]}" hidden></p></div></li>',
                              v + f'<p class="petit doux compteur" data-compteur="{a["id"]}" hidden></p></div></li>')
    return src


def etiquette_statut(a, en=False):
    st = a.get("statut")
    if st == "test":
        return f'<span class="etiquette">{"Test version" if en else "Version de test"}</span>'
    if st == "preparation":
        return f'<span class="etiquette etiquette-calme">{"In preparation" if en else "En préparation"}</span>'
    return ""


def apps_nav(courant, en=False):
    liens = []
    for a in APPS.APPS:
        cur = ' aria-current="page"' if a["id"] == courant else ""
        liens.append(f'<a href="{a["id"]}.html"{cur}>{E(a["nom"])}</a>')
    for i, nom in SOUS_PAGES:
        cur = ' aria-current="page"' if i == courant else ""
        liens.append(f'<a href="{i}.html"{cur}>{SOUS_PAGES_EN[i] if en else nom}</a>')
    return f'<nav class="pages-ancres apps-nav" aria-label="{"App pages" if en else "Pages des applications"}">' + "".join(liens) + "</nav>"


def rendu_apps_grille():
    cartes = []
    for a in APPS.APPS:
        cartes.append(f"""<a class="carte-app" href="{a['id']}.html">
  {logo_app(a)}
  <span><strong>{E(a['nom'])}</strong> {etiquette(a)}</span>
  <span class="doux">{E(a['resume'])}</span>
  {version_carte(a)}
  <span class="petit doux compteur" data-compteur="{a['id']}" hidden></span>
</a>""")
    return '<div class="grille-apps">' + "\n".join(cartes) + "</div>"


def rendu_apps_accueil():
    items = []
    for a in APPS.APPS:
        if a["id"] == "ayneha-school":
            continue
        # Accueil (refonte 2026-12) : une tuile par application (logo et nom) ; le résumé reste sur la page Applications.
        nom = E(a["nom"].replace("AYNEHA ", ""))
        items.append(f'<li><a href="{a["id"]}.html" title="{E(a["resume"])}">{logo_app(a, " app-logo-petit")}<span>{nom}</span>{etiquette(a)}</a></li>')
    return '<ul class="tuiles-apps">' + "".join(items) + "</ul>"


def _version_tuple(v):
    try:
        return tuple(int(x) for x in str(v).split("."))
    except ValueError:
        return ()


def appliquer_releases():
    """Applications "source": "release" : il suffit de publier la release GitHub (avec l'APK).
    Version, lien, taille et empreinte viennent de la dernière release, relevée par compteurs.py
    dans assets/data/telechargements.json ("derniere"). Sans ce relevé, "apk" et "version" servent."""
    chemin = os.path.join(RACINE, "assets", "data", "telechargements.json")
    try:
        with open(chemin, encoding="utf-8") as fh:
            tele = json.load(fh).get("applications", {})
    except (OSError, ValueError):
        return
    for a in APPS.APPS:
        if a.get("source") != "release":
            continue
        a["depuis"] = (tele.get(a["id"]) or {}).get("depuis", "")
        d = (tele.get(a["id"]) or {}).get("derniere") or {}
        # Release GitHub plus ancienne que l'APK déposé sur le site : l'APK du site reste utilisé
        if d.get("version") and _version_tuple(d["version"]) < _version_tuple(a.get("version", "")):
            continue
        if d.get("lien") and d.get("version"):
            a["version"] = d["version"]
            a["apk"] = d["lien"]
            a["sha256"] = d.get("sha256", "")
            a["taille"] = d.get("taille") or 0
            # Date de la mise à jour (pas pour la toute première release de l'application)
            depuis = (tele.get(a["id"]) or {}).get("depuis", "")
            if d.get("date") and depuis and d["date"] > depuis:
                a["date_maj"] = d["date"]


def boutons_app(a, en=False):
    out = []
    if a.get("statut") == "preparation":
        return f'<span class="btn" aria-disabled="true">{"Coming soon" if en else "Bientôt disponible"}</span>'
    if a["apk"]:
        taille = ""
        try:
            octets = a.get("taille") or os.path.getsize(os.path.join(RACINE, a["apk"]))
            mo = octets / 1_000_000
            taille = f"{mo:.1f} MB" if en else f"{mo:.1f} Mo".replace(".", ",")
        except OSError:
            pass
        lib = "Download the app" if en else "Télécharger l&#39;application"
        # data-app : site.js remplace le lien par l'APK de la release GitHub de même version
        # (téléchargement compté par GitHub) ; sans cela, le fichier du site reste utilisé.
        out.append(f'<a class="btn" href="{a["apk"]}" data-app="{a["id"]}" data-version="{a.get("version", "")}" download>{lib}{f" ({taille})" if taille else ""}</a>')
        if a.get("version"):
            out.append(f'<p class="petit doux" style="margin:8px 0 0">{"Version" if en else "Version"} {a["version"]} - {"APK file for Android" if en else "fichier APK pour Android"}</p>')
        out.append(f'<p class="petit doux compteur" data-compteur="{a["id"]}" style="margin:4px 0 0" hidden></p>')
    else:
        out.append(f'<span class="btn" aria-disabled="true">{"Download coming soon" if en else "Téléchargement bientôt disponible"}</span>')
    # Palm Store : réglé dans _src/applications.py (PALM_STORE)
    palm = getattr(APPS, "PALM_STORE", {})
    if a["id"] in palm:
        paquet = palm[a["id"]]
        if paquet:
            lib = "Available on Palm Store" if en else "Disponible sur Palm Store"
            out.append(f'<p style="margin:10px 0 0;width:100%"><a class="btn btn-petit" href="https://www.palmplaystore.com/detail/{paquet}?country=ML" target="_blank" rel="noopener">{lib}</a></p>')
        else:
            lib = "Coming soon on Palm Store" if en else "Bientôt sur Palm Store"
            out.append(f'<p style="margin:10px 0 0;width:100%"><span class="btn btn-petit" aria-disabled="true">{lib}</span></p>')
    return "".join(out)


def rendu_captures(app_id, en=False):
    """Section « Captures d'écran » d'une fiche : vignettes, agrandies au toucher (assets/js/captures.js)."""
    liste = CAPTURES.CAPTURES.get(app_id)
    if not liste:
        return ""
    T = (lambda f, e: e) if en else (lambda f, e: f)
    vignettes = "".join(
        f'<figure class="capture"><a href="assets/img/apps/captures/{f}.webp?v={empreinte_img("captures/" + f + ".webp")}" data-capture>'
        f'<img src="assets/img/apps/captures/{f}.webp?v={empreinte_img("captures/" + f + ".webp")}" width="540" height="1180" loading="lazy" alt="{E(le if en else lf)}"></a>'
        f'<figcaption>{E(le if en else lf)}</figcaption></figure>'
        for f, lf, le in liste)
    return f"""
<section class="section-serree captures-section">
  <div class="wrap">
    <h2>{T("Captures d'écran", "Screenshots")}</h2>
    <p class="doux">{T("Touchez une capture pour l'agrandir.", "Tap a screenshot to enlarge it.")}</p>
    <div class="captures">{vignettes}</div>
  </div>
  <div class="capture-vue" id="capture-vue" hidden role="dialog" aria-modal="true" aria-label="{T("Capture d'écran", "Screenshot")}">
    <button type="button" class="capture-fermer" aria-label="{T("Fermer", "Close")}">&#215;</button>
    <button type="button" class="capture-prec" aria-label="{T("Capture précédente", "Previous screenshot")}">&#8249;</button>
    <figure><img alt=""><figcaption></figcaption></figure>
    <button type="button" class="capture-suiv" aria-label="{T("Capture suivante", "Next screenshot")}">&#8250;</button>
  </div>
  <script src="assets/js/captures.js"></script>
</section>"""


def rendu_retours(a, en=False):
    """Partie « Vos retours ont fait changer... » d'une fiche (champ facultatif « retours »)."""
    r = a.get("retours")
    if not r:
        return ""
    debut = "".join(f"<li>{E(t)}</li>" for t in r["debut"])
    lignes = "".join(f"<tr><td>{E(x)}</td><td>{E(y)}</td></tr>" for x, y in r["suite"])
    return f"""<h2 id="retours">{E(r["titre"])}</h2>
      <p>{E(r["intro"])}</p>
      <h3>{E(r["debut_titre"])}</h3>
      <ul>{debut}</ul>
      <h3>{E(r["suite_titre"])}</h3>
      <div class="tableau-defile"><table><thead><tr><th>{E(r["colonnes"][0])}</th><th>{E(r["colonnes"][1])}</th></tr></thead><tbody>{lignes}</tbody></table></div>
      <p style="margin-top:18px">{E(r["appel"])}</p>
      <div class="boutons"><a class="btn btn-petit" href="avis.html?depuis={'en/' if en else ''}{a['id']}.html">{E(r["bouton"])}</a></div>"""


def page_app(a, en=False):
    captures = rendu_captures(a["id"], en)
    if en:
        a = app_en(a)
    T = (lambda f, e: e) if en else (lambda f, e: f)
    intro = "".join(f"<p>{E(t)}</p>" for t in a["intro"])
    points = "".join(f"<li>{E(t)}</li>" for t in a["points"])
    etapes = ""
    if a.get("etapes"):
        etapes = '<h2>' + T("Comment l'utiliser", "How to use it") + '</h2><ol class="regles">' + "".join(f"<li>{E(t)}</li>" for t in a["etapes"]) + "</ol>"
    reserve = f'<p class="reserve">{E(a["reserve"])}</p>' if a.get("reserve") else ""
    reglages = f'<h3>{T("Réglages", "Settings")}</h3><p class="doux">{E(a["reglages"])}</p>' if a.get("reglages") else ""
    code = f'<p><a href="{a["code"]}" rel="noopener">{T("Code source (logiciel libre, GPL v3)", "Source code (free software, GPL v3)")}</a></p>' if a.get("code") else ""
    outil = ""
    if a.get("outil"):
        outil = f'<div class="encadre"><h3>{T("Sans rien installer", "Nothing to install")}</h3><p class="doux">{T("Une version de cet outil fonctionne directement sur le site.", "A version of this tool works right on the website.")}</p><a class="btn btn-ligne btn-petit" href="{a["outil"][0]}">{a["outil"][1]}</a></div>'
    return f"""<section class="app-tete">
  <div class="wrap">
    {apps_nav(a['id'], en)}
    <img class="couverture" src="assets/img/apps/{a['id']}-couverture.jpg?v={empreinte_img(a['id'] + '-couverture.jpg')}" width="1200" height="675" alt="{T('Couverture de l&#39;application', 'Cover of the app')} {E(a['nom'])}">
    <div class="app-identite">
      {logo_app(a, " app-logo-grand")}
      <div>
        <h1>{E(a['nom'])} {etiquette(a, en)}</h1>
        <p class="chapeau">{E(a['resume'])}</p>
        <div class="boutons">{boutons_app(a, en)}</div>
      </div>
    </div>
  </div>
</section>
<section class="section-serree">
  <div class="wrap cote">
    <div class="texte-long">
      {intro}
      {reserve}
      {rendu_retours(a, en)}
      <h2>{T("Ce qu'elle fait", "What it does")}</h2>
      <ul>{points}</ul>
      {etapes}
    </div>
    <aside>
      <div class="encadre">
        <h3>{T("Compatibilité", "Compatibility")}</h3>
        <p class="doux">{E(a['compat'])}</p>
        {reglages}
        <h3>{T("Confidentialité", "Privacy")}</h3>
        <p class="doux">{E(a.get("confidentialite") or (APPS_EN.CONFIDENTIALITE if en else APPS.CONFIDENTIALITE))}</p>
        {code}
        <p class="petit"><a href="confidentialite-{a['id']}.html">{T("Politique de confidentialité complète", "Full privacy policy")}</a></p>
        <p class="petit"><a href="installer-apk.html">{T("Installer un fichier APK", "Installing an APK file")}</a></p>
        <h3>{T("Une question technique ?", "A technical question?")}</h3>
        <p class="doux">{T("Écrivez au développeur :", "Write to the developer:")} <a href="mailto:{CONTACT_DEV}?subject={quote(a['nom'])}">{CONTACT_DEV}</a></p>
      </div>
      {outil}
    </aside>
  </div>
</section>{captures}"""


def page_confidentialite(c, lang="fr"):
    en = lang == "en"
    M = CONF_EN if en else CONF
    est_app = c["type"].startswith("Android") or c["type"].startswith("Application")
    sections = list(c["sections"])
    libre_titre = "Free software" if en else "Logiciel libre"
    if est_app and not any(t == libre_titre for t, _ in sections):
        sections.append(M.libre(c["nom"]))
    corps = "".join(f"<h2>{E(t)}</h2><p>{E(x)}</p>" for t, x in sections)
    adresse = CONTACT_DEV if est_app else CONTACT
    lien = ""
    if est_app:
        lien = f'<a class="btn btn-ligne btn-petit" href="{c["id"]}.html">{"See" if en else "Voir"} {E(c["nom"])}</a>'
    elif c.get("page"):
        lien = f'<a class="btn btn-ligne btn-petit" href="{c["page"]}">{"Open the tool" if en else "Ouvrir l&#39;outil"}</a>'
    if en:
        return f"""<section class="page-tete">
  <div class="wrap">
    <p class="doux" style="margin:0 0 6px"><a href="confidentialite.html">Privacy</a> / {E(c['type'])}</p>
    <h1>Privacy: {E(c['nom'])}</h1>
    <p>{E(c['intro'])}</p>
  </div>
</section>
<section class="section-serree">
  <div class="wrap"><div class="texte-long">
    {corps}
    <h2>Contact</h2>
    <p>For any question about this policy: <a href="mailto:{adresse}">{adresse}</a>. Developed by MAIGUS.</p>
    <p class="doux petit">Last updated: {c.get('maj', M.MAJ)}.</p>
    <div class="boutons">{lien}<a class="btn btn-ligne btn-petit" href="confidentialite.html">All policies</a></div>
  </div></div>
</section>"""
    return f"""<section class="page-tete">
  <div class="wrap">
    <p class="doux" style="margin:0 0 6px"><a href="confidentialite.html">Confidentialité</a> / {E(c['type'])}</p>
    <h1>Confidentialité : {E(c['nom'])}</h1>
    <p>{E(c['intro'])}</p>
  </div>
</section>
<section class="section-serree">
  <div class="wrap"><div class="texte-long">
    {corps}
    <h2>Contact</h2>
    <p>Pour toute question sur cette politique : <a href="mailto:{adresse}">{adresse}</a>. Développé par MAIGUS.</p>
    <p class="doux petit">Dernière mise à jour : {c.get('maj', CONF.MAJ)}.</p>
    <div class="boutons">{lien}<a class="btn btn-ligne btn-petit" href="confidentialite.html">Toutes les politiques</a></div>
  </div></div>
</section>"""


def page_confidentialite_index_en():
    def liste(items):
        return "".join(f'<li><div><h3>{E(c["nom"])}</h3><p>{E(c["type"])}</p></div><a class="btn btn-ligne btn-petit" href="confidentialite-{c["id"]}.html">Read its policy</a></li>' for c in items)
    return f"""<section class="page-tete">
  <div class="wrap">
    <h1>Privacy</h1>
    <p>In short: neither the website nor the AYNEHA apps collect data about you. No account, no tracker, no advertising. Each app and each tool has its own page, with its detailed rules.</p>
  </div>
</section>
<section class="section-serree">
  <div class="wrap duo duo-haut">
    <div>
      <h2>Android apps</h2>
      <ul class="ressources">{liste(CONF_EN.ANDROID)}</ul>
    </div>
    <div>
      <h2>Website and web tools</h2>
      <ul class="ressources">{liste(CONF_EN.WEB)}</ul>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap"><div class="texte-long">
    <p>For any question: <a href="mailto:{CONTACT}">{CONTACT}</a>. The French version of these policies is the reference text.</p>
    <p class="doux petit">Last updated: {CONF_EN.MAJ}.</p>
  </div></div>
</section>"""


def page_confidentialite_index():
    def liste(items):
        return "".join(f'<li><div><h3>{E(c["nom"])}</h3><p>{E(c["type"])}</p></div><a class="btn btn-ligne btn-petit" href="confidentialite-{c["id"]}.html">Lire sa politique</a></li>' for items_ in [items] for c in items_)
    return f"""<section class="page-tete">
  <div class="wrap">
    <h1>Confidentialité</h1>
    <p>En bref : ni le site ni les applications AYNEHA ne collectent de données sur vous. Pas de compte, pas de traceur, pas de publicité. Chaque application et chaque outil a sa propre page, avec ses règles détaillées.</p>
  </div>
</section>
<section class="section-serree">
  <div class="wrap duo duo-haut">
    <div>
      <h2>Applications Android</h2>
      <ul class="ressources">{liste(CONF.ANDROID)}</ul>
    </div>
    <div>
      <h2>Site et outils web</h2>
      <ul class="ressources">{liste(CONF.WEB)}</ul>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap"><div class="texte-long">
    <p>Pour toute question : <a href="mailto:{CONTACT}">{CONTACT}</a>.</p>
    <p class="doux petit">Dernière mise à jour : {CONF.MAJ}.</p>
  </div></div>
</section>"""


# ---------------------------------------------------------------- gabarit
MARQUE = ay_span("A Y:m N E H A", label="AYNEHA")
LOGO = f'<span class="ay logo" aria-hidden="true">{G.text("H")}</span>'


# Menu groupé par besoin (refonte 2026-12) : chaque groupe s'ouvre d'un clic.
# Un élément est (clé, libellé, lien) ou (clé, libellé, [(lien, libellé), ...]).
MENU = [
    ("apprendre", "Apprendre", [("apprendre.html", "Commencer ici"), ("alphabet.html", "L'alphabet"),
                                ("alphabet.html#regles", "Les 22 règles"), ("quiz.html", "Quiz"),
                                ("lexique.html", "Lexique"), ("dico.html", "Dictionnaire"),
                                ("ressources.html#livres", "Livres et affiches")]),
    ("outils", "Outils", [("outils.html", "Tous les outils"), ("convertisseur.html", "Transcripteur latin ⇄ AYNEHA"),
                          ("editeur.html", "Éditeur de texte"), ("clavier.html", "Clavier"),
                          ("calculatrice.html", "Calculatrice"), ("nombres.html", "Convertisseur de nombres"),
                          ("horloge.html", "Horloge et calendrier"), ("carte.html", "Ma carte AYNEHA"),
                          ("galerie.html", "Galerie des cartes")]),
    ("applications", "Applications", "applications.html"),
    ("education", "Enseigner", "education.html"),
    ("recherche", "Chercheurs et presse", [("ecritures-afrique.html", "Les écritures d'Afrique de l'Ouest"),
                                           ("presse.html", "Espace presse et publications"),
                                           ("faq.html", "Questions fréquentes"), ("ressources.html", "Ressources")]),
    ("apropos", "À propos", [("apropos.html", "Le projet et son créateur"), ("apropos.html#soutenir", "Soutenir le projet AYNEHA"),
                             ("avis.html", "Donner mon avis")]),
]
MENU_EN = [
    ("apprendre", "Learn", [("apprendre.html", "Start here"), ("alphabet.html", "The alphabet"),
                            ("alphabet.html#regles", "The 22 rules"), ("quiz.html", "Quiz"),
                            ("lexique.html", "Glossary"), ("dico.html", "Dictionary"),
                            ("ressources.html#livres", "Books and posters")]),
    ("outils", "Tools", [("outils.html", "All tools"), ("convertisseur.html", "Latin ⇄ AYNEHA transcriber"),
                         ("editeur.html", "Text editor"), ("clavier.html", "Keyboard"),
                         ("calculatrice.html", "Calculator"), ("nombres.html", "Number converter"),
                         ("horloge.html", "Clock and calendar"), ("carte.html", "My AYNEHA card"),
                         ("galerie.html", "Card gallery")]),
    ("applications", "Apps", "applications.html"),
    ("education", "Teach", "education.html"),
    ("recherche", "Research & press", [("ecritures-afrique.html", "West African scripts"),
                                       ("presse.html", "Press kit and publications"),
                                       ("faq.html", "FAQ"), ("ressources.html", "Resources")]),
    ("apropos", "About", [("apropos.html", "The project and its creator"), ("apropos.html#soutenir", "Support the AYNEHA Project"),
                          ("avis.html", "Give my feedback")]),
]
# Clé « nav: » des pages -> groupe du menu à souligner.
MENU_GROUPE = {"alphabet": "apprendre", "quiz": "apprendre", "lexique": "apprendre", "ressources": "apprendre",
               "galerie": "outils", "outils": "outils", "applications": "applications", "education": "education",
               "apropos": "apropos", "recherche": "recherche"}
# Pages rangées dans « Chercheurs et presse » même si leur clé nav dit autre chose.
MENU_PAGE_GROUPE = {"ecritures-afrique.html": "recherche", "presse.html": "recherche", "faq.html": "recherche"}


# Les quatre portes de l'accueil (refonte 2026-12) : un chemin court pour chaque public.
ICONES = {
    "apprendre": '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    "enseigner": '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 20l3-4M17 20l-3-4M7 8h7M7 11h4"/>',
    "recherche": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M8 10.5h5M10.5 8v5"/>',
    "outils": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
}
PORTES = [
    ("apprendre", "J'apprends", "Lire et écrire AYNEHA, pas à pas.",
     [("apprendre.html", "Commencer ici"), ("alphabet.html", "L'alphabet"), ("quiz.html", "Quiz"), ("ayneha-school.html", "AYNEHA School")]),
    ("enseigner", "J'enseigne", "Classe, association, alphabétisation.",
     [("education.html", "Espace éducation"), ("ressources.html#livres", "Livres et affiches"), ("alphabet.html#regles", "Les 22 règles")]),
    ("recherche", "Je fais de la recherche", "Linguistes, étudiants, journalistes.",
     [("ecritures-afrique.html", "Écritures d'Afrique de l'Ouest"), ("presse.html", "Publications et presse"), ("faq.html", "Questions fréquentes")]),
    ("outils", "Je veux les outils", "Écrire, transcrire, compter, tout de suite.",
     [("convertisseur.html", "Transcripteur"), ("clavier.html", "Clavier"), ("editeur.html", "Éditeur de texte"), ("dico.html", "Dictionnaire")]),
]
PORTES_EN = [
    ("apprendre", "I'm learning", "Read and write AYNEHA, step by step.",
     [("apprendre.html", "Start here"), ("alphabet.html", "The alphabet"), ("quiz.html", "Quiz"), ("ayneha-school.html", "AYNEHA School")]),
    ("enseigner", "I teach", "Classes, associations, literacy.",
     [("education.html", "Teaching space"), ("ressources.html#livres", "Books and posters"), ("alphabet.html#regles", "The 22 rules")]),
    ("recherche", "I do research", "Linguists, students, journalists.",
     [("ecritures-afrique.html", "West African scripts"), ("presse.html", "Publications and press"), ("faq.html", "FAQ")]),
    ("outils", "I want the tools", "Write, transcribe, count, right now.",
     [("convertisseur.html", "Transcriber"), ("clavier.html", "Keyboard"), ("editeur.html", "Text editor"), ("dico.html", "Dictionary")]),
]


def rendu_du_jour(en=False):
    """Lettre et mot du jour : remplis par site.js à partir de assets/data/du-jour.json."""
    t = ("Letter of the day", "Word of the day", "See its card", "In the glossary") if en else \
        ("La lettre du jour", "Le mot du jour", "Voir sa fiche", "Dans le lexique")
    return f"""<div class="du-jour" hidden>
      <a class="jour-carte" data-jour-lettre href="alphabet.html"><span class="jour-titre">{t[0]}</span><span class="ay jour-glyphe"></span><span class="jour-info"><strong></strong><small></small></span><span class="jour-lien">{t[2]} →</span></a>
      <a class="jour-carte" data-jour-mot href="lexique.html"><span class="jour-titre">{t[1]}</span><span class="ay jour-glyphe"></span><span class="jour-info"><strong></strong><small></small></span><span class="jour-lien">{t[3]} →</span></a>
    </div>"""


def carte_installer(en=False):
    """Carte « Installer AYNEHA » : cachée par défaut, montrée par site.js quand l'appareil le permet."""
    if en:
        return """<div class="installer" hidden><div><strong>Install AYNEHA on your device</strong><p>The whole site as an app, with its own icon, that also works offline.</p>
      <p class="installer-ios" hidden>On iPhone: tap the Share button, then “Add to Home Screen”.</p></div>
      <div class="boutons"><button type="button" class="btn btn-petit" data-installer hidden>Install</button><button type="button" class="btn btn-ligne btn-petit" data-tout-enregistrer hidden>Save the whole site for offline use</button></div></div>"""
    return """<div class="installer" hidden><div><strong>Installez AYNEHA sur votre appareil</strong><p>Tout le site comme une application, avec son icône, qui marche aussi sans connexion.</p>
      <p class="installer-ios" hidden>Sur iPhone : touchez le bouton Partager, puis « Sur l'écran d'accueil ».</p></div>
      <div class="boutons"><button type="button" class="btn btn-petit" data-installer hidden>Installer</button><button type="button" class="btn btn-ligne btn-petit" data-tout-enregistrer hidden>Tout enregistrer pour l'utiliser sans connexion</button></div></div>"""


def rendu_portes(en=False):
    cartes = []
    for cle, titre, sous, liens in (PORTES_EN if en else PORTES):
        lis = "".join(f'<li><a href="{h}">{l}</a></li>' for h, l in liens)
        cartes.append(f'''<div class="porte porte-{cle}"><a class="porte-tete" href="{liens[0][0]}"><svg viewBox="0 0 24 24" aria-hidden="true">{ICONES[cle]}</svg><span><strong>{titre}</strong><small>{sous}</small></span></a><ul>{lis}</ul></div>''')
    titre = "Where do you want to start?" if en else "Par où voulez-vous commencer ?"
    reprendre = "Pick up where you left off:" if en else "Reprendre où vous en étiez :"
    return f'''<section class="portes-zone" aria-labelledby="portes-titre">
  <div class="wrap">
    <h2 id="portes-titre" class="portes-titre">{titre}</h2>
    <p class="reprendre" hidden><span>{reprendre}</span> <a href="#"></a></p>
    <div class="nouveautes" hidden><strong>{"New since your last visit" if en else "Nouveau depuis votre dernière visite"}</strong><ul></ul></div>
    <div class="portes">{"".join(cartes)}</div>
    {carte_installer(en)}
    {rendu_du_jour(en)}
  </div>
</section>'''


def entete(actif, nom="index.html", lang="fr"):
    en = lang == "en"
    groupe_actif = MENU_PAGE_GROUPE.get(nom) or MENU_GROUPE.get(actif, "")
    items = []
    for key, label, cible in (MENU_EN if en else MENU):
        cur = ' class="actif"' if key == groupe_actif else ""
        if isinstance(cible, str):
            ac = ' aria-current="page"' if cible == nom else ""
            items.append(f'<li{cur}><a href="{cible}"{ac}>{label}</a></li>')
            continue
        liens = "".join(
            f'<li><a href="{h}"{" aria-current=\"page\"" if h == nom else ""}>{l}</a></li>' for h, l in cible)
        items.append(f'<li{cur}><details class="nav-groupe"><summary>{label}</summary><ul>{liens}</ul></details></li>')
    return f"""<a class="skip" href="#contenu">{"Skip to content" if en else "Aller au contenu"}</a>
<header class="entete">
  <div class="wrap">
    <a class="marque" href="index.html" aria-label="{"AYNEHA, home" if en else "AYNEHA, accueil"}">{LOGO}<span class="marque-texte">AYNEHA</span></a>
    <nav class="nav" id="nav" aria-label="{"Main navigation" if en else "Navigation principale"}">
      <ul class="nav-racine">
        {chr(10).join('        ' + x for x in items).strip()}
      </ul>
    </nav>
    <div class="entete-droite">
    <button class="rech-bouton" type="button" data-rechercher aria-label="{"Search the site" if en else "Rechercher dans le site"}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><span>{"Search" if en else "Rechercher"}</span></button>
    {bascule_langue(nom, lang)}
    <button class="menu-bouton" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    </div>
  </div>
</header>"""


PIED_EN = """<footer class="pied">
  <div class="frise" aria-hidden="true"></div>
  <div class="wrap">
    <div class="pied-grille">
      <div class="pied-marque">
        {MARQUE}
        <p>AYNEHA, the writing system of the Songhay language. Designed and created by Mahamadou Issiaka MAIGA (MAIGUS).</p>
      </div>
      <div>
        <h2>Discover</h2>
        <ul>
          <li><a href="apprendre.html">Start here</a></li>
          <li><a href="alphabet.html">The alphabet</a></li>
          <li><a href="alphabet.html#regles">The 22 rules</a></li>
          <li><a href="quiz.html">Quiz</a></li>
          <li><a href="galerie.html">Card gallery</a></li>
          <li><a href="applications.html">Apps</a></li>
          <li><a href="lexique.html">Glossary</a></li>
          <li><a href="ressources.html">Resources</a></li>
          <li><a href="ecritures-afrique.html">West African scripts</a></li>
          <li><a href="education.html">Teaching AYNEHA</a></li>
        </ul>
      </div>
      <div>
        <h2>Online tools</h2>
        <ul>
          <li><a href="convertisseur.html">Latin ⇄ AYNEHA transcriber</a></li>
          <li><a href="editeur.html">Text editor</a></li>
          <li><a href="dico.html">Dictionary</a></li>
          <li><a href="clavier.html">Keyboard</a></li>
          <li><a href="calculatrice.html">Calculator</a></li>
          <li><a href="nombres.html">Number converter</a></li>
          <li><a href="horloge.html">Clock</a></li>
          <li><a href="carte.html">My AYNEHA card</a></li>
        </ul>
      </div>
      <div>
        <h2>The project</h2>
        <ul>
          <li><a href="apropos.html">About</a></li>
          <li><a href="faq.html">FAQ</a></li>
          <li><a href="presse.html">Press kit</a></li>
          <li><a href="apropos.html#soutenir">Support the AYNEHA Project</a></li>
          <li><a href="avis.html?depuis={DEPUIS}">Give my feedback</a></li>
          <li><a href="confidentialite.html">Privacy</a></li>
          <li><a href="mentions-legales.html">Legal notice</a></li>
          <li><a href="petition.html">Petition</a></li>
        </ul>
      </div>
      <div>
        <h2>Follow AYNEHA</h2>
        <ul>
          <li><a href="https://aynehasonghay.blogspot.com" rel="noopener">Blog</a></li>
          <li><a href="https://www.tiktok.com/@ayneha.songhay" rel="noopener">TikTok</a></li>
          <li><a href="https://www.facebook.com/ayneha.songhay/" rel="noopener">Facebook</a></li>
          <li><a href="https://x.com/ayneha_songhay" rel="noopener">X</a></li>
          <li><a href="https://whatsapp.com/channel/0029Vb8zu22HgZWfGLpgAA2U" rel="noopener">WhatsApp channel</a></li>
          <li><a href="https://www.reddit.com/r/AYNEHA/" rel="noopener">Reddit</a></li>
        </ul>
      </div>
    </div>
    <div class="pied-bas">
      <span>© {ANNEE}<span data-annee-fin></span> AYNEHA. Designer and creator: Mahamadou Issiaka MAIGA (MAIGUS).</span>
      <span>Contact: <a href="mailto:{CONTACT}">{CONTACT}</a></span>
    </div>
  </div>
</footer>
<button class="haut-page" type="button" aria-label="Back to top">&#8593;</button>"""


def pied(lang="fr", nom="index.html"):
    if lang == "en":
        return PIED_EN.format(MARQUE=MARQUE, ANNEE=ANNEE, CONTACT=CONTACT, DEPUIS="en/" + nom)
    return f"""<footer class="pied">
  <div class="frise" aria-hidden="true"></div>
  <div class="wrap">
    <div class="pied-grille">
      <div class="pied-marque">
        {MARQUE}
        <p>AYNEHA, l'écriture de la langue songhay. Conçue et créée par Mahamadou Issiaka MAIGA (MAIGUS).</p>
      </div>
      <div>
        <h2>Découvrir</h2>
        <ul>
          <li><a href="apprendre.html">Commencer ici</a></li>
          <li><a href="alphabet.html">L'alphabet</a></li>
          <li><a href="alphabet.html#regles">Les 22 règles</a></li>
          <li><a href="quiz.html">Quiz</a></li>
          <li><a href="galerie.html">Galerie des cartes</a></li>
          <li><a href="applications.html">Applications</a></li>
          <li><a href="lexique.html">Lexique</a></li>
          <li><a href="ressources.html">Ressources</a></li>
          <li><a href="ecritures-afrique.html">Les écritures d'Afrique de l'Ouest</a></li>
          <li><a href="education.html">Enseigner AYNEHA</a></li>
        </ul>
      </div>
      <div>
        <h2>Outils en ligne</h2>
        <ul>
          <li><a href="convertisseur.html">Transcripteur latin ⇄ AYNEHA</a></li>
          <li><a href="editeur.html">Éditeur de texte</a></li>
          <li><a href="dico.html">Dictionnaire</a></li>
          <li><a href="clavier.html">Clavier</a></li>
          <li><a href="calculatrice.html">Calculatrice</a></li>
          <li><a href="nombres.html">Convertisseur de nombres</a></li>
          <li><a href="horloge.html">Horloge</a></li>
          <li><a href="carte.html">Ma carte AYNEHA</a></li>
        </ul>
      </div>
      <div>
        <h2>Le projet</h2>
        <ul>
          <li><a href="apropos.html">À propos</a></li>
          <li><a href="faq.html">Questions fréquentes</a></li>
          <li><a href="presse.html">Espace presse</a></li>
          <li><a href="apropos.html#soutenir">Soutenir le projet</a></li>
          <li><a href="avis.html?depuis={nom}">Donner mon avis</a></li>
          <li><a href="confidentialite.html">Confidentialité</a></li>
          <li><a href="mentions-legales.html">Mentions légales</a></li>
          <li><a href="petition.html">Pétition</a></li>
        </ul>
      </div>
      <div>
        <h2>Suivre AYNEHA</h2>
        <ul>
          <li><a href="https://aynehasonghay.blogspot.com" rel="noopener">Blog</a></li>
          <li><a href="https://www.tiktok.com/@ayneha.songhay" rel="noopener">TikTok</a></li>
          <li><a href="https://www.facebook.com/ayneha.songhay/" rel="noopener">Facebook</a></li>
          <li><a href="https://x.com/ayneha_songhay" rel="noopener">X</a></li>
          <li><a href="https://whatsapp.com/channel/0029Vb8zu22HgZWfGLpgAA2U" rel="noopener">Chaîne WhatsApp</a></li>
          <li><a href="https://www.reddit.com/r/AYNEHA/" rel="noopener">Reddit</a></li>
        </ul>
      </div>
    </div>
    <div class="pied-bas">
      <span>© {ANNEE}<span data-annee-fin></span> AYNEHA. Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS).</span>
      <span>Contact : <a href="mailto:{CONTACT}">{CONTACT}</a></span>
    </div>
  </div>
</footer>
<button class="haut-page" type="button" aria-label="Revenir en haut de la page">&#8593;</button>"""


def lien_conf(nom, lang="fr"):
    for c in CONF.WEB:
        if c.get("page") == nom:
            if lang == "en":
                return f'\n<div class="wrap petit doux" style="padding-bottom:20px"><a href="confidentialite-{c["id"]}.html">Privacy of this tool</a>: nothing you type leaves your device.</div>'
            return f'\n<div class="wrap petit doux" style="padding-bottom:20px"><a href="confidentialite-{c["id"]}.html">Confidentialité de cet outil</a> : rien de ce que vous saisissez ne quitte votre appareil.</div>'
    return ""


def _page_brut(meta, corps, lang="fr"):
    titre = meta["title"]
    desc = meta["description"]
    nom = meta["_file"]
    en = lang == "en"
    url_fr = f"{SITE_URL}/" + ("" if nom == "index.html" else nom)
    url_en = f"{SITE_URL}/en/" + ("" if nom == "index.html" else nom)
    url = url_en if en else url_fr
    alternates = ""
    if page_en_existe(nom):
        alternates = (f'\n<link rel="alternate" hreflang="fr" href="{url_fr}">'
                      f'\n<link rel="alternate" hreflang="en" href="{url_en}">'
                      f'\n<link rel="alternate" hreflang="x-default" href="{url_fr}">')
    scripts = "".join(f'\n<script src="{s}?v={VERSION}"></script>' for s in meta.get("scripts", "").split() if s)
    extra_head = meta.get("head", "")
    robots = '\n<meta name="robots" content="noindex">' if meta.get("noindex") else ""
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(titre)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="author" content="Mahamadou Issiaka MAIGA (MAIGUS)">
<meta name="theme-color" content="#0E1A30">{robots}
<link rel="canonical" href="{url}">{alternates}
<meta property="og:type" content="website">
<meta property="og:site_name" content="AYNEHA">
<meta property="og:title" content="{html.escape(titre)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE_URL}/{meta.get("image", "assets/img/apercu.png")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{"en_GB" if en else "fr_FR"}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="AYNEHA">
<link rel="preload" href="assets/fonts/ayneha-pro.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/jost-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css?v={VERSION}">
{extra_head}
</head>
<body>
{entete(meta.get("nav", ""), nom, lang)}
<main id="contenu">
{corps.strip()}{lien_conf(nom, lang)}
</main>
{pied(lang, nom)}
<script src="assets/js/site.js?v={VERSION}"></script>
<script src="assets/js/recherche.js?v={VERSION}"></script>
<script src="assets/js/tata.js?v={VERSION}"></script>{scripts}{OUVERTURES.script_page(nom)}
</body>
</html>
"""


def lire_page(chemin):
    src = open(chemin, encoding="utf-8").read()
    tete, _, corps = src.partition("\n---\n")
    meta = {}
    for ligne in tete.splitlines():
        if ":" in ligne:
            k, _, v = ligne.partition(":")
            meta[k.strip()] = v.strip()
    return meta, corps


# ---------------------------------------------------------------- données JS
def js_data():
    cp = {k: v for k, v in G.CP.items()}
    lat = {k: {"label": v[0], "son": v[1], "epel": v[2], "lat": v[3]} for k, v in G.INFO.items()}
    src = open(os.path.join(ICI, "ayneha.src.js"), encoding="utf-8").read()
    src = src.replace("/*@@CP@@*/{}", json.dumps(cp, ensure_ascii=False))
    src = src.replace("/*@@LATIN@@*/{}", json.dumps(lat, ensure_ascii=False))
    return src


SON_EN = {
    "A": "a as in “father”", "E": "e as in “they” (French é)", "I": "i as in “machine”", "O": "o as in “go”", "U": "u as in “food”",
    "B": "b as in “bed”", "P": "p as in “pen”", "M": "m as in “man”", "F": "f as in “fan”", "W": "w as in “we”", "D": "d as in “day”",
    "T": "t as in “top”", "N": "n as in “no”", "L": "l as in “leg”", "R": "rolled r", "S": "s always voiceless, as in “sun”",
    "Z": "z as in “zoo”", "SH": "sh as in “ship”", "TS": "ch as in “church”", "J": "j as in French “jour”", "DJ": "j as in “jam”",
    "GN": "ny as in “canyon”", "Y": "y as in “yes”", "G": "g always hard, as in “go”", "K": "k as in “kite”",
    "H": "h always pronounced, as in “hat”", "NG": "ng as in “sing”",
}


def alphabet_data():
    """Données de la page Alphabet : lettres, variantes, points de code."""
    out = []
    for L in G.LETTERS:
        label, son, epel, lat = G.INFO[L]
        out.append({
            "id": L, "nom": label, "son": son, "son_en": SON_EN.get(L, son), "epel": epel,
            "type": "voyelle" if L in G.VOWELS else "consonne",
            "glyphe": chr(G.CP[L]), "cp": G.cp_hex(L),
            "variantes": [{"g": chr(G.CP[n]), "nom": lab, "lat": G.latin(n), "cp": G.cp_hex(n)} for n, lab in G.variants(L)],
        })
    return ("window.AYNEHA_LETTRES = " + json.dumps(out, ensure_ascii=False) + ";\n"
            + "window.AYNEHA_SONS = " + json.dumps(sons_alphabet(), ensure_ascii=False) + ";\n")


def adresse_son(nom):
    """Adresse d'un son, ou None s'il n'existe pas. L'empreinte évite de garder l'ancien en mémoire."""
    import hashlib
    chemin = os.path.join(RACINE, "assets", "sons", nom)
    if not os.path.isfile(chemin):
        return None
    with open(chemin, "rb") as fh:
        return f"assets/sons/{nom}?v={hashlib.md5(fh.read()).hexdigest()[:8]}"


def sons_alphabet():
    """Voix de Maïgus : lettre-a.mp3, forme-a-n.mp3 (nasalisée), chiffre-0.mp3... Un son ajouté ou
    remplacé dans assets/sons/ est repris tout seul."""
    noms = [(L, f"lettre-{L.lower()}.mp3") for L in G.LETTERS] + [(str(n), f"chiffre-{n}.mp3") for n in range(10)]
    noms += [(G.latin(n), f"forme-{n.lower().replace(':', '-')}.mp3") for v in G.VOWELS for n, _ in G.variants(v) if ":" in n]
    return {cle: adresse_son(nom) for cle, nom in noms if adresse_son(nom)}


def sons_mots(LEXIQUE):
    """Sons du lexique et de l'horloge (jours, mois), rangés par _src/importer_sons.py."""
    import importer_sons as IS
    with open(IS.INDEX, encoding="utf-8") as fh:
        adresses = {k: adresse_son(v) for k, v in json.load(fh).items()}
    lex = {}
    for m in LEXIQUE.MOTS:
        formes = [IS.cle(m[0])] if adresses.get(IS.cle(m[0])) else IS.formes(m[0])
        if all(adresses.get(f) for f in formes):      # toutes les formes du mot, ou rien
            lex[m[0]] = [adresses[f] for f in formes]
    horloge = {"jours": [[j, adresses.get(j)] for j in IS.JOURS], "mois": [[m, adresses.get(m)] for m in IS.MOIS]}
    for nom, var, data in (("sons-lexique-data", "AYNEHA_SONS_LEXIQUE", lex), ("sons-horloge-data", "AYNEHA_SONS_HORLOGE", horloge)):
        with open(os.path.join(RACINE, "assets", "js", nom + ".js"), "w", encoding="utf-8") as fh:
            fh.write("/* Généré par _src/build.py - ne pas modifier à la main. */\n"
                     f"window.{var} = " + json.dumps(data, ensure_ascii=False) + ";\n")


# ---------------------------------------------------------------- construction
VERSION = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d%H%M%S")


_LIEN_A = re.compile(r'<a\b[^>]*>', re.I)


def liens_externes(html):
    """Les liens vers un autre site s'ouvrent dans un nouvel onglet : la page AYNEHA reste ouverte."""
    def fix(m):
        tag = m.group(0)
        h = re.search(r'href="(https?://[^"]+)"', tag)
        if not h or re.match(r'https?://(www\.)?ayneha\.org(/|$)', h.group(1)):
            return tag
        if 'target=' not in tag:
            tag = tag[:-1] + ' target="_blank">'
        r = re.search(r'rel="([^"]*)"', tag)
        if r is None:
            tag = tag[:-1] + ' rel="noopener">'
        elif 'noopener' not in r.group(1).split():
            tag = tag.replace(r.group(0), f'rel="{(r.group(1) + " noopener").strip()}"')
        return tag
    return _LIEN_A.sub(fix, html)


def page(meta, corps, lang="fr"):
    sortie = RECHERCHE.ancrer(liens_externes(_page_brut(meta, corps, lang)))
    # Barre « Sur cette page » : pages de contenu longues (pas l'accueil ni les outils en ligne).
    choix = meta.get("sommaire", "")
    if choix != "non" and (choix == "oui" or (meta.get("_file") != "index.html" and meta.get("nav") != "outils")):
        sortie = RECHERCHE.sommaire(sortie, lang == "en", force=(choix == "oui"))
    return sortie



def relier_en(src):
    """Une page anglaise vit dans en/ : les fichiers du site (assets) sont un niveau plus haut,
    et les liens vers des pages pas encore traduites mènent à la version française."""
    def lien(m):
        attr, cible = m.group(1), m.group(2)
        if re.match(r"^(https?:|mailto:|tel:|#|\.\./|data:|/)", cible):
            return m.group(0)
        if cible.startswith("assets/"):
            return f'{attr}="../{cible}"'
        nom = re.split(r"[#?]", cible)[0]
        if nom.endswith(".html") and nom not in PAGES_EN:
            return f'{attr}="../{cible}"'
        return m.group(0)
    return re.sub(r'(href|src)="([^"]*)"', lien, src)


# Numéros de version des outils web du site, affichés sous le titre de leur page.
# Quand un outil change, on change son numéro ici (décision de Maïgus, 3 déc. 2026).
# L'éditeur n'est pas dans cette liste : son numéro est lu dans editeur/version.txt.
VERSIONS_OUTILS = {
    "transcripteur": "4.0.1",
    "clavier": "1.2.2",
    "calculatrice": "2.0.1",
    "nombres": "1.0.1",
    "horloge": "2.2.3",
    "carte": "1.1.0",
}


def version_outil(dossier):
    """Numéro de version d'un outil copié sur le site (lu dans <dossier>/version.txt)."""
    if dossier in VERSIONS_OUTILS:
        return VERSIONS_OUTILS[dossier]
    try:
        with open(os.path.join(RACINE, dossier, "version.txt"), encoding="utf-8") as fh:
            return fh.read().strip()
    except OSError:
        return ""


def ecrire_dico(lexique):
    """AYNEHA Dico (dossier dico/) : mots et thèmes pris dans _src/lexique.py, et copie du transcripteur,
    du clavier AYNEHA et de la police du site. Tout nouveau mot du lexique arrive ainsi seul dans le Dico."""
    dossier = os.path.join(RACINE, "dico")
    if not os.path.isdir(dossier):
        return
    mots = [{"l": m[0], "fr": m[1], "en": m[2], "cat": m[3]} for m in lexique.MOTS]
    themes = [{"id": c[0], "fr": c[1], "en": c[2]} for c in lexique.CATEGORIES]
    with open(os.path.join(dossier, "donnees.js"), "w", encoding="utf-8") as fh:
        fh.write("/* AYNEHA Dico - généré par _src/build.py depuis _src/lexique.py - ne pas modifier à la main.\n"
                 "   Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS) - SPDX-License-Identifier: GPL-3.0-or-later */\n"
                 "window.AYNEHA_DICO = " + json.dumps({"mots": mots, "themes": themes}, ensure_ascii=False) + ";\n")
    for source, cible in (("assets/js/ayneha.js", "ayneha.js"), ("assets/js/clavier.js", "clavier.js"),
                          ("assets/fonts/ayneha-pro.woff2", "ayneha-pro.woff2")):
        shutil.copyfile(os.path.join(RACINE, source), os.path.join(dossier, cible))


def alias_hors_du_site():
    """Remplace l'alias du développeur par l'e-mail pro dans les outils copiés sur le site."""
    for dossier in ("editeur",):
        base = os.path.join(RACINE, dossier)
        for racine, _, fichiers in os.walk(base):
            for f in fichiers:
                if not f.endswith((".html", ".js", ".json", ".txt")):
                    continue
                chemin = os.path.join(racine, f)
                with open(chemin, encoding="utf-8") as fh:
                    txt = fh.read()
                if ALIAS_DEV in txt:
                    with open(chemin, "w", encoding="utf-8") as fh:
                        fh.write(txt.replace(ALIAS_DEV, CONTACT))
                    print("alias remplacé :", os.path.relpath(chemin, RACINE))


# ---------------------------------------------------------------- lettre et mot du jour (accueil)
def ecrire_mots_fr_en():
    """assets/data/mots-fr-en.json : les mots français et anglais de TATA (voir _src/donnees/LISEZMOI-mots.md)."""
    sortie = {"_sources": "most-common-words-by-language (MIT, (c) Zeke Sikelianos), subtlex-word-frequencies (ISC), "
                          "an-array-of-french-words / an-array-of-english-words (MIT, (c) Titus Wormer) - voir _src/donnees/LISEZMOI-mots.md"}
    for lang in ("fr", "en"):
        chemin = os.path.join(RACINE, "_src", "donnees", f"mots-{lang}.txt")
        if os.path.isfile(chemin):
            mots = sorted({l.strip().lower() for l in open(chemin, encoding="utf-8") if l.strip()})
            sortie[lang] = " ".join(mots)
    with open(os.path.join(RACINE, "assets", "data", "mots-fr-en.json"), "w", encoding="utf-8") as fh:
        json.dump(sortie, fh, ensure_ascii=False, separators=(",", ":"))


def ecrire_tata():
    """assets/data/tata.json : les noms des documents et des outils dont le site compte les
    téléchargements et les ouvertures, pour que Tata réponde aux questions sur les chiffres."""
    donnees = {
        "livres": [{"id": l["id"], "fr": l["titre"], "en": l["titre_en"]} for l in LIVRES.LIVRES],
        "outils": [{"id": o, "page": page.replace("/index.html", ".html")} for o, (_, page) in OUVERTURES.OUTILS.items()],
    }
    # Lettres difficiles à taper : les mêmes que les touches rapides du transcripteur (rien à recopier)
    conv = os.path.join(RACINE, "_src", "pages", "convertisseur.html")
    if os.path.isfile(conv):
        donnees["touches"] = re.findall(r'data-c="([^"]+)"', re.search(r'id="tr-touches".*?</div>', open(conv, encoding="utf-8").read(), re.S).group(0))
    # Pétition : adresse du compteur de signatures et objectif, lus dans petition.html (rien à tenir à la main)
    chemin = os.path.join(RACINE, "petition.html")
    if os.path.isfile(chemin):
        src = open(chemin, encoding="utf-8").read()
        url = re.search(r"SIGNER_URL\s*=\s*['\"]([^'\"]+)['\"]", src)
        obj = re.search(r"OBJECTIF\s*=\s*(\d+)", src)
        if url:
            donnees["petition"] = {"url": url.group(1), "objectif": int(obj.group(1)) if obj else 0}
    with open(os.path.join(RACINE, "assets", "data", "tata.json"), "w", encoding="utf-8") as fh:
        json.dump(donnees, fh, ensure_ascii=False, separators=(",", ":"))


def ecrire_du_jour():
    """assets/data/du-jour.json : les 27 lettres et 366 mots du lexique (un par jour de l'année),
    choisis une fois pour toutes dans l'ordre d'une empreinte : la page n'a pas à charger tout le lexique.
    Les mots viennent tous de _src/lexique.py (rien n'est inventé)."""
    import hashlib
    mots = [m for m in LEXIQUE.MOTS if " " not in m[0].strip() and 2 < len(m[0]) <= 10]
    mots.sort(key=lambda m: hashlib.sha1(m[0].encode("utf-8")).hexdigest())
    choix = [{"l": m[0], "fr": m[1], "en": m[2]} for m in mots[:366]]
    lettres = []
    for L in G.LETTERS:
        label, son, epel, lat = G.INFO[L]
        lettres.append({"id": L, "nom": label, "g": chr(G.CP[L]), "son": son, "son_en": SON_EN.get(L, son)})
    # Nouveautés des applications (arrivée sur le site, nouvelle version), pour « Nouveau depuis votre dernière visite »
    nouveautes = []
    for a in APPS.APPS:
        nom = a["nom"]
        d = a.get("en_ligne") or a.get("depuis")
        if d:
            nouveautes.append({"d": d, "u": a["id"] + ".html", "fr": f"{nom} arrive sur le site", "en": f"{nom} arrives on the website"})
        if a.get("date_maj") and a.get("date_maj") != d and a.get("version"):
            v = a["version"]
            nouveautes.append({"d": a["date_maj"], "u": a["id"] + ".html", "fr": f"{nom} passe en version {v}", "en": f"{nom} is now version {v}"})
    nouveautes.sort(key=lambda x: x["d"], reverse=True)
    with open(os.path.join(RACINE, "assets", "data", "du-jour.json"), "w", encoding="utf-8") as fh:
        json.dump({"lettres": lettres, "mots": choix, "nouveautes": nouveautes[:30]}, fh, ensure_ascii=False, separators=(",", ":"))


# ---------------------------------------------------------------- PWA (refonte 2026-12)
# Le site entier s'installe comme une application (Android, iPhone, ordinateur) et reste lisible sans
# connexion. site.webmanifest et sw.js ne sont pas dans manifest.json (celui de AYNEHA Home).
ESSENTIEL = ["index.html", "en/index.html", "hors-ligne.html", "alphabet.html", "apprendre.html", "quiz.html",
             "lexique.html", "en/alphabet.html", "site.webmanifest",
             "assets/fonts/ayneha-pro.woff2", "assets/fonts/ayneha-pro-bold.woff2", "assets/fonts/jost-latin.woff2",
             "assets/fonts/jost-latin-ext.woff2", "assets/img/favicon.svg", "assets/img/icone-192.png",
             "assets/data/recherche-fr.json"]


def ecrire_pwa(version):
    man = {
        "name": "AYNEHA - l'écriture de la langue songhay",
        "short_name": "AYNEHA",
        "description": "L'alphabet AYNEHA, ses outils et ses ressources, même sans connexion.",
        "lang": "fr", "dir": "ltr",
        "start_url": "./index.html?source=pwa", "scope": "./", "id": "./",
        "display": "standalone", "background_color": "#0E1A30", "theme_color": "#0E1A30",
        "icons": [{"src": "assets/img/icone-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
                  {"src": "assets/img/icone-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"}],
        "shortcuts": [
            {"name": "Rechercher", "url": "./index.html?rechercher=1"},
            {"name": "L'alphabet", "url": "./alphabet.html"},
            {"name": "Transcripteur", "url": "./convertisseur.html"},
            {"name": "Quiz", "url": "./quiz.html"}],
    }
    with open(os.path.join(RACINE, "site.webmanifest"), "w", encoding="utf-8") as fh:
        json.dump(man, fh, ensure_ascii=False, indent=1)
    essentiel = [f for f in ESSENTIEL if os.path.exists(os.path.join(RACINE, f))]
    # styles et scripts communs, avec le même « ?v= » que dans les pages
    # styles et scripts communs (sans « ?v= » : sw.js ne change ainsi qu'avec le contenu du site)
    essentiel += ["assets/css/site.css", "assets/js/site.js", "assets/js/recherche.js", "assets/js/tata.js", "assets/js/ayneha.js"]
    src = open(os.path.join(ICI, "sw.src.js"), encoding="utf-8").read()
    src = src.replace("/*@@VERSION@@*/", version).replace("/*@@ESSENTIEL@@*/[]", json.dumps(essentiel))
    with open(os.path.join(RACINE, "sw.js"), "w", encoding="utf-8") as fh:
        fh.write(src)


def main():
    WINDILA.actualiser()
    alias_hors_du_site()
    OUVERTURES.outils_copies()
    OUVERTURES.liste_publique()
    appliquer_releases()
    pages_dir = os.path.join(ICI, "pages")
    pages_en_dir = os.path.join(ICI, "pages-en")
    produits = []
    if os.path.isdir(pages_en_dir):
        PAGES_EN.update(f for f in os.listdir(pages_en_dir) if f.endswith(".html"))
    PAGES_EN.add("confidentialite.html")
    PAGES_EN.update(a["id"] + ".html" for a in APPS.APPS)
    PAGES_EN.update(f"confidentialite-{c['id']}.html" for c in CONF_EN.ANDROID + CONF_EN.WEB)
    for f in sorted(os.listdir(pages_dir)):
        if not f.endswith(".html"):
            continue
        meta, corps = lire_page(os.path.join(pages_dir, f))
        meta["_file"] = f
        out = page(meta, macros(placer_compteurs(f, corps)))
        with open(os.path.join(RACINE, f), "w", encoding="utf-8") as fh:
            fh.write(out)
        produits.append(f)

    os.makedirs(os.path.join(RACINE, "en"), exist_ok=True)
    for f in sorted(x for x in PAGES_EN if os.path.exists(os.path.join(pages_en_dir, x))):
        meta, corps = lire_page(os.path.join(pages_en_dir, f))
        meta["_file"] = f
        out = relier_en(page(meta, macros(placer_compteurs(f, corps), "en"), "en"))
        with open(os.path.join(RACINE, "en", f), "w", encoding="utf-8") as fh:
            fh.write(out)
        produits.append("en/" + f)

    meta = {"title": "Privacy - AYNEHA", "description": "The privacy policies of the AYNEHA website and of each app and tool: no data collected, no account, no tracker, no advertising.", "nav": "", "_file": "confidentialite.html"}
    with open(os.path.join(RACINE, "en", "confidentialite.html"), "w", encoding="utf-8") as fh:
        fh.write(relier_en(page(meta, page_confidentialite_index_en(), "en")))
    produits.append("en/confidentialite.html")
    for c in CONF_EN.ANDROID + CONF_EN.WEB:
        nom = f"confidentialite-{c['id']}.html"
        meta = {"title": f"Privacy - {c['nom']}", "description": c["intro"], "nav": "", "_file": nom}
        with open(os.path.join(RACINE, "en", nom), "w", encoding="utf-8") as fh:
            fh.write(relier_en(page(meta, page_confidentialite(c, "en"), "en")))
        produits.append("en/" + nom)

    for a in APPS.APPS:
        meta = {"title": a.get("titre") or f"{a['nom']} - application Android AYNEHA", "description": a["resume"] + " " + a["intro"][0][:110],
                "nav": "applications", "_file": a["id"] + ".html", "image": f"assets/img/apps/{a['id']}-couverture.jpg"}
        with open(os.path.join(RACINE, a["id"] + ".html"), "w", encoding="utf-8") as fh:
            fh.write(page(meta, macros(page_app(a))))
        produits.append(a["id"] + ".html")
        b = app_en(a)
        meta = {"title": b.get("titre") or f"{a['nom']} - AYNEHA Android app", "description": b["resume"] + " " + b["intro"][0][:110],
                "nav": "applications", "_file": a["id"] + ".html", "image": f"assets/img/apps/{a['id']}-couverture.jpg"}
        with open(os.path.join(RACINE, "en", a["id"] + ".html"), "w", encoding="utf-8") as fh:
            fh.write(relier_en(page(meta, macros(page_app(a, True), "en"), "en")))
        produits.append("en/" + a["id"] + ".html")

    meta = {"title": "Confidentialité - AYNEHA", "description": "Les règles de confidentialité du site et de chaque application et outil AYNEHA : aucune donnée collectée, pas de compte, pas de traceur, pas de publicité.", "nav": "", "_file": "confidentialite.html"}
    with open(os.path.join(RACINE, "confidentialite.html"), "w", encoding="utf-8") as fh:
        fh.write(page(meta, page_confidentialite_index()))
    for c in CONF.ANDROID + CONF.WEB:
        nom = f"confidentialite-{c['id']}.html"
        meta = {"title": f"Confidentialité - {c['nom']}", "description": c["intro"], "nav": "", "_file": nom}
        with open(os.path.join(RACINE, nom), "w", encoding="utf-8") as fh:
            fh.write(page(meta, page_confidentialite(c)))
        produits.append(nom)

    os.makedirs(os.path.join(RACINE, "assets", "js"), exist_ok=True)
    with open(os.path.join(RACINE, "assets", "js", "ayneha.js"), "w", encoding="utf-8") as fh:
        fh.write(js_data())
    with open(os.path.join(RACINE, "assets", "js", "lexique-data.js"), "w", encoding="utf-8") as fh:
        mots = [{"latin": m[0], "fr": m[1], "en": m[2], "cat": m[3], "note": m[4], "note_en": m[5]} for m in LEXIQUE.MOTS]
        cats = [{"id": c[0], "fr": c[1], "en": c[2]} for c in LEXIQUE.CATEGORIES]
        fh.write("/* Généré par _src/build.py depuis _src/lexique.py - ne pas modifier à la main. */\n"
                 "window.AYNEHA_LEXIQUE = " + json.dumps(mots, ensure_ascii=False) + ";\n"
                 "window.AYNEHA_LEXIQUE_CAT = " + json.dumps(cats, ensure_ascii=False) + ";\n")
    sons_mots(LEXIQUE)
    ecrire_dico(LEXIQUE)
    with open(os.path.join(RACINE, "assets", "js", "cartes-data.js"), "w", encoding="utf-8") as fh:
        fh.write("/* Généré par _src/build.py depuis _src/cartes.py - ne pas modifier à la main. */\n"
                 "window.AYNEHA_CARTES = " + json.dumps(CARTES.CARTES, ensure_ascii=False, indent=1) + ";\n")
    with open(os.path.join(RACINE, "assets", "js", "alphabet-data.js"), "w", encoding="utf-8") as fh:
        fh.write("/* Généré par _src/build.py - ne pas modifier à la main. */\n" + alphabet_data())

    # Recherche dans tout le site : index des pages FR et EN et des mots du lexique.
    pages_index = [f for f in os.listdir(RACINE) if f.endswith(".html")]
    pages_index += ["en/" + f for f in os.listdir(os.path.join(RACINE, "en")) if f.endswith(".html")]
    RECHERCHE.ecrire_index(RACINE, pages_index, LEXIQUE)
    ecrire_du_jour()
    ecrire_tata()
    ecrire_mots_fr_en()

    # robots.txt et sitemap.xml : aident les moteurs de recherche à trouver toutes les pages.
    pages_site = sorted(
        os.path.relpath(os.path.join(d, n), RACINE).replace(os.sep, "/")
        for d, _, ns in os.walk(RACINE) for n in ns
        if n.endswith(".html") and n not in ("404.html", "hors-ligne.html") and not os.path.relpath(d, RACINE).startswith((".git", "_src")))
    with open(os.path.join(RACINE, "sitemap.xml"), "w", encoding="utf-8") as fh:
        fh.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for pg in pages_site:
            adr = SITE_URL + "/" + ("" if pg == "index.html" else pg.replace("/index.html", "/"))
            fh.write(f"  <url><loc>{adr}</loc></url>\n")
        fh.write("</urlset>\n")
    with open(os.path.join(RACINE, "robots.txt"), "w", encoding="utf-8") as fh:
        fh.write(f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n")

    # mises-a-jour.json : lu par les applications Android quand on tire l'écran
    # vers le bas, pour savoir si une nouvelle version existe sur ayneha.org.
    # Version, lien de l'APK et empreinte SHA-256 (vérifiée avant l'installation).
    import hashlib
    majs = []
    for app in APPS.APPS:
        apk = app.get("apk") or ""
        if not apk or app.get("mise_a_jour") is False:
            continue  # pas d'APK, ou application sans mise à jour depuis ayneha.org (ex. Margey, sans Internet)
        item = {"id": app["id"], "version": app.get("version", ""),
                "apk": apk if apk.startswith("http") else SITE_URL + "/" + apk}
        local = os.path.join(RACINE, apk)
        if apk.startswith("http") and app.get("sha256"):
            # Application "source": "release" : empreinte et taille données par GitHub
            item["sha256"] = app["sha256"]
            if app.get("taille"):
                item["taille"] = app["taille"]
        if not apk.startswith("http") and os.path.isfile(local):
            h = hashlib.sha256()
            with open(local, "rb") as fa:
                for bloc in iter(lambda: fa.read(1 << 20), b""):
                    h.update(bloc)
            item["sha256"] = h.hexdigest()
            item["taille"] = os.path.getsize(local)
            # Même fichier déposé dans la release GitHub : on télécharge depuis la release (compté)
            lien = RELEASES.lien_release(app["id"], item["version"], item["sha256"])
            if lien:
                item["apk"] = lien
        majs.append(item)
    with open(os.path.join(RACINE, "mises-a-jour.json"), "w", encoding="utf-8") as fh:
        json.dump({"applications": majs}, fh, indent=2, ensure_ascii=False)
        fh.write("\n")

    # manifest.json et version.txt : utilisés par l'application Android « AYNEHA »
    # (wrapper hors connexion) pour savoir quand télécharger la nouvelle version du site.
    fichiers = []
    for dossier, _, noms in os.walk(RACINE):
        rel = os.path.relpath(dossier, RACINE)
        if rel.startswith((".git", "_src")) or "/." in rel:
            continue
        for n in noms:
            chemin = os.path.normpath(os.path.join(rel, n)).replace(os.sep, "/")
            if chemin.startswith("./"):
                chemin = chemin[2:]
            if chemin in ("sw.js", "site.webmanifest", "manifest.json", "version.txt", "mises-a-jour.json", "assets/data/telechargements.json", "assets/data/outils.json", "sitemap.xml", "robots.txt", "README.md", "LICENSE", ".gitignore", "_headers", "netlify.toml", "CNAME") or n.startswith("."):
                # CNAME : non servi par GitHub Pages (404) - sa présence bloquait la mise à jour de AYNEHA Home
                continue
            if chemin.startswith("assets/telechargements/"):
                continue  # fichiers à télécharger : pas besoin de les embarquer dans l'appli
            fichiers.append(chemin)
    fichiers.sort()
    # Une empreinte par fichier : AYNEHA Home (2.1.0 et plus) ne télécharge que les fichiers qui ont
    # changé. Le « ?v=horodatage » des pages est ignoré, car il change à chaque construction du site.
    empreintes = {}
    for chemin in fichiers:
        with open(os.path.join(RACINE, chemin), "rb") as fh:
            contenu = fh.read()
        if chemin.endswith(".html"):
            contenu = re.sub(rb"\?v=\d{14}", b"", contenu)
        empreintes[chemin] = hashlib.sha256(contenu).hexdigest()[:20]
    # Rien n'a changé dans les pages (par exemple, seuls les compteurs ont bougé) : la version reste la
    # même, et l'application ne télécharge rien.
    version_app = VERSION
    try:
        with open(os.path.join(RACINE, "manifest.json"), encoding="utf-8") as fh:
            ancien = json.load(fh)
        if ancien.get("empreintes") == empreintes and ancien.get("version"):
            version_app = ancien["version"]
    except (OSError, ValueError):
        pass
    with open(os.path.join(RACINE, "manifest.json"), "w", encoding="utf-8") as fh:
        json.dump({"version": version_app, "files": fichiers, "empreintes": empreintes}, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    with open(os.path.join(RACINE, "version.txt"), "w", encoding="utf-8") as fh:
        fh.write(version_app + "\n")
    ecrire_pwa(version_app)
    print("Pages :", ", ".join(produits))
    print("Version :", version_app, "-", len(fichiers), "fichiers dans manifest.json")


if __name__ == "__main__":
    main()
