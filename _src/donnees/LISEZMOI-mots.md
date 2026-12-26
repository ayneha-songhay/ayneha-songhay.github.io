# Mots français et anglais de TATA

`mots-fr.txt` et `mots-en.txt` : un mot par ligne, en minuscules, sans accents.
TATA s'en sert pour faire la différence entre un mot français ou anglais et un mot songhay
écrit en lettres latines (à transcrire ou à traduire). build.py les réunit dans
`assets/data/mots-fr-en.json`, que TATA ne charge que quand elle en a besoin.

On peut ajouter ou retirer des mots à la main : une ligne par mot.

Sources (fabriqué le 26 décembre 2026) :
- les 10 000 mots les plus fréquents du français et de l'anglais : paquet npm
  « most-common-words-by-language » (licence MIT, Copyright (c) Zeke Sikelianos) ;
- les 20 000 mots les plus fréquents de l'anglais parlé : paquet « subtlex-word-frequencies » (licence ISC) ;
- les formes de ces mots (pluriels, féminins, conjugaisons) prises dans les listes complètes
  « an-array-of-french-words » et « an-array-of-english-words » (licence MIT, Copyright (c) Titus Wormer).

Les fautes de frappe ne sont pas dans les listes : TATA les reconnaît toute seule
(une lettre de différence).
