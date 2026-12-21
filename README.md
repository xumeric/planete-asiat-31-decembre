# planete-asiat-31-decembre

Logiciel de gestion de salle de Planète Asiat : plan 2D modifiable, réservations, événements. Premier usage : le réveillon du 31 décembre 2026.

| Fichier | Rôle |
|---|---|
| `index.html`, `app.css` | Page et styles (`#css-plan` sert aussi à l'impression) |
| `js/plan.js` | Géométrie en cm, plan de départ (57 tables, 284 places), dessin SVG |
| `js/donnees.js` | Sauvegarde automatique, annuler/rétablir, calculs d'occupation, propositions de tables |
| `js/exports.js` | Excel, PDF, image, import |
| `js/app.js` | Interface : attribution, éditeur, gestes, fiches |

La page est prévue pour claude.ai (`db` pour les données partagées, `downloads` pour les fichiers) ; ouverte ailleurs, elle montre le plan sans les réservations.

**Les noms et téléphones des clients restent dans la base de la page : ne jamais les ajouter à ce dépôt.**

Cadrage : `docs/superpowers/specs/2026-12-21-plan-de-salle-design.md`.
