# RepairWorkshop Lite

Mini-projet OFPPT M204/C12 — gestion d'un atelier de réparation électronique.
Application web de suivi des clients, appareils, réparations, devis et pièces.
Version pédagogique simplifiée de [RepairWorkshop](https://github.com/MOuhhaje/RepairWorkshop).

## État actuel
Conception, initialisation et authentification validées localement par le développeur (7 tests backend, 6 tests frontend et connexion des trois rôles). Phase 4 : gestion des clients, appareils et pièces implémentée, nouveaux tests à exécuter.

## Technologies retenues
React (JavaScript), Vite, Redux Toolkit, React Router v6, Bootstrap CSS, Axios, Laravel, Sanctum et MySQL. Vitest pour les tests frontend ; tests Laravel pour les règles serveur. Installation locale, sans Docker.

## Documentation
- [Conception simplifiée](docs/conception.md) — brouillon de travail à mettre en forme sur 3 à 6 pages.
- [Checklist du cahier des charges](docs/checklist.md).
- [Plan de réalisation](docs/plan.md).
- `design/` : logo réutilisé de la version originale.

## Installation

Prérequis : Node.js 20.19+ ou 22.12+, npm, PHP 8.3+ (avec PDO MySQL, PDO SQLite pour les tests et extensions Laravel), Composer 2, MySQL. Laravel 13, React 19, Vite 7, Router v6.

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

Ouvrir http://localhost:5173 (utiliser localhost, pas 127.0.0.1, côté navigateur). Vite transmet /api et /sanctum à Laravel ; le serveur Laravel doit rester actif. Pour créer les comptes fictifs, lancer `php artisan db:seed` après les migrations. Le formulaire de connexion utilise les cookies de session Sanctum et CSRF.

### Tests

Backend : `php artisan test` depuis backend. Frontend : `npm test` et `npm run build` depuis frontend. 16 tests backend (7 précédents + 9 de gestion) et 12 tests frontend (6 précédents + 6 de gestion) sont écrits. Les 13 tests précédents ont été confirmés localement par le développeur ; les 15 nouveaux tests restent à exécuter. SQLite en mémoire pour les tests backend, MySQL pour l'application. Après installation, conserver composer.lock et package-lock.json dans Git.

L'environnement de travail n'a pas accès aux registres de dépendances ; les commandes ci-dessus restent à valider sur une machine connectée. La configuration de production (routage SPA F5, proxy et HTTPS) sera traitée au déploiement.

## Comptes de test
Comptes fictifs créés par `php artisan db:seed` uniquement en environnement local/testing :

| E-mail | Rôle |
|---|---|
| gerant@repairworkshop.test | Gérant |
| technicien@repairworkshop.test | Technicien |
| client@repairworkshop.test | Client |

Mot de passe de démonstration commun : `DemoPassword2026!`. Ne jamais utiliser ces comptes en production.

## Fonctionnalités réalisées
Scaffold Laravel standard, endpoint GET /api/health, projet React/Vite, Bootstrap et logo, Redux Provider/store et thunk avec trois états, écran de vérification API avec erreur et réessai, route d'accueil et 404. Authentification par session, middleware de rôle, seeder fictif, formulaire de connexion et routes protégées validés localement. Gestion des clients (liste, création, consultation API, modification), appareils et pièces (CRUD complet), recherche locale, formulaires Bootstrap, états de chargement/erreur/vide/rempli, confirmation de suppression et Redux ajoutés. Routes gérant : /clients, /devices, /parts. Le mot de passe initial du client reste hors Redux ; la création utilise Axios puis recharge la liste par thunk.

## Fonctionnalités non réalisées
Réparations, devis, paiements, règles métier associées, dashboard calculé, filtres combinés dans l'URL, second hook et déploiement restent à développer. Les écrans dashboard et réparations restent provisoires. Les contraintes de suppression liées aux futurs dossiers/devis seront validées après création de leurs tables. Les fonctions avancées du dépôt original sont exclues du périmètre pédagogique (voir conception).

## Bugs connus
React Router v6 conservé pour respecter le cahier des charges ; audit npm local signale encore deux vulnérabilités liées au routeur. Développement local uniquement avec données fictives ; pas de déploiement public avant résolution. Nouvelles migrations, tests et écrans de gestion non encore vérifiés à l'exécution. Les fichiers de verrouillage locaux doivent être synchronisés si nécessaire.

## Captures d'écran
À ajouter après réalisation (3 minimum).

## Architecture
`frontend/src/{pages,components,store,hooks,assets}` ; backend Laravel standard (`app/Models`, `app/Http/Controllers`, `routes`, `database`, `tests`).

## Répartition du travail
À confirmer selon le binôme réel et les autorisations du formateur. Aucun travail fictif attribué.
