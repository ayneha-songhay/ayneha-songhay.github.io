"""Range les sons enregistrés (dossier « propres » de AYNEHA Studio) dans assets/sons/.

    python3 _src/importer_sons.py DOSSIER_PROPRES

Prend les lettres, les formes des voyelles, les chiffres et les mots qui ont une place sur le site
(lexique, jours et mois de l'horloge). Le reste est laissé de côté et annoncé. À relancer à chaque
nouvel enregistrement, puis lancer _src/build.py : les haut-parleurs apparaissent tout seuls.
Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
SPDX-License-Identifier: GPL-3.0-or-later"""
import json, os, re, shutil, sys, unicodedata

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import glyphs as G
import lexique as LEXIQUE

SONS = os.path.join(ICI, "..", "assets", "sons")
INDEX = os.path.join(ICI, "sons-mots.json")
JOURS = ["fahãtedji", "mahãtedji", "bohãtedji", "woyhãtedji", "tohãtedji", "zĩbuza", "duhãtedji"]
MOIS = ["dadawbeeri", "dadawkayna", "gaani", "gaanibãda", "bĩkuna", "bĩbina", "woyzena", "cekɔnna",
        "meehaw", "meefeeri", "hunãzam", "cibsi"]


def cle(t):
    return unicodedata.normalize("NFC", t).strip().lower()


def formes(latin):
    """Les mots d'une entrée du lexique : « hõ / hũkuna » -> deux mots ; « hantiira (ha-n-tii-ra) » -> un seul."""
    out = []
    for bout in re.split(r"/", latin):
        m = re.match(r"^\s*([^()]+?)\s*(?:\(([^()]*)\))?\s*$", bout)
        if not m:
            return [cle(latin)]
        out.append(cle(m.group(1)))
        if m.group(2) and "-" not in m.group(2):
            out.append(cle(m.group(2)))
    return out


def nom_fichier(t):
    t = t.replace("ŋ", "ng").replace("ɲ", "gn").replace("ɔ", "o").replace("ɛ", "e")
    t = "".join("n" if c == "\u0303" else c for c in unicodedata.normalize("NFD", t))
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def main(dossier):
    os.makedirs(SONS, exist_ok=True)
    index = json.load(open(INDEX, encoding="utf-8")) if os.path.isfile(INDEX) else {}
    utiles = {f for m in LEXIQUE.MOTS for f in [cle(m[0])] + formes(m[0])} | set(JOURS) | set(MOIS)
    formes_v = {G.latin(n): n for v in G.VOWELS for n, _ in G.variants(v) if ":" in n}
    laisses, n = [], 0
    for x in json.load(open(os.path.join(dossier, "manifest.json"), encoding="utf-8")):
        source, latin = os.path.join(dossier, x["fichier"]), cle(x["latin"])
        if x["sec"] == "Voyelles":
            if latin not in formes_v:
                continue
            cible = "forme-" + formes_v[latin].lower().replace(":", "-") + ".mp3"
        elif x["sec"] == "Syllabes":
            continue
        elif latin in utiles:
            cible = index.get(latin)
            if not cible:
                base, i = "mot-" + nom_fichier(latin), 1
                cible = base + ".mp3"
                while cible in index.values():
                    i += 1
                    cible = f"{base}-{i}.mp3"
                index[latin] = cible
        else:
            laisses.append(x["latin"])
            continue
        shutil.copyfile(source, os.path.join(SONS, cible))
        n += 1
    with open(INDEX, "w", encoding="utf-8") as fh:
        json.dump(dict(sorted(index.items())), fh, ensure_ascii=False, indent=1)
    print(n, "sons rangés ; sans place sur le site :", ", ".join(laisses) or "aucun")


if __name__ == "__main__":
    main(sys.argv[1])
