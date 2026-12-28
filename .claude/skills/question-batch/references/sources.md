# Sources

Les textes extraits vivent dans `.sources/`, à la racine du dépôt et hors de Git. Si le dossier manque, le reconstruire depuis les liens de `src/infrastructure/officialDocuments.ts`.

| Fichier de `.sources/` | Document | Sujets |
|---|---|---|
| `programme.txt` | Programme officiel du théorique PPL | choix des sujets |
| `sera.txt` | SERA et suppléments français (FRA) | règles de l'air, radio, détresse, alcool |
| `reglement-1178-2011.txt` | Licences et aptitude médicale | FCL, MED |
| `reglement-965-2012.txt` | Exploitation non commerciale | NCO |
| `reglement-996-2010.txt` | Enquêtes sur les accidents | sécurité |
| `amc1-nco-op-125-royaume-uni.html` | Réserve finale, version britannique | carburant |
| `reglement-2017-373.txt` | Services de navigation aérienne | NOTAM (annexe VI, appendice 2), SNOWTAM, AIRMET (annexe V, appendice 5) |
| `oaci-doc-10066.txt` | PANS-AIM de l'OACI, en français | imprimé NOTAM |
| `oaci-annexe-3.txt` | Annexe 3 de l'OACI | messages météo |
| `oaci-annexe-4.txt` | Annexe 4 de l'OACI, en français | carte au 1/500 000 |
| `sia-recueil-cartographique.txt` | Recueil de critères cartographiques du SIA, 2022 | cartes VAC |
| `sia-aic-a-04-19.pdf` | Circulaire du SIA de 2019, page 2 en image | symboles de la carte au 1/500 000 |
| `sia-aic-a-06-25.txt` | Circulaire du SIA de juin 2025 | nouveaux symboles des cartes VAC |
| `sia-vac-lflg.pdf` | Carte VAC de LFLG, AIP du 24 décembre 2026 | entraînement radio |
| `sia-ad-2-lflg.html` | AIP, AD 2 LFLG, même date | indicatifs radio, RMZ, consignes de départ |
| `sia-vac-lflu.pdf`, `sia-ad-2-lflu.html` | Carte VAC et AD 2 de Valence, même date | navigation vers Valence |
| `sia-vac-lfls.pdf`, `sia-ad-2-lfls.html` | Carte VAC et AD 2 de Grenoble Alpes-Isère, même date | CTR, points, déroutement |
| `sia-enr-2-1.html`, `sia-enr-5-1.html` | AIP, ENR 2.1 et ENR 5.1, même date | TMA de Lyon, zone P 14 |
| `sia-enr-2-2.html` | AIP, ENR 2.2, même date | SIV Lyon, fréquences |
| `meteo-france-guide-2024.txt` | Guide aviation de Météo-France | METAR, TAF, TEMSI |
| `faa-weather-handbook.txt` | Aviation Weather Handbook | météorologie |
| `faa-pilots-handbook.txt` | Pilot's Handbook of Aeronautical Knowledge | aérodynamique, moteur, instruments, facteurs humains, navigation |
| `faa-flying-handbook-chN.txt` | Airplane Flying Handbook, chap. 2, 3, 4, 5, 9, 17, 18 | visite prévol, décrochage et vrille, approche, urgences |
| `faa-airframe-handbook.txt` | Aviation Maintenance Technician Handbook, Airframe, chap. 1 à 13, début du 14 | gouvernes, batterie, capteurs |
| `faa-instrument-flying-handbook.txt` | Instrument Flying Handbook | radioaltimètre, instruments, radionavigation |
| `faa-brochure-*.txt` | FAA, brochures médicales | audition, rythmes biologiques |
| `faa-instructors-handbook.txt` | Aviation Instructor’s Handbook | mémoire, communication |
| `faa-aim-*.html` | Aeronautical Information Manual, 1-1, 4-5, 8-1 | radionavigation, surveillance, médecine |
| `faa-safo-09013.txt` | Feu de batterie au lithium | feu |
| `inrs-ed-6054.txt` | Extincteurs | feu |
| `cessna-172rg-*.html` | Manuel de vol, feux et atterrissage forcé | urgences |
| `faa-airframe-handbook-vol2-flowmeters.txt` | Airframe Handbook, vol. 2, p. 14-40 à 14-42 | débitmètre |
| `faa-powerplant-handbook-ch9.txt` | Powerplant Handbook, chap. 9 | détection d'incendie |
| `faa-ac-60-22-part1.txt` | FAA, AC 60-22 | personnalité, attitudes |
| `us-navy-aerodynamics.txt` | US Navy, Fundamentals of Aerodynamics | lignes de courant, aile infinie |
| `nasa-tp-2932-pluie.txt` | NASA TP-2932 | pluie sur l'aile |
| `essa-altimeters.txt` | US Weather Bureau, Altimeters | altimètre et relief |
| `stull-ch13-cyclones.txt` | Stull, Practical Meteorology, chap. 13 | dépressions |
| `erau-warm-cold-core.txt` | Embry-Riddle, Warm vs. Cold Core | centres de pression en altitude |
| `cours-humidite-tpub.txt` | Cours de météorologie, tpub.com | rapport de mélange |
| `msd-systeme-nerveux*.txt` | Manuel MSD, en français | système nerveux |
| `uk-caa-gastroenteritis.txt` | UK CAA | hygiène alimentaire |
| `usgs-map-projections.txt` | Projections cartographiques | cartes |

Dans les fichiers issus d'un PDF, `@@PAGE n` donne la page **du PDF**. La page imprimée peut différer : pour le guide de Météo-France, page imprimée = page du PDF moins 2. La banque cite la page imprimée.

## Ajouter un document

Extraire un PDF, avec `pypdf` installé dans un environnement virtuel hors du dépôt :

```
python .claude/skills/question-batch/scripts/extract_pdf.py document.pdf .sources/nom.txt
```

Compléter ensuite ce tableau.

Le site de l'EASA renvoie une page anti-robot à la place de ses PDF. Ne pas la contourner : demander à l'utilisateur de télécharger le fichier, ou citer une autre source officielle et dire laquelle.
