# RepairWorkshop Lite — RepairFlow

Mini-projet OFPPT M204/C12 : gestion d'un atelier fictif de réparation électronique.  
L'application centralise clients, appareils, stock, interventions, devis et paiements.  
Trois espaces (gérant, technicien, client) permettent de gérer ou suivre le cycle complet d'une réparation.

**État de livraison :** recette locale déclarée 9/10, 97 tests passants et build réussi. Déploiement public non validé. Code applicatif de référence : e183ac4.

## 2. Captures d'écran

Cinq captures réelles de l'application locale, avec données de démonstration et interface anglaise. Seule la barre du navigateur a été retirée par recadrage. Les captures ne constituent pas une preuve de déploiement public.

### Connexion

![Écran de connexion](docs/screenshots/login.png)

### Gérant — tableau de bord

![Tableau de bord et quatre KPI](docs/screenshots/dashboard.png)

### Technicien — réparations affectées

![Liste des réparations du technicien](docs/screenshots/repairs.png)

### Client — suivi des réparations

![Liste des réparations du client](docs/screenshots/my-repairs.png)

### Client — détail du dossier

![Détail du dossier, devis, paiement et documents](docs/screenshots/repair-detail.png)

Les champs de recherche et les deux filtres sont visibles ; leur combinaison et le partage de l'URL restent à démontrer pendant la soutenance.

## 3. Installation

### Prérequis

Node.js 22.12+ (branche 22 LTS) ou 24+, npm, PHP 8.4.1+ (8.5 recommandé pour les dépendances verrouillées), extensions PHP nécessaires à Laravel dont PDO MySQL et PDO SQLite pour les tests, Composer 2 récent et MySQL. Stack : React 19, Vite 7, Redux Toolkit 2, React Router v6, Bootstrap 5.3, Axios, Laravel 13, Sanctum 4.

### Serveur de données et API

Démarrer le service MySQL local et créer une base vide :

```sql
CREATE DATABASE repairworkshop_lite CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Depuis Git Bash ou un terminal compatible :

```bash
git clone https://github.com/MOuhhaje/RepairWorkshop-Lite.git
cd RepairWorkshop-Lite/backend
composer install
cp .env.example .env
php artisan key:generate
```

Renseigner DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME et DB_PASSWORD dans backend/.env selon la configuration locale. Conserver APP_URL=http://localhost:8000 et SANCTUM_STATEFUL_DOMAINS=localhost:5173 pour ce scénario local.

```bash
php artisan migrate
php artisan db:seed
php artisan serve --host=127.0.0.1 --port=8000
```

La commande db:seed crée les comptes fictifs en environnement local/testing ; elle ne recrée pas les comptes existants ni leurs mots de passe.

### Application frontend

Dans un second terminal depuis la racine :

```bash
cd frontend
npm ci
npm run dev
```

Ouvrir http://localhost:5173. Utiliser localhost côté navigateur ; Vite relaie /api et /sanctum vers Laravel. Les deux serveurs et MySQL doivent rester actifs. Le proxy Vite est réservé au développement.

### Tests et build

Depuis backend :

```bash
php artisan config:clear
php artisan test
composer audit
```

Depuis frontend :

```bash
npm test
npm run build
npm audit
```

Résultats déclarés par le développeur : 46 tests Laravel + 51 tests Vitest = 97 tests passants, build réussi. PHPUnit utilise SQLite en mémoire ; ne pas utiliser migrate:fresh sur la base métier. Les derniers changements documentaires ne modifient pas le code. Conserver les fichiers de verrouillage de dépendances.

## 4. Comptes de test

Comptes fictifs créés par DatabaseSeeder, uniquement en environnement local/testing.

| Identifiant | Mot de passe de démonstration | Rôle |
|---|---|---|
| gerant@repairworkshop.test | DemoPassword2026! | Gérant |
| technicien@repairworkshop.test | DemoPassword2026! | Technicien |
| client@repairworkshop.test | DemoPassword2026! | Client |

Ne pas déployer ces identifiants de démonstration en production. Un client désactivé doit être réactivé pour se connecter.

## 5. Fonctionnalités réalisées

- Authentification Sanctum par session et CSRF, trois rôles, accès limité par rôle et propriété.
- Gestion des clients (création, lecture, modification, activation/désactivation), CRUD complet des appareils et pièces avec recherche.
- Réception et affectation, diagnostic, devis unique à prix historiques et décision du client.
- Démarrage après accord et stock suffisant, déduction transactionnelle, tests et reprise sans seconde déduction.
- Paiement intégral unique après réussite et restitution conditionnelle ; clôture gratuite si devis nul, refus ou échec.
- Listes par rôle, recherche et deux filtres combinables dans l'URL, détail paramétré.
- Dashboard gérant : total, actifs, réussis, encaissements ; cinq dossiers récents.
- Quatre documents imprimables : bon de réception, devis, reçu de paiement et bon de restitution. Impression/PDF navigateur.
- Interface responsive, clair/sombre, FR/EN/AR avec RTL ; états chargement, erreur, vide et rempli ; composants et hooks réutilisables.

Les règles et critères d'acceptation sont détaillés dans le [CDCF](docs/cahier-des-charges-fonctionnel.md) et les [règles de gestion](docs/regles-de-gestion.md).

## 6. Fonctionnalités non réalisées et pourquoi

| Élément | Justification |
|---|---|
| Multi-ateliers, rôles dynamiques, inscription publique, réinitialisation de mot de passe et vérification e-mail | Périmètre pédagogique limité à un atelier et trois rôles |
| Réservation de stock, CUMP, versions de devis, historique avancé, notifications | Complexité non nécessaire au cycle retenu |
| Paiement en ligne, paiement partiel, remises, remboursement, frais autonomes de diagnostic | Règle de paiement intégral et unique |
| Facturation fiscale et archivage PDF immuable | Pas de données fiscales ni de stockage documentaire ; documents opérationnels uniquement |
| Pagination et agrégats serveur | Petit jeu de données pédagogique ; évolution pour une charge plus importante |
| Déploiement public et F5 en ligne | Blocage de sécurité Router v6, voir section 7 |

Les éléments hors périmètre ne sont pas présentés comme des fonctionnalités livrées.

## 7. Bugs connus et non corrigés

- **Sécurité des dépendances :** le rapport npm audit communiqué indique deux vulnérabilités (une modérée, une élevée), liées à react-router/react-router-dom. Les avis cités incluent GHSA-wrjc-x8rr-h8h6, GHSA-337j-9hxr-rhxg, GHSA-7m2v-44vx-v55w et GHSA-x8j4-g9rr-8j87. La version 6 est conservée pour le cahier des charges. Ne pas lancer npm audit fix --force sans décision de migration et accord du formateur ; déploiement public non validé.
- **Internationalisation :** le bouton « Vérifier la connexion » de Home.jsx reste en français dans le diagnostic /health, même si EN/AR est sélectionné (constat statique). Les données saisies ne sont pas traduites par conception.
- **Limite de l'API stock :** expected_quantity est optionnel pour les appels directs ; l'interface l'envoie lors d'une modification. La protection contre les mises à jour périmées n'est donc pas universelle.

Aucun autre bug fonctionnel n'a été signalé dans la recette finale communiquée. Restent à démontrer ou conserver comme preuves : serveur coupé et réessai, voyage temporel Redux, URL copiée, calcul KPI manuel, impression longue/RTL et concurrence MySQL. Ces points non vérifiés ne sont pas automatiquement des bugs. Voir [audit](docs/audit.md).

## 8. Architecture

```text
frontend/src/
  pages/       Écrans et appels au store
  components/ Formulaires, tableaux, navigation, workflow, impression
  hooks/       Chargement, filtres URL, opérations locales
  store/       6 slices, 18 thunks, 10 sélecteurs dont 4 mémorisés
  assets/      Logo SVG importé
  api.js       Axios et cookies
  preferences.jsx, translations.js  Contexte et langues
  style.css, print.css               Interface et A4
