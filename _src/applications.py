# Fiches des applications Android AYNEHA (une page par application).
# Concepteur et créateur : Mahamadou Issiaka MAIGA (MAIGUS)
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Pour mettre à jour une application :
#   - "apk" : lien du fichier APK (par ex. "assets/telechargements/ayneha-school.apk"
#     ou ".../releases/latest/download/xxx.apk") ; "" = bouton « bientôt » ;
#   - "code" : dépôt du code source ; "" = pas de lien ;
#   - "depot" : dépôt GitHub dont les « Releases » servent à compter les téléchargements
#     (lu toutes les 6 heures par .github/workflows/compteurs.yml) ;
#   - "source": "release" : il suffit de publier la release vX.Y.Z (avec l'APK) dans le dépôt :
#     version, lien, taille et empreinte du site et de mises-a-jour.json suivent tout seuls ;
#     "apk" et "version" ne servent qu'en secours ;
#   - étiquette « Nouveau » : automatique pendant 30 jours à partir de "en_ligne" (date d'arrivée
#     sur le site) ou, à défaut, de la première release GitHub ; rien à retirer à la main ;
#   - logo et couverture : remplacer assets/img/apps/<id>-logo.png et <id>-couverture.jpg
#     par les vrais fichiers (mêmes noms), puis relancer  python3 _src/build.py

# Palm Store (boutique des téléphones Tecno, Infinix, itel)
# Sous le bouton « Télécharger l'application » de chaque fiche :
#   - "" (vide)        : étiquette grise « Bientôt sur Palm Store »
#   - nom du paquet    : bouton « Disponible sur Palm Store » avec le lien
#                        https://www.palmplaystore.com/detail/<paquet>?country=ML
# Quand une application est acceptée sur Palm Store, mettre son paquet entre les guillemets.
PALM_STORE = {
    "ayneha-keyboard": "com.maigus.ayneha",
    "ayneha-calc": "",         # paquet : com.maigus.aynehacalculator
    "ayneha-horloge": "com.maigus.aynehahorloge",      # paquet : com.maigus.aynehahorloge
    "ayneha-home": "com.maigus.ayneha.app",         # paquet : com.maigus.ayneha.app
    "ayneha-carnet": "",       # paquet : com.ayneha.carnet
    "ayneha-numconvert": "com.maigus.ayneha.converter",   # paquet : com.maigus.ayneha.converter
    "ayneha-school": "",       # paquet : com.maigus.aynehaschool
    "ayneha-margey": "com.maigus.aynehamargey",       # paquet : com.maigus.aynehamargey
}

CONFIDENTIALITE = "Aucun compte, aucun serveur, aucune publicité, aucun outil d'analyse. Rien de ce que vous tapez n'est enregistré ni envoyé."

