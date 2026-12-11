# Feature Specification: Optimisation GPX selon le vent

**Feature Branch**: `001-gpx-wind-route`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "Un cycliste importe une boucle GPX et choisit un jour. L'application propose le sens et l'heure de départ qui donnent le vent de face au début et de dos au retour, et affiche la trace colorée sur une carte."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Importer une boucle et choisir le jour (Priority: P1)

Un cycliste importe un fichier GPX contenant une boucle, sélectionne un jour futur pour sa sortie,
et obtient immédiatement une représentation claire de la boucle sur une carte.

**Why this priority**: L'import et la sélection du jour constituent le point d'entrée indispensable
de toutes les recommandations.

**Independent Test**: Peut être testé en important une boucle valide, en sélectionnant une date
future et en vérifiant que la trace complète est affichée sur la carte.

**Acceptance Scenarios**:

1. **Given** un cycliste sur l'écran d'accueil, **When** il importe un fichier GPX de boucle valide,
   **Then** l'application affiche le nom ou l'identifiant du fichier et la trace complète.
2. **Given** une boucle importée, **When** le cycliste choisit un jour, **Then** l'application prépare
   une recommandation pour ce jour.
3. **Given** un fichier non valide ou non conforme à une boucle, **When** le cycliste tente de l'importer,
   **Then** l'application explique clairement pourquoi le fichier ne peut pas être utilisé.

---

### User Story 2 - Obtenir un sens de départ et une heure optimaux (Priority: P1)

Le cycliste consulte une recommandation qui indique le sens de parcours et l'heure de départ pour
rencontrer principalement le vent de face pendant la première moitié de la boucle puis le vent de dos
pendant le retour.

**Why this priority**: Cette recommandation est la valeur principale demandée par la fonctionnalité.

**Independent Test**: Peut être testé avec une boucle et des prévisions vent connues en vérifiant que
la recommandation choisie privilégie le vent contraire au départ puis favorable au retour.

**Acceptance Scenarios**:

1. **Given** une boucle importée et un jour sélectionné, **When** l'application analyse les directions
   de vent disponibles, **Then** elle propose au moins un sens de parcours et une heure de départ.
2. **Given** plusieurs heures possibles, **When** l'utilisateur compare les options, **Then** chaque
   option indique clairement son bénéfice attendu sur le vent de face et le vent de dos.
3. **Given** aucun horaire qui offre nettement un vent favorable, **When** l'application produit une
   recommandation, **Then** elle présente l'option la moins défavorable et indique cette limite.

---

### User Story 3 - Lire la trace colorée sur la carte (Priority: P2)

Le cycliste voit la boucle segmentée avec des couleurs indiquant les conditions de vent attendues
le long du parcours, afin de comprendre rapidement les zones de vent contraire, favorable ou neutre.

**Why this priority**: La visualisation rend la recommandation compréhensible et vérifiable.

**Independent Test**: Peut être testé avec une trace connue en vérifiant qu'un segment face au vent,
un segment portant et un segment neutre reçoivent des indications distinctes et une légende accessible.

**Acceptance Scenarios**:

1. **Given** une recommandation sélectionnée, **When** la trace est affichée, **Then** chaque segment
   principal porte une indication de couleur correspondant à la condition de vent prévue.
2. **Given** la trace colorée, **When** le cycliste consulte la légende, **Then** les significations
   vent de face, vent favorable et vent neutre ou transversal sont explicites.
3. **Given** un parcours où les conditions varient fortement, **When** la trace est affichée,
   **Then** les variations sont visibles sans masquer le tracé de la boucle.

---

### Edge Cases

