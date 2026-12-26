# Questions d'essai de Tata

Chaque fichier contient des questions écrites comme les visiteurs les écrivent (fautes, abréviations,
sans accents) et la ou les pages où Tata doit trouver la réponse.
RIEN = Tata doit dire qu'elle n'a pas trouvé ; SALUT, MERCI, TATA, CHIFFRES = réponses particulières.

- fr.json : questions en français
- fr2.json : autres façons de demander, écrites séparément pour vérifier que Tata ne retient pas seulement les questions d'essai
- en.json : questions en anglais

Vérifier (site servi sur http://localhost:8765) : node _src/tata-tests/verifier.js fr
Après chaque correction de Tata, relancer les trois fichiers : une correction ne doit rien casser.
