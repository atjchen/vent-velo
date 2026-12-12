# Quickstart: Conditions météo sur le parcours

## Prérequis

- `npm install`

## Validation automatisée

```bash
npm run typecheck
npm run lint
npm test
```

Attendu : aucun échec ; les nouveaux tests couvrent `classifyWeatherCode`, `pickWeatherAtHour`,
l'adaptateur `fetchStartWeather` (réponse valide, tableaux incohérents, erreur HTTP) et la légende.

## Validation manuelle

1. `npm run dev` puis ouvrir `http://localhost:5173/`.
2. Cliquer « Utiliser activity_25236642879.gpx » et choisir un jour futur.
3. Attendre les recommandations puis sélectionner la première.
   - **Attendu** : un indicateur au point de départ montre une icône (soleil, nuageux ou pluie) et une température en °C (US1).
4. Sélectionner une recommandation avec une autre heure de départ.
   - **Attendu** : l'indicateur est mis à jour selon l'heure (US2). Changer de jour met aussi à jour l'indicateur.
5. Couper le réseau puis changer de jour.
   - **Attendu** : « Météo indisponible » ; la carte et les flèches restent affichées.
6. Réduire la fenêtre à ~375 px.
   - **Attendu** : l'indicateur et la légende restent lisibles, la trace n'est pas masquée.
