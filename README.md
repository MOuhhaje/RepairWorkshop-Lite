# RepairWorkshop Lite

Mini-projet OFPPT M204/C12 — gestion d'un atelier de réparation électronique.
Application web de suivi des clients, appareils, réparations, devis et pièces.
Version pédagogique simplifiée de [RepairWorkshop](https://github.com/MOuhhaje/RepairWorkshop).

## État actuel
Conception et initialisation du code réalisées. L'API de santé et l'écran de connexion technique sont implémentés mais non exécutés. Authentification métier, CRUD, tests exécutés et déploiement restent à faire.

## Technologies retenues
React (JavaScript), Vite, Redux Toolkit, React Router v6, Bootstrap CSS, Axios, Laravel, Sanctum et MySQL. Vitest pour les tests frontend ; tests Laravel pour les règles serveur. Installation locale, sans Docker.

## Documentation
- [Conception simplifiée](docs/conception.md) — brouillon de travail à mettre en forme sur 3 à 6 pages.
- [Checklist du cahier des charges](docs/checklist.md).
- [Plan de réalisation](docs/plan.md).
- `design/` : logo réutilisé de la version originale.

## Installation

Prérequis : Node.js 20.19+ ou 22.12+, npm, PHP 8.3+ (avec PDO MySQL et extensions Laravel), Composer 2, MySQL. Laravel 13, React 19, Vite 7, Router v6.

```bash
git clone https://github.com/MOuhhaje/RepairWorkshop-Lite.git
cd RepairWorkshop-Lite/backend
composer install
cp .env.example .env
php artisan key:generate
```

Créer une base MySQL vide nommée `repairworkshop_lite` et renseigner les identifiants locaux dans `backend/.env`.

```sql
CREATE DATABASE repairworkshop_lite CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

```bash
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
```

Dans un second terminal, depuis la racine du dépôt :

```bash
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:5173 (utiliser localhost, pas 127.0.0.1, côté navigateur). Vite transmet /api et /sanctum à Laravel ; le serveur Laravel doit rester actif. Le bouton de vérification permet de réessayer après un arrêt du serveur.

### Tests

Backend : `php artisan test` depuis backend. Frontend : `npm test` et `npm run build` depuis frontend. Un test HTTP et trois tests du reducer de santé sont écrits, non exécutés. Après installation, conserver composer.lock et package-lock.json dans Git.

L'environnement de travail n'a pas accès aux registres de dépendances ; les commandes ci-dessus restent à valider sur une machine connectée. La configuration de production (routage SPA F5, proxy et HTTPS) sera traitée au déploiement.

## Comptes de test
À créer via un seeder de démonstration : gérant, technicien et client. Aucun mot de passe réel dans Git.

## Fonctionnalités réalisées
Scaffold Laravel standard, endpoint GET /api/health, projet React/Vite, Bootstrap et logo, Redux Provider/store et thunk avec trois états, écran de vérification API avec erreur et réessai, route d'accueil et 404. Non validés par exécution.

## Fonctionnalités non réalisées
Authentification réelle, rôles, CRUD, règles métier, dashboard, filtres, hooks réutilisables et déploiement restent à développer. Les fonctions avancées du dépôt original sont exclues du périmètre pédagogique (voir conception).

## Bugs connus
Aucun bug d'exécution confirmé ; installation, build et tests non vérifiés. Le backend reprend le squelette Laravel 13 avec configuration minimale ; les fichiers de verrouillage ne sont pas encore générés.

## Captures d'écran
À ajouter après réalisation (3 minimum).

## Architecture
`frontend/src/{pages,components,store,hooks,assets}` ; backend Laravel standard (`app/Models`, `app/Http/Controllers`, `routes`, `database`, `tests`).

## Répartition du travail
À confirmer selon le binôme réel et les autorisations du formateur. Aucun travail fictif attribué.
