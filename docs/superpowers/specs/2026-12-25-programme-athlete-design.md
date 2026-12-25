# Programme Athlète : conception

Programme sur mesure de Nico, discuté et validé le 25/12/2026. Version lisible, avec chaque séance en tableau :
https://claude.ai/artifact/CoA6dGL7so5TEjC58w4vGC

- **But :** physique massif (dos en V, épaules, bras, cou, abdos) qui reste explosif, sous 85 kg.
- **Semaine :** six séances et un repos. Avec club : clubs + haut lourd (et footing facile), haut volume, jambes.
  Sans club : haut lourd, jambes, footing et abdos, haut volume, fractionné, bras.
- **Matériel :** haltères réglables, barres de traction et de dips, roulette. Version sans matériel et version salle.
- **Progression :** fourchette de répétitions, puis charge, puis consigne plus dure (`PE.suite`). Semaine 4 : une série de moins.

## Approches
1. « Créer mon programme » : pas de club, à refaire à chaque changement.
2. **Programme dédié dans le catalogue + « Ma situation change » (choisi).**
3. IA qui réécrit les séances : moins fiable, service en ligne en plus.

## Livraison
1. Haltères exacts (PR 45). 2. Programme Athlète (PR 46). 3. « Ma situation change » : club, coupures datées, nombre de séances, « Club annulé ».

## « Ma situation change »
- Dates notées à l'avance (`program.periodes`), la bascule se fait toute seule dans `PE.buildWeek`. Départ, cycles, charges et records ne bougent pas.
- Un changement de nombre de séances compte pour toute la semaine touchée ; les séances importantes restent, sans footing en plus.
- Coupure d'au moins 4 semaines : une semaine de repos (lundi à dimanche) proposée juste avant la reprise.
- Club annulé (`program.annules`) : footing facile, shadow et abdos, ou repos ; le reste de la semaine ne bouge pas.
