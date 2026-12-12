# Research: Conditions météo sur le parcours

## Source des données

- **Decision**: Open-Meteo `GET /v1/forecast` avec `hourly=temperature_2m,weather_code`.
- **Rationale**: même service et même fuseau (`timezone=auto`) que le vent : les chaînes `time` sont identiques
  à `DepartureRecommendation.departureHour`, donc correspondance directe par égalité. Aucune clé, appel direct
  depuis le navigateur (principe IV).
- **Alternatives**: autre fournisseur météo (nouvelle dépendance, rejeté) ; élargir la requête vent existante avec un
  point de plus (couple deux flux indépendants, une erreur météo bloquerait le vent, rejeté).

## Classification du ciel

- **Decision**: codes WMO `weather_code` → `sun` (0, 1), `cloud` (2, 3, 45, 48), `rain` (51–67, 71–77, 80–86, 95–99).
  Tout code inconnu → pas de donnée.
- **Rationale**: règle simple et testable ; les précipitations (bruine, neige, averses, orage) sont rangées dans
  « pluie » conformément au cas limite de la spec ; « peu nuageux » (1) reste « soleil », « partiellement nuageux » (2) devient « nuageux ».
- **Alternatives**: seuil sur `cloud_cover` (second paramètre, plus de réglages inutiles pour v1, rejeté).

## Heure utilisée

- **Decision**: valeur horaire dont `time` égale `departureHour` de la recommandation sélectionnée, au premier point de la trace.
- **Rationale**: clarification de la spec : un seul point au départ, pas de vitesse ni d'heure de passage.
- **Alternatives**: interpolation entre deux heures (précision inutile pour un indicateur à trois catégories).

## Point de départ

- **Decision**: `loop.points[0]`, quel que soit le sens choisi.
- **Rationale**: la boucle est fermée (départ ≈ arrivée) ; le sens inverse ne déplace pas le départ.

## Affichage

- **Decision**: marqueur Leaflet `divIcon` au départ (emoji ☀️ / ☁️ / 🌧️ + « 12 °C »), `title`/`aria-label` textuel, légende sous la carte.
- **Rationale**: aucun asset ni dépendance ; ne masque pas la trace (décalé au-dessus du point, non interactif).
- **Alternatives**: panneau texte seul (ne répond pas à « sur le parcours ») ; icônes SVG (assets en plus).

## Gestion d'erreur

- **Decision**: l'échec de la requête météo met `startWeather` à « indisponible » et affiche « Météo indisponible » sans toucher au message d'erreur du vent.
- **Rationale**: FR-008 : ne jamais bloquer le reste.
