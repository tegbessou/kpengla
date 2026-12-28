# Kpengla

Révision du théorique PPL(A), sous forme de vols de dix questions et d'examens blancs au format officiel. Projet personnel, sans serveur, utilisable hors ligne.

```
npm install
npm run dev       # développement
npm run quality   # typage et tests
npm run build && npm run preview
```

- `src/domain` : question, vol, examen, maîtrise, météo, carnet. TypeScript pur.
- `src/application` : enchaînement d'une séance de révision, de radio ou de calcul, ports de stockage et de voix.
- `src/infrastructure` : banque de questions, scénario radio, calculs en vol, stockage et voix du navigateur.
- `src/ui` : écrans Svelte.

L'entraînement radio joue un vol local au départ de LFLG. Les fréquences, les pistes et les points viennent de l'AIP du SIA en vigueur au 24 décembre 2026 (AD 2 et carte VAC de LFLG, ENR 2.2) et se mettent à jour à la main dans `src/infrastructure/radio`.

Les calculs en vol partent de chiffres publiés pour le DR400 (`src/infrastructure/aircraft.ts`), que le pilote peut corriger. Ils servent à s'entraîner, pas à préparer un vol. Le devis carburant suit une fiche d'aéroclub (`src/infrastructure/fuel`) : ses règles vont parfois au-delà de la réglementation.

La navigation vers Valence (`src/infrastructure/navigation`) enchaîne ces trois exercices et des décisions. Ses points, fréquences et espaces aériens viennent du même AIP. Le trajet n'est pas un modèle pour un vrai vol.

La progression vit dans le navigateur : elle ne se synchronise pas entre appareils.

Chaque question cite sa source. L'application ne remplace pas la documentation officielle en vigueur.
