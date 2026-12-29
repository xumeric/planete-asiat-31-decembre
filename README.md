# planete-asiat-31-decembre

Logiciel de gestion de salle de Planète Asiat : plan 2D modifiable, réservations, événements. Premier usage : le réveillon du 31 décembre 2026.

| Fichier | Rôle |
|---|---|
| `index.html`, `app.css` | Page et styles (`#css-plan` sert aussi à l'impression) |
| `js/plan.js` | Géométrie en cm, plan de départ (57 tables, 284 places), dessin SVG |
| `js/donnees.js` | Sauvegarde automatique, annuler/rétablir, calculs d'occupation, propositions de tables |
| `js/exports.js` | Excel, PDF, image, import |
| `js/tableau.js` | Vues « Tableau » (saisie directe) et « Cartes » (une carte par réservation) |
| `js/app.js` | Interface : attribution, éditeur, gestes, fiches |

La page est prévue pour claude.ai (`db` pour les données partagées, `downloads` pour les fichiers) ; ouverte ailleurs, elle montre le plan sans les réservations.

**Les noms et téléphones des clients restent dans la base de la page : ne jamais les ajouter à ce dépôt.**

Cadrage : `docs/superpowers/specs/2026-12-21-plan-de-salle-design.md`.

## Phase 5 : kit de modification

- Menu « Élément » en bibliothèque illustrée (`CATALOGUE` dans `js/plan.js`) : banquettes droites ou courbes, chaises, tabourets, buffets droits, ovales, ronds ou en arc (quart, demi-cercle, couronne), comptoirs, caisse, murs courbes, colonnes, portes, fenêtres, jardinières, plantes, écrans, textes libres.
- Forme « arc » (`f:'arc'`, ouverture `a` en degrés, épaisseur `e` en cm) : portion de couronne inscrite dans le cadre `w × h`, centrée en haut. Les chevauchements la découpent en petits rectangles (`pieces`).
- Tables : modèle de chaises (`ch` : cuir, `bois`, `tab`), et pour chaque grand côté chaises, banquette ou rien (`sa`, `sb` : `''`, `b`, `x`). L'ancienne forme `box` reste lue (deux banquettes).
- Matière ou couleur par objet (`m`), garniture des buffets (`d` : bacs, plats, vide).

## Phase 6 : fiche client et saisie des réservations

- Fiche client dans le panneau de droite : statut, particularités, table, personnes (dont enfants), heure, téléphone, acompte, remarque, date de prise de réservation.
- Formulaire de réservation : tables libres proposées selon le nombre de personnes, alerte si le nom ou le téléphone existe déjà, particularités en un geste (`TAGS` dans `js/donnees.js`), acompte, « Enregistrer et en ajouter une autre ».
- Nouveaux champs facultatifs d'une réservation : `enf`, `acompte`, `tags`, `cree`. Ils suivent l'export et l'import Excel.
- La fiche de réservation s'ouvre en panneau à côté du plan (et non par-dessus) : toucher une table l'ajoute ou la retire, les tables proposées sont en pointillé, la capacité est vérifiée en direct. Sur téléphone, l'écran est partagé : plan en haut, fiche en bas ; « Agrandir le plan pour choisir » réduit la fiche à une barre le temps du choix.

## Phase 7 : tableau et cartes

- Quatre boutons en haut : Plan, Tableau, Cartes, Modifier le plan. Liens directs `#plan`, `#tableau`, `#cartes`.
- Tableau : chaque case se modifie sur place et s'enregistre seule (Entrée et flèches pour changer de ligne, Échap pour annuler la saisie), tri par colonne, totaux, ligne verte en bas pour ajouter. Une saisie refusée reprend l'ancienne valeur. Les lignes ne bougent pas pendant la saisie.
- Cartes : une carte par réservation ; le numéro de ligne du tableau ouvre la même carte en grand.
- « Acompte » s'appelle désormais « Caution », comme sur les feuilles papier. Le champ reste `acompte` ; nouveau champ facultatif `paie` (`PAIES` dans `js/donnees.js`), exporté et importé.

**Coupure de réseau.** Les modifications faites hors ligne sont gardées sur l'appareil et repartent toutes seules au retour du réseau, même après un rechargement de la page. L'écoute en direct se rebranche seule après une coupure ou une sortie de veille ; un bandeau indique l'état « hors ligne » et le nombre de modifications en attente.
