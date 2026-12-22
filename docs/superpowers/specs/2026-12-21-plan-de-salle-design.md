# Plan de salle du 31 décembre : cadrage

**But.** L'équipe du restaurant place elle-même les groupes du réveillon : plan de la salle, liste façon Excel à côté, ajout, recherche. La liste va encore grossir d'ici le 31.

**Décidé avec le restaurant**
- Outil interne : le personnel choisit les tables, pas les clients.
- Le plan est l'élément central ; il reprend le plan Canva « Plan resto ».
- Liste à côté du plan, ajout, recherche, Excel.

**Choix de réalisation (à corriger si besoin)**
- Un seul service, table occupée toute la soirée.
- Une page web unique, données partagées en direct entre appareils.
- Aucun placement automatique : les tables adaptées sont seulement mises en évidence.
- Un groupe peut prendre plusieurs tables ; une table peut être partagée après confirmation.
- Dépassement de places : alerte (« prévoir n chaises »), jamais de blocage.
- Plan modifiable (déplacer, ajouter, supprimer, renuméroter, changer les places).
- Tables sans numéro sur le plan Canva : 14, 19 et 20, déduits de la suite des numéros.
- Places = chaises dessinées sur le plan Canva.
- Les noms des clients restent dans la base de la page, jamais dans ce dépôt.

**Approches**
1. Page web avec base partagée (retenue) : plan et liste liés, plusieurs appareils.
2. Excel seul : pas de vrai plan, double saisie.
3. Continuer dans Canva : beau plan, mais ni recherche, ni comptage, ni alerte.

**Hors périmètre.** Réservation en ligne, paiement, 3D, deux services.

## Phase 2 : logiciel de gestion de salle

**Demandé.** Plan technique 2D plus serré, éditeur complet (déplacer, dupliquer, assembler, aligner, éléments fixes, annuler/rétablir), réservations par ordre d'arrivée, anti double réservation, interface professionnelle, export, impression, réutilisation pour d'autres événements.

**Remplace la phase 1 sur ces points**
- Double réservation bloquée. On peut prendre la table : l'ancien groupe repasse « à placer ».
- Capacité insuffisante : signalée, puis attribution possible (chaises ajoutées).
- Propositions de tables en un clic, toujours validées par une personne.

**Choix**
- Cotes en cm, estimées d'après le schéma ; à corriger avec les photos et des mesures.
- Le plan enregistré est une liste d'écarts par rapport au plan de départ (`plans/{événement}`).
- Un nouvel événement copie le plan en cours et part d'une liste vide.
- Tables assemblées : déplacées et attribuées comme un bloc, remises à leur place quand on les sépare.
- Impression : par le PDF A4 (plan et liste).

## Phase 3 : retours du restaurant

- Le restaurant renumérote lui-même : outil « Numéroter » (toucher les tables dans l'ordre, échange si le numéro est pris).
- Pendant l'attribution, les tables occupées restent lisibles (nom agrandi en vue éloignée, bulle au survol).
- Rendu plus réaliste : chaises à dossier, ombres, sol carrelé, mobilier ton bois, buffet garni. Couleurs à ajuster sur photos.
- Filtres « Tél. à vérifier » et « Pas arrivés », compte à rebours avant l'événement.

## Phase 4 : photos et vidéos de la salle

- Matières reprises des photos : sol cuivré moucheté, tables en marbre blanc, chaises noires, banquettes bordeaux, buffets en granit noir, colonnes en mosaïque dorée.
- Les séparations entre tables sont des jardinières (nouveau type d'élément), plus des cloisons.
- Le buffet unique du schéma devient trois îlots ovales, une colonne traversant le plus grand. Emplacements estimés, à ajuster sur place.
- Les plaques murales lisibles (49, 53, 54) confirment la numérotation des grandes tables.
- Les photos ne sont ni dans ce dépôt ni dans la page.

## Phase 5 : kit de modification

Demande : pouvoir refaire soi-même la vraie salle (banquettes, chaises, buffets en arc ou ronds).

- Bibliothèque d'éléments illustrée par famille, chaque vignette étant le vrai dessin du plan.
- Forme en arc réglable (taille du cercle, ouverture, épaisseur) pour buffets, comptoirs, banquettes, cloisons, jardinières.
- Par table : modèle de chaises, et chaises, banquette ou mur sur chaque grand côté ; couleur des banquettes.
- Par objet : matière, garniture des buffets, sens du dossier des banquettes courbes.
- Le plan de départ et les identifiants des tables ne changent pas ; les nouveaux réglages sont des champs facultatifs.
