---
name: calcul-vent
description: Règles de calcul du vent sur une trace GPX. À utiliser pour tout code lié au cap, au vent ou au score.
---
- La direction météo indique d'où vient le vent.
- vent_de_face = vitesse × cos(direction − cap), en degrés convertis en radians.
- Positif = face, négatif = dos.
- Pondérer chaque segment par sa longueur.
- Tester : face, dos, travers, passage 359° → 0°.