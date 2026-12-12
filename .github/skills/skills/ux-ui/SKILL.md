---
name: ux-ui
description: Règles UX/UI de Vent-Velo (React, Leaflet, mobile d'abord, français). À utiliser pour tout travail sur l'interface, le style, les composants, la carte, les libellés ou l'accessibilité.
---
## Principes
- Mobile d'abord (constitution III) : concevoir à 375 px, puis élargir. Cibles tactiles ≥ 44 px.
- Un écran = un parcours : importer → choisir le jour → lire la recommandation → lire la carte. Une seule action principale visible à la fois.
- La carte est le héros : elle passe en premier sur mobile, aucun bloc ne la masque (trace, flèches, panneau météo restent lisibles).
- Réponse immédiate : chaque action donne un retour (chargement, succès, erreur) en français clair, sans jargon.

## UI
- Définir les couleurs, rayons, ombres et espacements en variables CSS (`:root` dans `src/index.css`) ; pas de valeurs en dur dupliquées.
- Échelle d'espacement 4/8/12/16/24 px ; une seule famille de police ; 2 niveaux de graisse.
- Cartes/blocs : fond blanc, bordure fine, rayon 12 px, ombre légère ; hiérarchie par la taille et le poids, pas par la couleur seule.
- Couleurs du vent fixes (`src/components/map/segmentStyles.ts`) : ne jamais les réutiliser pour autre chose.
- Contraste texte ≥ 4,5:1 ; ne jamais coder une information par la couleur seule (icône, motif ou texte en plus).
- Superpositions sur la carte : fond semi-opaque, `z-index` 500, pas de chevauchement à 375 px.

## Accessibilité
- Éléments natifs (`button`, `label`, `select`) ; focus visible conservé ; `aria-label` en français sur les zones sans texte.
- États annoncés (`role="status"` pour le chargement, `role="alert"` pour les erreurs).
- Respecter `prefers-reduced-motion` pour toute animation.

## Méthode
1. Lire le composant et `src/App.css` avant de modifier ; réutiliser les classes et variables existantes.
2. Changer le moins de fichiers possible ; pas de nouvelle dépendance UI sans besoin prouvé.
3. Vérifier à 375 px et à 1280 px, puis `npm run typecheck`, `npm run lint`, `npm test`.
4. Rapporter avant/après en une phrase par changement.
