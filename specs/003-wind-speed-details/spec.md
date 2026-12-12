# Feature Specification: Vitesse et rafales du vent au départ

**Feature Branch**: `feature/vitesse-vent`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "Afficher la vitesse du vent et les rafales en km/h, uniquement au point de départ, comme la météo."

## Clarifications

### Session 2026-12-12

- Q: Que faire du résumé moyen sur la boucle et du détail au clic par tronçon avec heure de passage ? → A: Les supprimer. Vitesse et rafales s'affichent uniquement au point de départ, à l'heure de départ de la recommandation.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Voir vitesse et rafales au départ (Priority: P1)

Le cycliste sélectionne une recommandation. L'indicateur du point de départ, déjà utilisé pour la
météo, affiche aussi la vitesse moyenne du vent et les rafales en km/h pour l'heure de départ.

**Why this priority**: Évaluer l'effort prévu au moment de partir.

**Independent Test**: Avec des prévisions connues (18 km/h, rafales 32 km/h), vérifier que les deux
valeurs sont affichées au départ, identifiables séparément, avec l'unité km/h.

**Acceptance Scenarios**:

1. **Given** une recommandation sélectionnée, **When** la carte s'affiche, **Then** le départ montre une
   vitesse moyenne et des rafales en km/h.
2. **Given** une autre recommandation (autre heure), **When** elle est sélectionnée, **Then** les valeurs
   sont celles de cette heure.
3. **Given** une vitesse ou des rafales indisponibles, **When** l'indicateur s'affiche, **Then** il
   signale l'absence de donnée sans valeur inventée.

## Requirements *(mandatory)*

- **FR-001**: Le système DOIT afficher au point de départ la vitesse moyenne du vent (km/h) et les rafales (km/h) à l'heure de départ de la recommandation.
- **FR-002**: Les deux valeurs DOIVENT être identifiables séparément (moyenne, rafales).
- **FR-003**: Les valeurs DOIVENT se mettre à jour au changement de recommandation ou de jour.
- **FR-004**: Une valeur absente DOIT être signalée comme indisponible, sans bloquer le reste.
- **FR-005**: Aucun détail par tronçon, heure de passage ni moyenne sur la boucle n'est affiché.

## Success Criteria *(mandatory)*

- **SC-001**: Le cycliste lit la vitesse et les rafales au départ en moins de 5 secondes.
- **SC-002**: 100 % des affichages montrent les deux valeurs ou un état indisponible explicite.

## Assumptions

- Même point, même requête et même heure que la météo au départ (spec 002-condition-meteo).
- Unités en km/h ; textes en français ; pas de backend.