- La boucle GPX contient moins de points que nécessaire pour calculer des segments fiables.
- Le fichier GPX est illisible, incomplet, sans coordonnées ou contient plusieurs traces.
- La boucle est ouverte alors que l'utilisateur attend une boucle fermée.
- Les coordonnées GPX dépassent les limites géographiques prises en charge.
- Les prévisions ne couvrent pas toute la journée choisie.
- Plusieurs heures offrent une qualité équivalente ou aucune heure n'offre un avantage notable.
- Le vent est faible, transversal ou change fortement sur une même section.
- L'utilisateur change de jour ou importe une nouvelle boucle après une recommandation existante.
- Les données nécessaires à la recommandation sont indisponibles ou obsolètes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST allow the cyclist to select and import a GPX file from the browser.
- **FR-002**: The system MUST validate that the imported GPX contains usable geographic coordinates
  and represents a loop.
- **FR-003**: The system MUST let the cyclist select a day for which a wind recommendation is generated.
- **FR-004**: The system MUST calculate the effective wind direction relative to the cyclist's direction
  for multiple departure hours.
- **FR-005**: The system MUST compare both directions of the loop and propose the direction that gives
  predominantly headwind in the first half and tailwind on the return.
- **FR-006**: The system MUST propose at least one recommended departure hour and state the expected
  headwind-tailwind benefit for that option.
- **FR-007**: The system MUST present several viable departure options when available and rank them
  from the most favorable to the least favorable.
- **FR-008**: The system MUST clearly indicate when no departure hour provides a meaningful
  headwind-to-tailwind advantage.
- **FR-009**: The system MUST display the imported loop on a map and retain the route's geographic shape.
- **FR-010**: The system MUST display route segments with distinct, accessible visual indications for
  headwind, tailwind and neutral or crosswind conditions.
- **FR-011**: The system MUST provide a legend or equivalent explanatory text for route segment colors.
- **FR-012**: The system MUST allow the cyclist to change the selected day or import a replacement loop
  and regenerate the recommendation.
- **FR-013**: The system MUST preserve the loop and selected day when the cyclist rotates or changes
  the viewport of a mobile device.
- **FR-014**: The system MUST use an hourly time granularity for recommendation options unless a more
  relevant granularity is available from the wind data.
- **FR-015**: The system MUST explain loading, unavailable data and invalid GPX input in concise,
  recoverable messages.

### Key Entities *(include if feature involves data)*

- **GPX Loop**: An imported closed route with an ordered sequence of geographic points, distance and
  the starting point of the loop.
- **Route Direction**: One of the two traversal directions for the loop, including the order of route
  segments in forward or reverse movement.
- **Wind Condition**: Predicted wind direction and speed for a route position and departure time.
- **Departure Recommendation**: A route direction, proposed departure hour and a readable wind benefit
  assessment.
- **Route Segment**: A portion of the loop with an associated wind condition and visual category.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 95% of valid, closed GPX loops can be imported and displayed within 10 seconds
  on a mobile device.
- **SC-002**: At least 90% of test participants can identify the recommended direction and departure
  hour on their first attempt without assistance.
- **SC-003**: For representative test loops, 90% of recommendations place headwind conditions in the
  outward portion and tailwind conditions in the return portion when such timing exists.
- **SC-004**: Invalid GPX files or unavailable recommendation data produce a clear explanation within
  5 seconds, and the cyclist can retry or replace the input.
- **SC-005**: At least 95% of route segment colors pass a visible distinction check in normal and
  high-contrast viewing conditions.
- **SC-006**: Cyclists can complete import, day selection and recommendation review within 2 minutes
  on their first use.

## Assumptions

- The input is an exported GPX 1.1 loop or a compatible GPX file containing an ordered closed route.
- "Headwind at the beginning and tailwind on the return" means favorable conditions primarily in the
  first and second halves respectively, not a guarantee of wind-free or perfectly directional conditions.
- The application is frontend-only in v1 and does not require user accounts or server-side storage.
- The selected day is presented with hourly departure choices and depends on the availability of wind
  forecast data for that day.
- A loop is closed when its first and last usable geographic points fall within an accepted local
  tolerance; exact start/end equality is not required.
- The route remains local to the user session; no cloud import or synchronization is assumed.
- Neutral, crosswind and weak-wind cases are represented separately from clear headwind or tailwind
  conditions.