backend/
  app/Http/Controllers/  API et règles métier
  app/Http/Middleware/   Rôles, comptes actifs et langue
  app/Models/           7 modèles métier
  routes/               Routes web et API
  database/             Migrations et seeder
  lang/                 Validations FR/AR
  tests/                Tests Laravel
docs/                   Conception et documentation
design/                 Logo source
```

React + Redux + Axios → Laravel MVC/Sanctum → MySQL. Le frontend calcule les listes filtrées et KPI par sélecteurs mémorisés, tandis que Laravel est la source de vérité des droits, prix, stocks et paiements. Quatre hooks personnalisés, dont trois dans hooks/ et usePreferences.

Documentation : [conception source](docs/conception.md) · [UML (13 sources)](docs/uml/README.md) · [architecture](docs/architecture-technique.md) · [Redux](docs/redux.md) · [API et sécurité](docs/api-et-securite.md) · [checklist](docs/checklist.md).

## 9. Qui a fait quoi

**Réalisateur : Oussama MOUHHAJE — travail individuel.** Il déclare avoir pris en charge l'ensemble des tâches du projet : analyse et conception, modélisation des données, installation de l'environnement, développement Laravel et React/Redux, intégration, tests, corrections, améliorations de l'interface et documentation.

L'aide de ChatGPT a été utilisée pour la conception, la génération et la refactorisation du code, les tests proposés et la rédaction documentaire. Le développeur a exécuté la recette locale et validé les fonctionnalités.

**Temps estimé :** une semaine à raison de 4 heures par jour, soit 28 heures (7 × 4). Cette durée est une estimation personnelle, pas un relevé horaire. Le relevé Git au commit 5a0ee0c contient 47 commits associés au compte MOuhhaje, tous datés du 10 décembre 2026. Le nombre minimal est atteint, mais la répartition temporelle exigée n'est pas démontrée.

Les difficultés principales ont concerné l'installation, la compatibilité des dépendances et les tests automatisés. Les CRUD, Eloquent, Redux Toolkit, Bootstrap et l'impression native du navigateur ont facilité la réalisation. Le détail et le retour d'expérience validé par le réalisateur figurent dans le [bilan chiffré](docs/bilan-chiffre.md).

---

Livraison : lien du dépôt, document de conception de six pages produit séparément en PDF et Word, README et bilan. Les cinq captures réelles sont intégrées ; l'URL de déploiement reste à compléter. La version paginée du document de conception est synchronisée avec la contribution individuelle.

## Préparation de la livraison

[Guide de soutenance de 15 minutes](docs/soutenance.md) · [Préparation du déploiement et blocage de sécurité](docs/deploiement.md). Ces documents sont des guides de vérification, pas des preuves que les actions ont déjà été exécutées.

## Livrables finaux

- [Document de conception — PDF](docs/livrables/RepairWorkshop_Lite_Conception_remise.pdf)
- [Document de conception — Word](docs/livrables/RepairWorkshop_Lite_Conception_remise.docx)
- [Présentation de soutenance — PowerPoint](docs/livrables/RepairWorkshop_Lite_Soutenance.pptx)
- [Présentation de soutenance — PDF](docs/livrables/RepairWorkshop_Lite_Soutenance.pdf)
- [Guide personnel de soutenance — PDF](docs/livrables/RepairWorkshop_Lite_Guide_Soutenance.pdf)