APPS = [
    {
        "id": "ayneha-school",
        "nom": "AYNEHA School",
        "outil": ("quiz.html", "Faire les quiz en ligne"),
        "glyphe": "H",
        "orange": True,
        "resume": "Apprendre à lire et à écrire AYNEHA, seul et à son rythme.",
        "intro": [
            "AYNEHA School accompagne l'apprenant de la première lettre jusqu'à la lecture de vrais mots songhay. Tout se fait dans l'application, sans connexion : on peut apprendre au village comme en ville.",
        ],
        "points": [
            "L'alphabet lettre par lettre : les 5 voyelles et les 22 consonnes, avec pour chacune sa prononciation, son épellation, toutes ses formes et des exemples de mots",
            'Les 4 accents (nasalisation, ouverture, double, muet) expliqués un par un, avec le tableau des 50 combinaisons et leurs règles',
            'Le syllabaire : chaque consonne avec les cinq voyelles, en forme simple, nasalisée ou double',
            'Les chiffres : les 10 chiffres AYNEHA, un convertisseur, un tableau de 0 à 9999, les nombres ordinaux et la virgule décimale',
            "Le nom de chaque nombre en songhay, en lettres latines et en AYNEHA, jusqu'à 999 999",
            'Le tracé au doigt des lettres, de leurs variantes et des chiffres, noté de 0 à 3 étoiles',
            "Six jeux de quiz de 10 questions (reconnaître, retrouver, quel accent, lire la syllabe, chiffres, remettre dans l'ordre), avec le meilleur score gardé",
            "Un atelier de transcription : on tape en lettres latines, le texte s'écrit en AYNEHA avec l'explication de chaque lettre ; on peut copier le texte ou le partager en image",
            "Un mode « S'exercer » : un mot est proposé, on l'écrit avec un clavier de lettres AYNEHA et l'application corrige",
            "La lecture de vrais textes : syllabes, mots, la capitale, les 19 régions, des cercles et des communes du Mali, les patronymes songhay, les jours, les mois, de petites phrases et l'hymne national, tous vérifiés par l'auteur",
            "Un lexique de plus de 1 500 mots rangés par thème, avec recherche en songhay ou en français et un bouton pour s'entraîner",
            "Mise à jour depuis ayneha.org : tirez vers le bas (le bandeau de l'accueil) pour vérifier s'il existe une nouvelle version",
        ],
        "etapes": [
            "Ouvrez l'application et commencez par « L'alphabet ».",
            "Touchez une lettre pour voir sa fiche, puis « Tracer » pour l'écrire au doigt.",
            "Passez aux accents, au syllabaire et aux chiffres.",
            "Testez-vous avec les quiz : votre meilleur score est gardé.",
            "Lisez de vrais mots dans « Lecture », puis écrivez les vôtres dans l'Atelier.",
            "Pour la mise à jour : sur l'accueil, tirez le bandeau du haut vers le bas, puis touchez le bouton orange si une nouvelle version est proposée.",
        ],
        "compat": "Android 8 ou plus récent. Fonctionne sans connexion ; Internet sert seulement à chercher une nouvelle version, quand vous le demandez.",
        "reglages": "Thème automatique, clair ou sombre ; taille du texte AYNEHA ; pseudo et horodatage pour les images partagées.",
        "apk": "assets/telechargements/AYNEHA-School-1.3.0.apk",
        "version": "1.3.0",
        "code": "https://github.com/maigus223/ayneha-school",
        "depot": "maigus223/ayneha-school",
        "source": "release",
    },
    {
        "id": "ayneha-words",
        "nom": "AYNEHA Words",
        "en_ligne": "2026-12-24",
        "resume": "Deux jeux de mots songhay pour s'exercer à lire AYNEHA en s'amusant.",
        "confidentialite": "Aucun compte, aucun serveur, aucune publicité, aucun outil d'analyse. Vos réglages, vos trophées et vos scores restent sur votre téléphone. Internet sert uniquement à chercher une nouvelle version, quand vous le demandez.",
        "intro": [
            "AYNEHA Words propose deux jeux avec de vrais mots songhay écrits en AYNEHA : remettre les lettres d'un mot dans l'ordre, ou retrouver des mots cachés dans une grille. Chaque mot trouvé montre sa transcription et son sens : c'est un trophée, que l'on garde dans sa collection.",
        ],
        "points": [
            "Mot mélangé : le sens du mot est donné, ses lettres AYNEHA sont mélangées ; on les touche pour les remettre dans l'ordre, de droite à gauche. Série de 10 mots, 10 points par mot, 3 points de moins par indice",
            "Trois niveaux pour le mot mélangé : Facile (2 à 3 lettres), Moyen (4 à 5) et Difficile (6 et plus)",
            "Mot mêlé : des mots AYNEHA sont cachés dans une grille ; on les trace du doigt dans le sens de lecture, de droite à gauche, de haut en bas ou en diagonale",
            "Trois niveaux pour le mot mêlé : Débutant (grille 6 x 6, 4 mots), Moyen (8 x 8, 6 mots) et Expert (10 x 10, 8 mots)",
            "Environ 1 030 mots en 31 thèmes, choisis et transcrits par l'auteur : famille, animaux, verbes, noms de famille songhay, localités du Mali...",
            "Mes trophées : la collection des mots trouvés, rangés par thème, avec la progression",
            "Partage en image d'un trophée ou de la grille terminée, avec votre pseudo et l'heure si vous le souhaitez",
            "Mise à jour depuis ayneha.org : tirez vers le bas (le bandeau de l'accueil) pour vérifier s'il existe une nouvelle version",
        ],
        "etapes": [
            "Ouvrez l'application et choisissez « Mot mélangé » ou « Mot mêlé ».",
            "Choisissez le niveau et le thème, puis touchez « Jouer ».",
            "Mot mélangé : touchez les lettres dans l'ordre. Mot mêlé : tracez chaque mot du doigt, depuis sa première lettre.",
            "Retrouvez vos mots dans « Mes trophées » et partagez-les en image.",
            "Pour la mise à jour : sur l'accueil, tirez le bandeau du haut vers le bas, puis touchez le bouton orange si une nouvelle version est proposée.",
        ],
        "compat": "Android 8 ou plus récent. Fonctionne sans connexion ; Internet sert uniquement à chercher une mise à jour.",
        "reglages": "Thème automatique, clair ou sombre ; pseudo (20 caractères au plus) et horodatage pour les images partagées.",
        "apk": "https://github.com/maigus223/ayneha-words/releases/download/v1.1.0/AYNEHA-Words-1.1.0.apk",
        "version": "1.1.0",
        "taille": 6071000,   # secours, comme "apk" et "version"
        "sha256": "02eff67cc5a9a787e3e196f35173087591baf7033d95fb2e5e235151e9a287b2",
        "code": "https://github.com/maigus223/ayneha-words",
        "depot": "maigus223/ayneha-words",
        "source": "release",
    },
    {
        "id": "ayneha-home",
        "nom": "AYNEHA Home",
        "glyphe": "H",
        "resume": "Tout le site AYNEHA dans votre téléphone, même hors connexion.",
        "intro": [
            "AYNEHA Home est l'application officielle du site : l'alphabet, les règles, les outils en ligne et les ressources, toujours à portée de main. Elle reste utilisable en mode avion et se met à jour toute seule dès que la connexion revient.",
        ],
        "points": [
            "Tout le site dans l'application : l'alphabet, les règles d'écriture, les quiz, le lexique, la galerie, les ressources et les pages Enseigner AYNEHA",
            "Les outils en ligne aussi : le transcripteur, le clavier, la calculatrice, le convertisseur de nombres, l'horloge et la carte à partager",
            'En français et en anglais, avec le bouton FR | EN du site',
            "Fonctionne en mode avion dès l'installation : le site est déjà copié dans l'application",
            "Mise à jour automatique et légère : dès que le réseau revient, l'application télécharge seulement les pages qui ont changé ; si la connexion coupe, elle reprend plus tard là où elle s'est arrêtée, et l'avancement s'affiche en bas de l'écran",
            "Les images créées sur le site (carte, texte en AYNEHA) s'enregistrent dans vos images ou se partagent directement",
            "Les liens WhatsApp et e-mail s'ouvrent dans vos applications ; les fichiers à télécharger (PDF, police, applications) s'ouvrent dans votre navigateur",
            'Tirer vers le bas pour actualiser, bouton retour qui suit votre navigation',
            "Mise à jour depuis ayneha.org : tirez vers le bas (le même geste qui met le site à jour) pour vérifier s'il existe une nouvelle version",
        ],
        "etapes": [
            "Installez l'application, puis ouvrez-la : elle démarre sur la page d'accueil.",
            "Naviguez comme sur le site.",
            "Quand vous avez du réseau, l'application vérifie seule s'il existe du nouveau contenu.",
            "Pour la mise à jour : tirez l'écran vers le bas ; le site se met à jour et, s'il existe une nouvelle version de l'application, une fenêtre vous la propose.",
        ],
        "compat": "Android 7 ou plus récent. Utilise internet seulement pour mettre à jour le contenu.",
        "apk": "assets/telechargements/AYNEHA-Home-2.0.0.apk",
        "version": "2.0.0",
        "code": "https://github.com/maigus223/ayneha-home",
        "depot": "maigus223/ayneha-home",
        "source": "release",
    },
    {
        "id": "ayneha-keyboard",
        "nom": "AYNEHA Keyboard",
        "glyphe": "K",
        "resume": "Le clavier pour écrire en AYNEHA sur votre téléphone et partager vos textes en image.",
        "intro": [
            "AYNEHA Keyboard s'installe comme un clavier Android. Comme AYNEHA se trouve dans la zone d'usage privé d'Unicode, il n'est pas encore affiché par les téléphones ni par les applications comme WhatsApp ou Facebook : un texte AYNEHA tapé directement s'y afficherait en carrés. Écrivez donc votre texte dans la zone de test du clavier, puis touchez Partager : il devient une image, lisible par tous, même sans la police AYNEHA.",
        ],
        "points": [
            'Toutes les lettres AYNEHA : les 22 consonnes et les 5 voyelles, sur une disposition en trois rangées (10, 10 et 7 touches)',
            'Disposition de droite à gauche : la première touche de chaque rangée est à droite',
            'Appui long sur une lettre pour ses autres formes : nasalisée, ouverte, double ou muette',
            "Aide à la saisie : pendant la frappe, la barre au-dessus des touches propose 3 mots AYNEHA qui commencent par ce que vous tapez ; touchez un mot pour l'écrire en entier",
            'Dictionnaire personnel : les mots AYNEHA que vous tapez sont appris et proposés en premier ; appui long sur un mot proposé pour le retirer',
            'Quatre pages : lettres, symboles et ponctuation, pavé numérique en chiffres AYNEHA avec les opérations, émojis',
            'Zone de test intégrée, sur fond blanc et en écriture noire, pour écrire et relire votre texte',
            "Bouton Partager : le texte devient une image avec l'en-tête AYNEHA, votre pseudo et l'heure si vous le souhaitez, envoyée à l'application de votre choix",
            'Vibration au toucher réglable',
            "Mise à jour depuis ayneha.org : tirez vers le bas (l'écran principal de l'application) pour vérifier s'il existe une nouvelle version",
        ],
        "etapes": [
            "Ouvrez AYNEHA Keyboard et touchez « Activer le clavier AYNEHA ».",
            "Dans la liste des claviers d'Android, activez AYNEHA Keyboard.",
            "Revenez dans l'application et touchez « Tester le clavier ».",
            "Écrivez votre texte, puis touchez Partager : il part en image, par WhatsApp ou ailleurs, et chacun peut le lire.",
            "Pour la mise à jour : ouvrez l'application, tirez l'écran principal vers le bas, puis touchez le bouton orange si une nouvelle version est proposée.",
        ],
        "compat": "Android 7 ou plus récent.",
        "reglages": "Vibration au toucher ; horodatage sur les images partagées ; pseudo affiché sur les images (20 caractères au plus) ; « Mon dictionnaire » : nombre de mots appris et effacement.",
        "apk": "assets/telechargements/AYNEHA-Keyboard-2.6.0.apk",
        "version": "2.6.0",
        "code": "https://github.com/maigus223/ayneha-keyboard",
        "depot": "maigus223/ayneha-keyboard",
        "source": "release",
    },
    {
        "id": "ayneha-editor",
        "nom": "AYNEHA Editor",
        "en_ligne": "2026-12-24",
        # Pas de mise à jour depuis ayneha.org dans cette application (aucune connexion Internet)
        "mise_a_jour": False,
        "resume": "Écrire, mettre en forme et exporter des documents en AYNEHA, sur votre téléphone.",
        "intro": [
            "AYNEHA Editor est un éditeur de documents en AYNEHA : on écrit de droite à gauche sur des pages A4, on met en forme, puis on exporte en PDF ou en image, lisibles partout. Tout se fait sur le téléphone, sans connexion.",
        ],
        "points": [
            "Clavier AYNEHA intégré, avec la même disposition que AYNEHA Keyboard et les variantes de chaque lettre",
            "Transcripteur intégré : on tape en lettres latines, le texte s'écrit en AYNEHA, avec l'explication de chaque lettre",
            "Écriture de droite à gauche correcte, même quand la ligne se coupe ; texte latin possible dans le même document",
            "Pages A4 avec bas de page : votre nom, le numéro de page en chiffres AYNEHA et l'adresse du site",
            "Mise en forme : styles de paragraphe, taille, couleurs, listes numérotées en chiffres AYNEHA, images avec description, frise, numéros de verset",
            "Dictionnaires à deux colonnes AYNEHA - français, AYNEHA - anglais et AYNEHA - N'ko, avec tri AYNEHA ou latin",
            "Exports : PDF (police incluse), image PNG, page web, texte brut et Word (expérimental) ; copie pour WhatsApp",
            "Statistiques : mots, glyphes et lettres les plus fréquentes",
            "Sauvegarde automatique toutes les 60 secondes, sur votre téléphone",
            "Interface en français et en anglais, avec « Infos+ », le mode d'emploi de chaque bouton",
        ],
        "etapes": [
            "Ouvrez l'application : un document d'exemple s'affiche. Modifiez-le, ou touchez + pour en créer un autre.",
            "Touchez le bouton clavier pour écrire en AYNEHA, ou le bouton « Abc » pour transcrire depuis le latin.",
            "Mettez en forme avec la barre d'outils ; le bouton ? explique chaque bouton.",
            "Dans le menu Fichier, ajoutez votre nom en bas de page si vous le souhaitez.",
            "Exportez en PDF ou en image depuis le menu Fichier, ou enregistrez le document pour le rouvrir plus tard.",
        ],
        "compat": "Android 7 ou plus récent. Fonctionne sans connexion et ne demande aucune autorisation.",
        "reglages": "Langue français ou anglais ; nom ou pseudo affiché en bas de page (50 caractères au plus).",
        "apk": "https://github.com/maigus223/ayneha-editor/releases/download/v1.2.1/AYNEHA-Editor-1.2.1.apk",
        "version": "1.2.1",
        "taille": 1866166,   # secours, comme "apk" et "version"
        "sha256": "3452331c45bbd87e515e322d5ecc727b52c073dac92f5c72b21510b89733f7d2",
        "code": "https://github.com/maigus223/ayneha-editor",
        "depot": "maigus223/ayneha-editor",
        "source": "release",
        "outil": ("editeur.html", "Essayer l'éditeur en ligne"),
    },
    {
        "id": "ayneha-calc",
        "nom": "AYNEHA Calc",
        "glyphe": "D7",
        "resume": "Une calculatrice entièrement en chiffres AYNEHA.",
        "intro": [
            "AYNEHA Calc sert aux calculs de tous les jours, au marché, à la boutique ou au grin, entièrement en chiffres AYNEHA et de droite à gauche.",
        ],
        "points": [
            'Addition, soustraction, multiplication, division et pourcentage',
            'Les 10 chiffres AYNEHA sur toutes les touches, sans aucun chiffre latin',
            'Résultats décimaux avec la virgule AYNEHA',
            "Lecture de droite à gauche, comme toute l'écriture AYNEHA",
            "Le calcul précédent s'affiche au-dessus du résultat",
            "Effacement d'un chiffre ou de tout le calcul (AC)",
            'Grandes touches très lisibles, chaque famille de touches avec sa couleur : chiffres en noir sur fond clair, opérations en orange',
            "Page « Apprendre » : les 10 chiffres AYNEHA en grand, leur valeur en points, un quiz « Quel chiffre est-ce ? » et « Écris un nombre en AYNEHA »",
            "Page « À propos » : version, présentation et confidentialité, avec une barre en bas pour passer d'une page à l'autre",
            "Mise à jour depuis ayneha.org : tirez vers le bas (le haut de l'écran (zone d'affichage)) pour vérifier s'il existe une nouvelle version",
        ],
        "etapes": [
            "Tapez les chiffres et l'opération comme sur une calculatrice ordinaire.",
            "Touchez « = » pour le résultat, « AC » pour tout effacer.",
            "Pour la mise à jour : tirez vers le bas en partant du haut de l'écran, puis touchez le bouton orange si une nouvelle version est proposée.",
        ],
        "compat": "Android 7 ou plus récent. Fonctionne sans connexion.",
        "apk": "assets/telechargements/AYNEHA-Calc-1.4.1.apk",
        "version": "1.4.1",
        "date_maj": "2026-12-23",
        "code": "https://github.com/maigus223/ayneha-calculator",
        "depot": "maigus223/ayneha-calculator",
        "source": "release",
        "outil": ("calculatrice.html", "Essayer la calculatrice en ligne"),
    },
    {
        "id": "ayneha-horloge",
        "nom": "AYNEHA Horloge",
        "glyphe": "I",
        "resume": "L'heure, le jour, le mois et l'année songhay en AYNEHA, avec un calendrier.",
        "intro": [
            "AYNEHA Horloge affiche le temps en AYNEHA : l'heure, le jour, la lune, la date du calendrier lunaire songhay et la date grégorienne. Le calendrier lunaire est calé sur la vraie lune et le jour lunaire change au coucher du soleil, là où vous êtes.",
        ],
        "points": [
            "L'heure en direct, en chiffres AYNEHA, avec un cadran à aiguilles au choix",
            "Le calendrier lunaire songhay : les 12 mois et les 7 jours en AYNEHA, la semaine du samedi au vendredi, chaque mois commençant avec le croissant de lune",
            "La date lunaire au format songhay (mois, puis jour) avec une petite lune, et la date grégorienne au format européen avec un petit soleil",
            "Les fêtes : indépendances des pays où vivent des communautés songhay, fêtes officielles du Mali, fêtes religieuses, et chaque jour du Ramadan avec les heures de fin du sahur et de rupture du jeûne",
            "Un convertisseur de dates grégorien - songhay, dans les deux sens",
            "Une veilleuse plein écran pour la nuit et le partage de la date en image",
            "Deux widgets pour l'écran d'accueil : l'heure, et l'heure avec la lune et la date lunaire",
            "Mise à jour depuis ayneha.org : tirez l'écran vers le bas pour vérifier s'il existe une nouvelle version",
        ],
        "etapes": [
            "Ouvrez l'application pour voir l'heure et le calendrier ; touchez un jour pour voir sa date complète.",
            "Pour un widget : appui long sur l'écran d'accueil, « Widgets », puis « AYNEHA Horloge ».",
            "Pour la mise à jour : tirez l'écran vers le bas, puis touchez le bouton orange si une nouvelle version est proposée.",
        ],
        "compat": "Android 7 ou plus récent.",
        "apk": "assets/telechargements/AYNEHA-Horloge-2.2.2.apk",
        "version": "2.2.2",
        "code": "https://github.com/maigus223/ayneha-horloge",
        "depot": "maigus223/ayneha-horloge",
        "source": "release",
        "outil": ("horloge.html", "Voir l'horloge en ligne"),
    },
    {
        "id": "ayneha-numconvert",
        "nom": "AYNEHA NumConvert",
        "glyphe": "D4",
        "resume": "Un nombre en chiffres AYNEHA, N'Ko, adlam, Dogon NÈNÈ, arabes et français.",
        "intro": [
            "AYNEHA NumConvert passe un nombre d'un système de chiffres à l'autre, entre six écritures : AYNEHA, N'Ko, adlam (l'écriture du peul), Dogon NÈNÈ (écriture de Yahya Sékou Salah GUINDO), arabe et français. Son nom en songhay est barmey-ko (le convertisseur). Pratique pour apprendre les chiffres AYNEHA en partant de ceux que l'on connaît déjà.",
        ],
        "points": [
            "Six systèmes de chiffres : AYNEHA, N'Ko, adlam, Dogon NÈNÈ, arabe et français",
            "Conversion dans tous les sens, jusqu'à 10 chiffres, avec séparateurs de milliers",
            "Le pavé numérique affiche les chiffres du système de départ, de droite à gauche pour AYNEHA, le N'Ko, l'adlam et le Dogon NÈNÈ",
            "Les six résultats s'affichent en même temps, à mesure que vous tapez",
            "Onglet « En lettres » : le nombre écrit en songhay, en AYNEHA et en lettres latines, jusqu'à 999 999, à copier ou à partager en image",
            "Onglet « Chiffres » : les dix chiffres des six systèmes, côte à côte",
            "Les polices AYNEHA et adlam sont intégrées à l'application",
            "Mise à jour depuis ayneha.org : tirez vers le bas (l'écran principal, tout en haut) pour vérifier s'il existe une nouvelle version",
        ],
        "etapes": [
            "Choisissez le système de départ.",
            "Tapez le nombre : les autres versions s'affichent aussitôt.",
            "Pour l'écrire en songhay, touchez « En lettres » en bas de l'écran.",
            "Pour la mise à jour : tirez l'écran principal vers le bas, puis touchez le bouton orange si une nouvelle version est proposée.",
        ],
        "compat": "Android 7 ou plus récent. Fonctionne sans connexion.",
        "apk": "assets/telechargements/AYNEHA-NumConvert-1.3.0.apk",
        "version": "1.3.0",
        "code": "https://github.com/maigus223/ayneha-numconvert",
        "depot": "maigus223/ayneha-numconvert",
        "source": "release",
        "outil": ("nombres.html", "Essayer le convertisseur en ligne"),
    },
    {
        "id": "ayneha-carnet",
        "nom": "AYNEHA Carnet",
        "glyphe": "W",
        "resume": "Un carnet de notes entièrement en AYNEHA.",
        "intro": [
            "AYNEHA Carnet est un carnet de notes dont toute l'interface est écrite en AYNEHA, sans aucun caractère latin. Son nom en songhay est hãtumtiira. Vos notes restent sur votre téléphone : aucun compte, aucun serveur.",
        ],
        "points": [
            'Une interface 100 % en AYNEHA : chaque bouton et chaque message est écrit en songhay',
            "Créer une note, avec un titre facultatif (hima), puis l'enregistrer (gaabu) ou annuler (naŋ)",
            'Épingler une note (kãdji) ou la désépingler (zumãdi)',
            "Partager une note (fey-fey) avec l'application de votre choix",
            'Rechercher dans vos notes (ceeci)',
            'Supprimer une note (tuusu), avec une confirmation ; une corbeille (yɛ̃gey) et un bouton pour restaurer (yeeti)',
            "Listes, sens d'écriture et chiffres AYNEHA",
            "Dates en songhay : aujourd'hui (hũkuna), hier (bi) et les noms songhay des 12 mois",
            'Réglages (goykasiney) : taille du texte, sauvegarde de vos notes avec export et import',
            'Tout reste sur votre téléphone : sans connexion, sans compte, sans serveur',
            "Mise à jour depuis ayneha.org : tirez vers le bas (la liste des notes, tout en haut) pour vérifier s'il existe une nouvelle version",
        ],
        "etapes": [
            "Ouvrez l'application et touchez ＋ pour écrire votre première note.",
            "Écrivez votre texte avec le clavier AYNEHA, ajoutez un titre (hima) si vous le souhaitez, puis touchez gaabu (enregistrer).",
            "Retrouvez une note avec ceeci (rechercher).",
            "Épinglez (kãdji), partagez (fey-fey) ou supprimez (tuusu) une note avec ses boutons.",
            "Dans les réglages (goykasiney), exportez vos notes (fattãdi) pour les garder à l'abri, et importez-les (daŋãdi) sur un autre téléphone.",
            "Pour la mise à jour : en haut de la liste des notes, tirez vers le bas, puis touchez le bouton orange si une nouvelle version est proposée.",
        ],
        "compat": "Android 8 ou plus récent. Fonctionne sans connexion.",
        "apk": "assets/telechargements/AYNEHA-Carnet-1.1.0.apk",
        "version": "1.1.0",
        "code": "https://github.com/maigus223/ayneha-carnet",
        "depot": "maigus223/ayneha-carnet",
        "source": "release",
    },
    {
        "id": "ayneha-margey",
        "nom": "Margey",
        "titre": "Margey - messagerie sans Internet, en AYNEHA, en français ou en anglais",
        "statut": "test",
        # "source": "release" : il suffit de publier la release v<version> (avec l'APK) dans le dépôt
        # maigus223/ayneha-margey. Version, lien, taille et empreinte sont relevés tout seuls par
        # compteurs.py (toutes les 6 heures, ou Actions > Compteurs de téléchargements > Run workflow).
        # "apk" et "version" ci-dessous ne servent qu'en secours.
        "source": "release",
        "resume": "Une messagerie sans Internet pour tout le monde, en AYNEHA, en français ou en anglais : les téléphones se parlent en Bluetooth et relaient les messages.",
        "confidentialite": "Aucun compte, aucun numéro de téléphone, aucun serveur, aucune publicité. Les messages ne passent jamais par Internet : ils restent sur les téléphones. Internet sert uniquement à chercher une nouvelle version, quand vous le demandez.",
        "intro": [
            "Margey est une messagerie qui fonctionne sans Internet, sans compte et sans serveur. Les téléphones proches se parlent en Bluetooth et forment un réseau maillé : chaque téléphone relaie les messages des autres, de proche en proche.",
            "Margey n'est pas réservée aux personnes qui écrivent AYNEHA : elle est faite pour tout le monde. Elle s'utilise au choix en AYNEHA, en français ou en anglais, et on change de langue à tout moment. Celles et ceux qui le souhaitent peuvent ainsi découvrir AYNEHA en voyant les mêmes mentions dans leur langue.",
            "Elle est pensée pour les villages, les marchés, les rassemblements et toutes les zones où la connexion manque, au Mali comme ailleurs.",
        ],
        "reserve": "Version de test. Le réseau maillé fonctionne d'autant mieux que beaucoup de téléphones proches ont Margey. Vos retours aident à améliorer l'application.",
        # Partie « Vos retours ont fait changer Margey », affichée sous la mention de test
        "retours": {
            "titre": "Vos retours ont fait changer Margey",
            "intro": "Depuis les premiers essais, Margey avance grâce aux remarques de celles et ceux qui l'utilisent.",
            "debut_titre": "Pendant la conception et les essais, avant la première version en ligne",
            "debut": ["Envoi de messages vocaux", "Envoi de photos", "Alertes d'urgence"],
            "suite_titre": "Dans la version 1.3.0",
            "colonnes": ("Vous nous avez dit", "Ce qui a changé"),
            "suite": [
                ("Les messages de groupe n'arrivent pas à tous les membres", "Ils sont maintenant transportés de téléphone en téléphone, pendant 7 jours, jusqu'aux membres hors de portée"),
                ("Une alerte déjà prise en charge revient", "Une alerte terminée ne sonne plus et ne revient plus"),
                ("Écrire une alerte prend trop de temps", "On maintient le micro, on parle, on relâche : le message écrit est facultatif"),
                ("Les photos sont lentes à partir", "Elles sont réduites avant l'envoi, en gardant une bonne qualité"),
            ],
            "appel": "Une remarque, un problème, une idée ? Écrivez-nous : votre retour peut être dans la prochaine version.",
            "bouton": "Donner mon avis",
        },
        "points": [
            "Sans Internet, sans compte, sans numéro de téléphone et sans serveur : les messages ne passent jamais par Internet",
            "Réseau maillé : les téléphones se parlent en Bluetooth (et en Wi-Fi Aware quand il est activé) et chaque téléphone relaie les messages des autres, jusqu'à 20 sauts",
            "Pour tout le monde, en trois langues : AYNEHA, français et anglais. Choix au premier lancement, puis à tout moment avec l'icône globe en haut de chaque écran ; en AYNEHA, toute l'interface s'affiche de droite à gauche",
            "Clavier AYNEHA intégré, ou le clavier habituel du téléphone, au choix",
            "Messages privés chiffrés de bout en bout : seul le destinataire peut les lire",
            "Facteurs : un message pour une personne absente est fermé avec sa clé et transporté par les autres téléphones pendant 7 jours, sans qu'ils puissent le lire",
            "Salons de proximité : chaque salon a un nom et un code unique de 4 chiffres ; ses messages sont conservés de 3 à 90 jours selon le choix de son créateur ; 500 personnes au maximum",
            "Groupes privés sur invitation par code QR : messages chiffrés, 100 personnes au maximum, jamais effacés automatiquement ; messages, photos et vocaux sont transportés de téléphone en téléphone, pendant 7 jours, jusqu'aux membres hors de portée",
            "Comptage des membres des groupes et des salons par la méthode Tata-Set, propre à Margey",
            "Photos, réduites automatiquement pour partir plus vite, et messages vocaux (60 secondes, 30 secondes dans les salons)",
            "Alertes d'urgence horodatées et signées : maintenez le micro, parlez, relâchez, et l'alerte part après 5 secondes, avec possibilité d'annuler ; le message écrit est facultatif. Une alerte est publique : tous les téléphones proches qui ont Margey la reçoivent",
            "Les alertes et les messages écrits passent en premier, et Margey continue de transmettre quand l'écran est éteint",
            "Apprendre AYNEHA : la lettre et le mot du jour, l'alphabet, 1 275 mots en 29 thèmes épelés lettre par lettre, et trois quiz",
            "Ajout d'un contact par code QR, partage d'un message en image",
            "Partage de l'application de téléphone à téléphone, sans Internet",
            "Mises à jour depuis ayneha.org : tirez la liste des discussions vers le bas pour chercher une nouvelle version (seule utilisation d'Internet)",
        ],
        "etapes": [
            "Installez l'application, ouvrez-la et choisissez votre langue : AYNEHA, français ou anglais.",
            "Autorisez le Bluetooth et les appareils à proximité. Sur certains téléphones, Android demande aussi la localisation pour la recherche Bluetooth : Margey n'enregistre ni n'envoie jamais votre position.",
            "Ajoutez un contact en scannant son code QR, ou montrez-lui le vôtre.",
            "Pour un salon de proximité, entrez son nom et son code à 4 chiffres, ou touchez un salon de la liste.",
            "Gardez le Bluetooth activé : votre téléphone relaie les messages des autres et fait vivre le réseau.",
            "Pour la mise à jour : en haut de la liste des discussions, tirez vers le bas, puis touchez le bouton orange si une nouvelle version est proposée.",
        ],
        "compat": "Android 8 ou plus récent. Fonctionne sans connexion Internet ; le Bluetooth doit être activé. Internet sert uniquement à chercher une mise à jour.",
        "reglages": "Langue ; verrou par code à 4 chiffres ; effacement automatique des discussions privées ; effacement d'urgence ; thème clair, sombre ou automatique ; taille du texte.",
        "apk": "https://github.com/maigus223/ayneha-margey/releases/download/v1.2.0/AYNEHA-Margey-1.2.0.apk",
        "version": "1.2.0",
        "code": "https://github.com/maigus223/ayneha-margey",
        "depot": "maigus223/ayneha-margey",
    },
]
