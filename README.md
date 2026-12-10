# RepairWorkshop Lite

Mini-projet OFPPT M204/C12 — gestion d'un atelier de réparation électronique.
Application web de suivi des clients, appareils, réparations, devis et pièces.
Version pédagogique simplifiée de [RepairWorkshop](https://github.com/MOuhhaje/RepairWorkshop).

## État actuel
Phases 1 à 4 validées au niveau des tests et du build : 17 tests backend et 12 frontend passés, build Vite réussi. Phase 5 : 13/13 vérifications manuelles confirmées par le développeur. Phases 6 et 7 : paiement, restitution et tableau de bord déclarés fonctionnels par le développeur. Une refonte de l’interface et une simplification du code frontend ont ensuite été réalisées ; tests et build de cette nouvelle version à vérifier.

## Technologies retenues
React (JavaScript), Vite, Redux Toolkit, React Router v6, Bootstrap CSS, Axios, Laravel, Sanctum et MySQL. Vitest pour les tests frontend ; tests Laravel pour les règles serveur. Installation locale, sans Docker.

## Documentation
- [Conception simplifiée](docs/conception.md) — brouillon de travail à mettre en forme sur 3 à 6 pages.
- [Checklist du cahier des charges](docs/checklist.md).
- [Plan de réalisation](docs/plan.md).
- `design/` : logo réutilisé de la version originale.

## Installation

Prérequis : Node.js 22.12+ (branche 22 LTS) ou 24+, npm, PHP 8.4.1+ (PHP 8.5 recommandé ; le fichier composer.lock impose au moins 8.4.1 ; PDO MySQL, PDO SQLite pour les tests et extensions Laravel), Composer 2, MySQL. Laravel 13, React 19, Vite 7, Router v6.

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
npm ci
npm run dev
```

Ouvrir http://localhost:5173 (utiliser localhost, pas 127.0.0.1, côté navigateur). Vite transmet /api et /sanctum à Laravel ; le serveur Laravel doit rester actif. Pour créer les comptes fictifs, lancer `php artisan db:seed` après les migrations. Le formulaire de connexion utilise les cookies de session Sanctum et CSRF.

### Tests

Backend : `php artisan test` depuis backend. Frontend : `npm test` et `npm run build` depuis frontend. 46 tests backend et 51 tests frontend déclarés passants par le développeur lors de la recette locale finale (97/97), avec build réussi. La sécurité React Router reste le seul point non validé de la checklist finale 9/10. SQLite en mémoire pour les tests backend, MySQL pour l'application. Après installation, conserver composer.lock et package-lock.json dans Git.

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
Déploiement public, captures d'écran et documentation finale restent à livrer. Les dossiers restent actifs jusqu'à la restitution et clôture. Les fonctions avancées du dépôt original sont exclues du périmètre pédagogique (voir conception).

## Bugs connus
React Router 6.30.6 conservé pour respecter le cahier des charges ; les avis GHSA-x8j4-g9rr-8j87 et GHSA-wrjc-x8rr-h8h6 affectent cette version. Relancer npm audit pour connaître l'ensemble des avis applicables. Développement local uniquement avec données fictives ; pas de déploiement public avant résolution. Phase 5 validée manuellement ; fonctionnement des phases 6 et 7 confirmé par le développeur avant la refonte ; régression visuelle et tests de la refonte à vérifier. Les écrans CRUD ont passé les tests et le build ; vérification manuelle exhaustive non confirmée. Les fichiers composer.lock et package-lock.json sont présents ; utiliser composer install et npm ci pour reproduire les versions.

## Captures d'écran
À ajouter après réalisation (3 minimum).

## Architecture
`frontend/src/{pages,components,store,hooks,assets}` ; backend Laravel standard (`app/Models`, `app/Http/Controllers`, `routes`, `database`, `tests`).

## Répartition du travail
À confirmer selon le binôme réel et les autorisations du formateur. Aucun travail fictif attribué.

## Phase 5 — Dossiers et devis

Le gérant crée le dossier, affecte un technicien et soumet un devis unique après diagnostic. Le client propriétaire accepte ou refuse ; le refus passe directement à ANNULE. Le technicien affecté démarre uniquement après accord, avec contrôle de toutes les pièces et décrément transactionnel. Après les tests, REPARE, ECHEC ou reprise sans nouveau décrément. Les montants sont calculés en centimes et les prix unitaires sont conservés dans les lignes. Un appareil avec historique ne peut pas changer de propriétaire, ni être supprimé ; une pièce utilisée dans un devis ne peut pas être supprimée. La clôture et le paiement sont implémentés en phase 6.

Routes : `/repairs`, `/repairs/:id`, `/my-repairs`, `/my-repairs/:id`. Les filtres `q`, `status`, `type` sont dans l'URL et combinés par un sélecteur `createSelector`. `useQueryFilters` est utilisé par les deux listes, `useLoadData` par plusieurs écrans.

## Phase 6 — Paiement et restitution

Le gérant enregistre un paiement positif, unique et exact après réussite des tests et acceptation du devis. Aucun paiement partiel, en ligne ou remboursement. Le paiement ne modifie pas le statut technique REPARE. La restitution clôture le dossier après paiement intégral, ou gratuitement si le montant est nul, le devis refusé ou l'échec définitif. La date de clôture et le résultat technique sont conservés. Le client voit son paiement ; le technicien ne voit pas les données d'encaissement. Les dossiers clôturés libèrent l'appareil pour une nouvelle réparation. Les deux actions sont protégées côté serveur et transactionnelles.

## Phase 7 — Tableau de bord

Le gérant consulte quatre KPI calculés sur la liste complète des dossiers autorisés : nombre total, nombre actif (hors CLOTURE), réparations réussies (test réussi et REPARE ou CLOTURE), et somme des paiements enregistrés. Les montants sont additionnés exactement en centimes avec BigInt, puis convertis en chaîne décimale ; aucune valeur BigInt n'est stockée dans Redux. Deux sélecteurs mémorisés calculent les KPI et les cinq dossiers les plus récents. Les états de chargement, erreur, vide et rempli sont traités. Aucun endpoint ou paquet supplémentaire.

Voir [la checklist de conformité](docs/checklist.md) pour les preuves et les points à vérifier avant livraison.

## Refonte UI et simplification

Navigation responsive, thème Bootstrap commun, tableaux et statuts réutilisables, formulaires harmonisés et filtres conservés au retour d’un dossier. Les composants PageHeader, DataTable, DataState, Feedback et RepairTable évitent la duplication de JSX. Les trois slices CRUD conservent leurs actions distinctes et partagent les fonctions de requête et de cycle de chargement. Le hook useAsyncAction centralise l’attente et les messages. Aucune dépendance supplémentaire, ni modification du backend ou de la base. Cinq tests de régression ont été ajoutés ; relancer npm test et npm run build avant livraison.

## Audit final du code

Voir [docs/audit.md](docs/audit.md). Les contrôles de stock et de session ont été renforcés ; les tests sont isolés sur SQLite en mémoire. Les messages de validation ont été traduits pour les règles utilisées. Les 8 nouveaux tests restent à exécuter ; aucun changement de dépendance ni migration supplémentaire.

## Comptes et préférences

Le gérant peut activer/désactiver un client sans supprimer ses données. Une migration ajoute `users.active` (vrai par défaut). Un compte inactif ne peut pas se connecter ni accéder aux API protégées ; les sessions stockées en base sont supprimées à la désactivation. L’interface propose les thèmes clair/sombre et les langues FR/EN/AR, avec direction RTL en arabe. Les préférences restent en localStorage, hors Redux. Les libellés et messages métier connus sont traduits côté React ; Laravel choisit la langue des validations via Accept-Language. Les données saisies ne sont pas traduites. Aucun nouveau paquet. Relancer `php artisan migrate`, `php artisan test`, `npm test` et `npm run build` ; vérifier chaque rôle et langue dans le navigateur.

## Impression des documents

Depuis le détail d’un dossier, le gérant et le client propriétaire peuvent prévisualiser puis imprimer le bon de réception, le devis soumis (avec statut et prix historiques), le reçu de paiement enregistré et le bon de restitution après clôture. Les documents utilisent les identifiants existants (REC, DEV, PAY, RET), la langue active FR/EN/AR et une feuille A4 blanche indépendamment du thème. L’impression / enregistrement PDF est géré par le navigateur. Aucun fichier PDF n’est stocké, aucun paiement ni statut n’est modifié. Les techniciens n’ont pas accès à cette section. Les documents sont des justificatifs opérationnels, pas des factures fiscales ni des archives immuables : les noms et références descriptives suivent les données actuelles. Cinq tests frontend vérifient les règles de disponibilité, les références, les montants et les traductions. Vérifier les aperçus réels, les documents longs et le PDF RTL dans le navigateur avant livraison.

## Documentation fonctionnelle synchronisée

- [Cahier des charges fonctionnel](docs/cahier-des-charges-fonctionnel.md)
- [Règles de gestion](docs/regles-de-gestion.md)
- [Conception source](docs/conception.md)
- [Checklist OFPPT](docs/checklist.md)

Référence du code documenté : e183ac4. Recette locale déclarée 9/10 ; déploiement et preuves de soutenance restent à finaliser. Les sections d'historique décrivent l'état au moment des commits, et non le dernier résultat.

### Conception UML finale

[13 sources PlantUML et index de traçabilité](docs/uml/README.md) : cas d'utilisation, classes, huit séquences, activité, états et schéma relationnel. Sources synchronisées avec le code, exports SVG/PNG à générer et contrôler avant la mise en page finale.

## Documentation technique

- [Architecture, routes React, composants et hooks](docs/architecture-technique.md)
- [Redux Toolkit : état, 18 thunks et 10 sélecteurs exportés](docs/redux.md)
- [API Laravel, droits et sécurité](docs/api-et-securite.md)

Les documents détaillés sont des références pour la conception de 3 à 6 pages et la soutenance ; aucun nouveau service ni dépendance. Quatre hooks personnalisés au sens React (trois dans hooks/ et usePreferences dans preferences.jsx).
