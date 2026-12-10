# RepairWorkshop Lite

Mini-projet OFPPT M204/C12 — gestion d'un atelier de réparation électronique.
Application web de suivi des clients, appareils, réparations, devis et pièces.
Version pédagogique simplifiée de [RepairWorkshop](https://github.com/MOuhhaje/RepairWorkshop).

## État actuel
Démarrage de la conception. Aucun code applicatif, test exécuté ni déploiement à ce stade.

## Technologies prévues
React (JavaScript), Vite, Redux Toolkit, React Router v6, Bootstrap CSS, Axios, Laravel, Sanctum et MySQL. Vitest pour les tests frontend ; tests Laravel pour les règles serveur. Installation locale, sans Docker.

## Documentation
- [Conception simplifiée](docs/conception.md) — brouillon de travail à mettre en forme sur 3 à 6 pages.
- [Checklist du cahier des charges](docs/checklist.md).
- [Plan de réalisation](docs/plan.md).
- `design/` : logo réutilisé de la version originale.

## Installation (prévue, pas encore applicable)
Prérequis : Node.js, npm, PHP compatible avec la version de Laravel retenue, Composer, MySQL.
Le frontend sera dans `frontend/`, le backend dans `backend/`. Les commandes exactes seront ajoutées à l'initialisation.

## Comptes de test
À créer via un seeder de démonstration : gérant, technicien et client. Aucun mot de passe réel dans Git.

## Fonctionnalités réalisées
Aucune à ce stade ; conception initiale uniquement.

## Fonctionnalités non réalisées
Toutes les fonctionnalités applicatives restent à développer. Les fonctions avancées du dépôt original sont exclues du périmètre pédagogique (voir conception).

## Bugs connus
Pas de code exécutable à évaluer. Les bugs seront recensés après les tests.

## Captures d'écran
À ajouter après réalisation (3 minimum).

## Architecture
`frontend/src/{pages,components,store,hooks,assets}` ; backend Laravel standard (`app/Models`, `app/Http/Controllers`, `routes`, `database`, `tests`).

## Répartition du travail
À confirmer selon le binôme réel et les autorisations du formateur. Aucun travail fictif attribué.
