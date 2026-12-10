# Architecture technique — RepairWorkshop Lite

Version 1.0 — 10 décembre 2026. Code de référence : e183ac4, vérifié sur main au commit f7e6e5d. Référentiel : OFPPT M204/C12, cahier des charges §2 (technique), §4.1 (conception), §4.4 (README) et §5.3 (soutenance).

## 1. Vue globale

Application monopage React (SPA) et API JSON Laravel avec persistance MySQL. Le navigateur gère l'affichage, la navigation, les formulaires et l'état de consultation ; le serveur contrôle les droits et les règles de gestion. Aucun service ou microservice supplémentaire.

```mermaid
flowchart LR
  U[Utilisateur] --> V[React / Bootstrap]
  V <--> R[Redux Toolkit]
  V --> A[Axios]
  R --> A
  A <-->|HTTP JSON + cookies| L[Laravel / Sanctum]
  L <--> D[(MySQL)]
```

En développement, Vite écoute sur localhost:5173 et relaie /api et /sanctum vers 127.0.0.1:8000. Axios utilise une base relative /api, withCredentials, withXSRFToken et Accept: application/json. La connexion appelle aussi /sanctum/csrf-cookie. Le proxy de développement n'est pas un proxy de production : le futur hébergement devra assurer ces chemins et le fallback SPA pour les routes React. Aucune URL de production n'est validée.

| Technologie | Usage |
|---|---|
| React 19, JavaScript, Vite 7 | Composants et compilation frontend |
| Redux Toolkit 2, React Redux 9 | État global et appels asynchrones |
| React Router DOM 6.30.x | Navigation, routes protégées et filtres URL |
| Bootstrap 5.3 et CSS | Responsive, transitions, thème, RTL et impression |
| Axios 1 | Requêtes HTTP |
| Laravel 13, PHP, Sanctum 4 | API MVC, authentification par session, validation |
| MySQL | Données métier et sessions locales |
| Vitest 4, PHPUnit 12 | Tests frontend et backend |

Les versions exactes reproductibles sont dans package-lock.json et composer.lock ; utiliser npm ci et composer install. Voir le README pour les prérequis d'installation (PHP 8.5 recommandé). Les tests Laravel utilisent SQLite en mémoire, pas la base métier.

## 2. Structure des dossiers

```text
RepairWorkshop-Lite/
  frontend/
    src/
      assets/       Logo SVG importé dans les composants
      pages/        Écrans et raccordement aux données
      components/   UI réutilisable, formulaires, workflow, impression
      hooks/        Chargement, filtres URL et actions locales
      store/        Slices, thunks, sélecteurs et tests
      App.jsx       Plan de routes, vérification initiale de session
      main.jsx      Provider, BrowserRouter, PreferencesProvider
      api.js        Instance Axios
      preferences.jsx / translations.js   Thème et langue
      documents.js  Règles et références d'impression
      style.css / print.css               Thème et A4
    vite.config.js  Proxy local et configuration Vite
  backend/
    app/
      Http/Controllers/   Auth, Client, Device, Part, Repair
      Http/Middleware/    ActiveAccount, RoleMiddleware, SetLocale
      Models/            7 modèles Eloquent métier
    bootstrap/app.php     Routage, middleware, erreurs JSON
    routes/              api.php, web.php
    database/migrations/ Schéma et contraintes
    database/seeders/    Comptes fictifs local/testing
    lang/                Validations françaises et arabes
    tests/Feature/       Tests HTTP et règles de gestion
    public/              Point d'entrée Laravel
  docs/                  CDCF, règles, conception, UML, audit
  design/                Logo source
```

Les contrôleurs contiennent la validation et les transitions métier ; les modèles définissent les relations, casts et le calcul du devis. Pas de repositories, DTO, service layer ou architecture distribuée : le périmètre pédagogique ne les nécessite pas.

## 3. Parcours d'une requête

Exemple : consulter les appareils. Devices appelle useLoadData(selectDevices, fetchDevices), qui déclenche dispatch(fetchDevices()). Le thunk effectue GET /api/devices, le contrôleur vérifie la session, le compte et le rôle via middleware, puis lit les appareils avec leur client. Le reducer stocke la réponse ; React affiche DataState puis DataTable. En cas d'erreur, le thunk renvoie rejectWithValue, l'état devient failed et le bouton Réessayer relance le chargement.

```mermaid
sequenceDiagram
    participant P as Devices
    participant H as useLoadData
    participant R as Redux devices
    participant L as Laravel
    participant B as MySQL
    P->>H: selectDevices, fetchDevices
    H->>R: dispatch(fetchDevices())
    R->>R: pending
    R->>L: GET /api/devices
    L->>L: auth:sanctum, active, role:gerant
    L->>B: Appareils et clients
    B-->>L: Données
    alt Réponse valide
        L-->>R: 200 JSON
        R->>R: fulfilled
        R-->>P: items, succeeded
    else Erreur HTTP ou réseau
        R->>R: rejected
        R-->>P: failed, error
    end
```

## 4. Routes React

