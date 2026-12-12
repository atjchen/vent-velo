# Feature Specification: Conditions météo sur le parcours

**Feature Branch**: `feature-condition-meteo`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "je veux afficher la température, soleil vs nuageux vs pluie. sur le parcours"

## Clarifications

### Session 2026-12-12

- Q: Comment estimer l'heure de passage à chaque point ? → A: Vitesse moyenne constante (25 km/h par défaut), modifiable. (Remplacée par la réponse suivante : plus de point le long du parcours.)
- Q: À quelle distance espacer les points météo ? → A: Un seul point suffit, au point de départ. Météo à l'heure de départ ; la vitesse et les heures de passage sont retirées.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Voir la météo au point de départ (Priority: P1)

Un cycliste a importé sa boucle, choisi un jour et sélectionné une recommandation de départ. Sur la
carte, un indicateur placé au point de départ affiche la température et la condition du ciel
(soleil, nuageux ou pluie) prévues à l'heure de départ recommandée.

**Why this priority**: C'est la valeur demandée : savoir à quoi ressemblera la sortie au moment de
partir, en plus du vent.

**Independent Test**: Importer une boucle, choisir un jour avec des prévisions connues, sélectionner
une recommandation, puis vérifier que l'indicateur au départ affiche la température attendue et l'une
des trois conditions.

**Acceptance Scenarios**:

1. **Given** une boucle importée, un jour choisi et une recommandation sélectionnée, **When** la carte
   s'affiche, **Then** un indicateur au point de départ montre une température en °C et une condition
   (soleil, nuageux ou pluie).
2. **Given** l'indicateur affiché, **When** le cycliste le regarde, **Then** la condition est
   reconnaissable sans lire de texte (icône) et la température est lisible.

---

### User Story 2 - Météo cohérente avec l'heure de départ (Priority: P1)

Quand le cycliste change de recommandation (autre heure de départ) ou de jour, l'indicateur reflète la
prévision de l'heure de départ correspondante.

**Why this priority**: Une météo qui ne suit pas l'heure choisie serait trompeuse et rendrait la
comparaison des recommandations inutile.

**Independent Test**: Avec des prévisions connues qui changent d'une heure à l'autre, sélectionner
deux recommandations d'heures différentes et vérifier que l'indicateur change en conséquence.

**Acceptance Scenarios**:

1. **Given** deux recommandations avec des heures de départ différentes, **When** le cycliste passe de
   l'une à l'autre, **Then** la température et la condition affichées sont mises à jour pour l'heure
   de départ correspondante.
2. **Given** un changement de jour, **When** les prévisions du nouveau jour sont chargées, **Then**
   l'indicateur affiche la prévision du nouveau jour.

---

### Edge Cases

- La prévision météo (température ou ciel) est indisponible au point de départ : l'indicateur signale
  l'absence de donnée ; le reste de l'affichage (vent, carte) reste utilisable.
- Une condition intermédiaire (bruine, brouillard, orage, neige) est prévue : elle est classée dans la
  catégorie la plus proche parmi soleil, nuageux ou pluie.
- Température négative ou très élevée : la valeur reste affichée correctement en °C.
- Le cycliste change de jour pendant le chargement : seules les données du jour choisi en dernier
  sont affichées.
- Aller-retour sur le même chemin : l'indicateur de départ ne masque ni la trace ni les flèches de
  sens.
- Sens inverse sélectionné : le point de départ de la boucle reste le même, l'indicateur ne change de
  position que si le départ change.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Le système DOIT afficher sur la carte, au point de départ de la boucle, un indicateur
  unique de météo.
- **FR-002**: L'indicateur DOIT montrer la température prévue en degrés Celsius.
- **FR-003**: L'indicateur DOIT montrer la condition du ciel parmi trois catégories : soleil, nuageux,
  pluie.
- **FR-004**: Le système DOIT classer toute condition prévue dans l'une de ces trois catégories.
- **FR-005**: Le système DOIT utiliser la prévision de la zone du point de départ à l'heure de départ
  de la recommandation sélectionnée.
- **FR-006**: Le système DOIT mettre à jour l'indicateur quand le cycliste change de jour ou de
  recommandation.
- **FR-007**: Le système DOIT rendre la condition reconnaissable sans texte (icône distincte pour
  chaque catégorie) et fournir un équivalent textuel accessible.
- **FR-008**: Le système DOIT signaler visiblement l'absence de donnée météo sans bloquer le reste de
  l'affichage.
- **FR-009**: Le système DOIT conserver la visibilité de la trace colorée du vent et des flèches de
  sens lorsque l'indicateur est affiché.
- **FR-010**: Le système DOIT rester utilisable sur mobile : indicateur lisible et ne masquant pas la
  trace.
- **FR-011**: Le système DOIT inclure une légende expliquant les trois conditions.

### Key Entities *(include if feature involves data)*

- **Condition météo au départ**: la température (°C) et la catégorie de ciel (soleil, nuageux, pluie)
  prévues au point de départ pour l'heure de départ de la recommandation.
- **Recommandation de départ**: existante ; fournit l'heure de départ utilisée pour choisir la
  prévision.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Après la sélection d'une recommandation, un cycliste identifie la condition du ciel et
  la température au départ en moins de 5 secondes.
- **SC-002**: 100 % des affichages présentent soit une température et une des trois conditions, soit
  un indicateur explicite d'absence de donnée.
- **SC-003**: Le changement de recommandation met à jour l'indicateur en moins de 1 seconde pour
  l'utilisateur.
- **SC-004**: Au moins 90 % des testeurs repèrent correctement s'il pleut au départ à partir de la
  carte, sans explication préalable.
- **SC-005**: La trace de vent et les flèches de sens restent visibles sur 100 % des écrans testés
  (mobile et bureau) lorsque l'indicateur est affiché.

## Assumptions

- La météo affichée concerne la recommandation sélectionnée et le jour choisi ; il n'y a pas de
  comparaison météo entre recommandations dans cette version.
- Un seul point météo, au départ : la météo au reste du parcours et l'heure de passage ne sont pas
  prises en compte.
- Les prévisions viennent du même service de prévisions que le vent ; aucun nouveau service
  externe n'est ajouté.
- Les unités sont le degré Celsius ; les textes sont en français, comme le reste de l'application.
- Le périmètre se limite à la température et à trois conditions du ciel ; pas de pourcentage de
  pluie, d'humidité, de ressenti ni d'alertes dans cette version.
- Conformément à la constitution, tout reste côté navigateur, sans nouveau backend.
