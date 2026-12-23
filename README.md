# Kpengla

Révision du théorique PPL(A), sous forme de vols de dix questions et d'examens blancs au format officiel. Projet personnel, sans serveur, utilisable hors ligne.

```
npm install
npm run dev       # développement
npm run quality   # typage et tests
npm run build && npm run preview
```

- `src/domain` : question, vol, examen, maîtrise, météo, carnet. TypeScript pur.
- `src/application` : enchaînement d'une séance de révision et port de stockage.
- `src/infrastructure` : banque de questions et stockage du navigateur.
- `src/ui` : écrans Svelte.

La progression vit dans le navigateur : elle ne se synchronise pas entre appareils.

Chaque question cite sa source. L'application ne remplace pas la documentation officielle en vigueur.