Plan déclaré dans App.jsx (13 entrées de chemin explicites, dont redirection, erreurs et diagnostic ; les routes sans path servent à l'imbrication).

| URL | Écran | Accès / paramètres |
|---|---|---|
| / | Redirection | Session : accueil selon rôle, sinon login |
| /login | Login | Public ; utilisateur connecté redirigé |
| /health | Home | Public, diagnostic API |
| /dashboard | Dashboard | Gérant |
| /clients | Clients | Gérant |
| /devices | Devices | Gérant |
| /parts | Parts | Gérant |
| /repairs | Repairs | Gérant / technicien ; q, status, type |
| /repairs/:id | RepairDetail | Gérant / technicien affecté ; id, query conservée |
| /my-repairs | MyRepairs | Client ; q, status, type |
| /my-repairs/:id | RepairDetail | Client propriétaire ; id, query conservée |
| /403 | Accès interdit | Public |
| * | Page introuvable | Public |

Les routes sont rendues après la vérification initiale de session. ProtectedRoute redirige vers /login sans utilisateur, /403 si le rôle est interdit, sinon rend Outlet. Layout rend un second Outlet avec l'écran. RepairDetail lit id via useParams. Le contrôle de propriété est effectué par Laravel, pas par le routeur seul.

Exemple de filtre : /repairs?q=Samsung&status=RECU&type=Téléphone (encodage URL par useSearchParams). Le retour depuis un détail conserve la query. La création d'un nouveau dossier redirige vers son détail sans reprendre nécessairement les filtres précédents.

## 5. Composants et circulation des props

```text
Provider(store) > BrowserRouter > PreferencesProvider > App
  Login > Preferences
  ProtectedRoute(roles) > Layout > Outlet
    Dashboard
      PageHeader(title, description, children)
      DataState(status, error, empty, onRetry)
      StatCard(label, value, description)
      RepairTable(items, compact)
    Clients / Devices / Parts
      CrudPage(title, description, data, fields, columns,
               onSave, onDelete, extraAction, extraLabel, createDisabled)
        PageHeader / Feedback(error, message)
        DataState(status, error, empty, onRetry)
        DataTable(columns, items, actions)
    Repairs / MyRepairs
      RepairList(title, basePath, canCreate, filters, setFilter, clearFilters)
        CreateRepair
        RepairTable(items, basePath, search)
          DataTable / RepairStatus(status)
    RepairDetail
      DataState
      Details(repair, role)
        QuotePanel(quote)
        RepairActions(repair, role, busy, perform)
        PaymentPanel(repair) [hors technicien]
        RepairDocuments(repair, role, onSelect)
        PrintDocument(repair, type, onBack) [aperçu]
  Home / 403 / 404
```

Les pages sélectionnent les données et dispatchent les actions ; les composants partagés reçoivent données et callbacks. CrudPage mutualise les formulaires et tableaux. RepairList mutualise les deux listes de réparations. Les composants de préférences lisent le contexte React. Les composants internes d'un fichier (Field, Details, QuotePanel, formulaires d'actions, etc.) ne nécessitent pas de dossier supplémentaire.

## 6. Hooks personnalisés

| Hook | Rôle / valeur retournée | Usages vérifiés |
|---|---|---|
| useLoadData(selector, fetchAction) | useSelector, dispatch à l'ouverture ; données et reload() | Clients, Devices (appareils et clients), Parts, Dashboard, RepairList et CreateRepair |
| useQueryFilters() | useSearchParams ; filters, setFilter, clearFilters | Repairs et MyRepairs |
| useAsyncAction() | busy, error, message, clear, run ; état local d'une opération | CrudPage, CreateRepair, Details |
| usePreferences() | Accès au contexte thème, langue, setters et t | Layout, Login, Preferences et composants traduits |

Les trois hooks du dossier hooks/ sont chacun utilisés au moins deux fois. usePreferences est un quatrième hook personnalisé défini hors de ce dossier (contexte d'affichage). Cette distinction est utile pour le bilan.

## 7. Interface, langues et états de données

Bootstrap est importé dans main.jsx. Le logo provient de src/assets/logo.svg ; style.css contient la transition CSS des boutons et une variante prefers-reduced-motion. Navigation responsive, DataState, Feedback et statuts partagés. DataState distingue idle/loading, failed, empty et contenu. Le dashboard vide montre des KPI à zéro et un message sans dossiers. La page Home a un traitement spécifique pour son diagnostic API.

PreferencesProvider conserve repairflow.theme et repairflow.language en localStorage ; data-bs-theme pilote le thème et document.documentElement.dir passe à rtl en arabe. La fonction t utilise translations.js ; Accept-Language permet à SetLocale de choisir FR/EN/AR pour les validations Laravel. Les données saisies restent originales ; les messages métier connus sont traduits côté interface.

RepairDocuments détermine les documents disponibles et PrintDocument utilise les données du dossier. print.css masque la navigation, impose une présentation A4 blanche, et window.print() ouvre le dialogue du navigateur. Aucun PDF stocké, aucune mutation de données.

## 8. Traçabilité et limites

Voir [Redux et état](redux.md), [API et sécurité](api-et-securite.md), [UML](uml/README.md) et [règles métier](regles-de-gestion.md). Le référentiel OFPPT exige six tests passants, quatre états de données, deux hooks utilisés deux fois et les routes indiquées. Le développeur a confirmé 97 tests passants (46 backend et 51 frontend), le build et la recette 9/10 ; le rédacteur ne les a pas réexécutés. La démonstration du serveur arrêté, de l'URL copiée, du voyage temporel et du F5 en ligne doit être conservée ou réalisée. Le déploiement public reste bloqué par les avis React Router v6. L'état de la documentation ne vaut pas certification de sécurité.
