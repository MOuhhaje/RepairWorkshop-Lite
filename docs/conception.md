# Document de conception — RepairWorkshop Lite

Version de travail v0.2, 10 décembre 2026. Périmètre proposé pour la variante pédagogique ; il ne modifie pas les décisions du dépôt original. Source normative : MINI-PROJET-Cahier-des-charges.pdf, sections 2–5.

## 1. Problème, utilisateurs et périmètre

Un atelier fictif gère ses réparations par registres et tableurs, ce qui peut produire des oublis, des retards et des erreurs de calcul. L'application centralise les dossiers et les coûts. Aucun gain chiffré réel n'est affirmé.

- Gérant : clients, appareils, dossiers, affectation, devis, stock, paiement et tableau de bord.
- Technicien : ses dossiers, diagnostic, réparation et résultat des tests.
- Client : consultation de ses dossiers et acceptation/refus de ses devis.

Le gérant reprend les tâches de réception et de stock. Comptes clients créés par le gérant, pas d'inscription autonome dans ce MVP. Pas de vérification e-mail, de versionnement de devis, de réservation de pièces, de CUMP, de frais de diagnostic autonomes, de remises, de remboursements, de notifications, de paiement en ligne, ni d'audit avancé. Ces choix simplifient ou reportent certaines décisions du projet original ; ils sont à valider pour Lite.

## 2. Règles métier et parcours

- RG1 : impossible de commencer les travaux sans devis accepté par le client propriétaire.
- RG2 : impossible de commencer si une pièce du devis manque ; toutes les quantités sont décrémentées ensemble au démarrage effectif (transaction et contrôle serveur).
- RG3 : restitution d'un appareil réparé uniquement après tests réussis et paiement intégral (zéro dû : aucun encaissement). Un appareil non réparé peut être restitué sans frais après refus ou échec définitif ; le résultat technique reste distinct.
- RG4 : un appareil ne peut avoir qu'un dossier non clôturé.
- RG5 : le technicien ne voit et ne modifie que ses dossiers ; le client ne voit que ses propres données. Autorisation côté Laravel, pas uniquement via React.
- RG6 : un devis soumis ne peut pas être modifié ; le client propriétaire seul décide. En cas de refus, le dossier peut être annulé avant travaux. Pas de révision dans cette version.
- RG7 : paiement positif, exact et unique, seulement après succès ; pas de paiement partiel. En cas d'échec définitif, restitution sans frais par le gérant ; les pièces sorties restent décomptées. Facturation de l'échec et retour de pièces hors MVP.

Parcours : RECU → DIAGNOSTIC → ATTENTE_DEVIS → ATTENTE_ACCORD → ACCEPTE → EN_REPARATION → EN_TEST → REPARE → CLOTURE. Échec du test : reprise EN_REPARATION sans nouvelle sortie de pièces, ou état ECHEC après échec définitif. Refus : ANNULE avant travaux. Depuis ECHEC ou ANNULE, le gérant peut restituer sans frais et passer à CLOTURE en conservant le résultat technique (test_result = echec ou null). Le paiement est indépendant du statut technique. Un dossier reste actif jusqu'à CLOTURE, y compris après annulation ou échec.

### Cas d'utilisation (vue simplifiée)

```mermaid
flowchart LR
  G[Gérant] --> A([Gérer clients, appareils et pièces])
  G --> B([Créer dossier et affecter technicien])
  G --> C([Établir le devis])
  G --> D([Encaisser et restituer])
  G --> E([Consulter dashboard])
  T[Technicien] --> F([Consulter dossiers affectés])
  T --> H([Diagnostiquer, réparer et tester])
  U[Client] --> I([Consulter ses dossiers])
  U --> J([Accepter ou refuser son devis])
```

### Matrice de droits

| Action | Gérant | Technicien | Client |
|---|---|---|---|
| Clients, appareils et pièces | CRUD selon entité | — | — |
| Dossiers | Tous | Affectés | Propres |
| Diagnostic, réparation et tests | Lecture | Affectés : écriture | Suivi |
| Devis | Créer et soumettre | Lecture utile | Décider sur son devis |
| Paiement et restitution | Enregistrer | — | Lire son paiement |
| Dashboard global | Oui | Non | Non |

Les refus renvoient un message explicite : « Devis non accepté », « Stock insuffisant », « Montant incorrect », « Dossier actif déjà existant », « Restitution impossible : paiement ou test manquant ». Les transactions verrouillent le dossier/appareil et les pièces concernées pour éviter les doubles sorties, doubles paiements et dossiers simultanés. Pas de couche technique dédiée.

## 3. Schéma de données proposé (7 tables)

| Table | Champs principaux |
|---|---|
| users | id, name, email (unique), password, role (gerant/technicien/client) |
| devices | id, client_id FK users, type, brand, model, serial_number |
| repairs | id, device_id FK, technician_id FK users, description, diagnosis, status, test_result, received_at, closed_at |
| quotes | id, repair_id FK unique, labor_cost, status, submitted_at, decided_at |
| parts | id, name, reference (unique), price, quantity |
| quote_items | id, quote_id FK, part_id FK, quantity, unit_price (historique), unique(quote_id, part_id) |
| payments | id, repair_id FK unique, amount, paid_at, received_by FK users |

Les interventions sont représentées par le dossier de réparation (diagnostic, travaux et tests), sans table séparée. Les deux CRUD complets : appareils et pièces, suppression autorisée uniquement sans dépendances. Le prix du devis est calculé par le serveur à partir de la main-d'œuvre et des lignes ; montants DECIMAL(10,2), calcul exact en centimes. Clés étrangères, validation et transactions Laravel pour les opérations critiques.

```mermaid
erDiagram
    USERS ||--o{ DEVICES : owns
    USERS ||--o{ REPAIRS : assigned
    DEVICES ||--o{ REPAIRS : concerns
    REPAIRS ||--o| QUOTES : has
    QUOTES ||--o{ QUOTE_ITEMS : contains
    PARTS ||--o{ QUOTE_ITEMS : references
    REPAIRS ||--o| PAYMENTS : has
    USERS ||--o{ PAYMENTS : receives
```

## 4. Redux, état local et données calculées

```js
const state = {
  auth: { user: null, status: 'idle', error: null }, // session
  clients: { items: [], status: 'idle', error: null }, // utilisateurs clients
  devices: { items: [], status: 'idle', error: null },
  repairs: { items: [], status: 'idle', error: null }, // résumé + devis/paiement dans les détails
  parts: { items: [], status: 'idle', error: null },
};
```

Le détail d'un dossier est inclus dans la réponse de son endpoint ; l'implémentation pourra ajouter un champ `selected` et un état de chargement du détail à la slice repairs. Le chargement des techniciens pour le formulaire peut rester local. Chaque domaine utilise `createSlice` et `createAsyncThunk` avec pending/fulfilled/rejected. `configureStore`, `Provider`, `useSelector`, `useDispatch` sont obligatoires.

| Donnée | Emplacement | Justification |
|---|---|---|
| Utilisateur connecté | Redux | Partagé entre routes et navigation |
| Listes serveur et état de requête | Redux | Partagés entre écrans |
| Valeurs des formulaires, ouverture du dialogue | Local | Temporaires, propres au composant |
| Recherche, statut, type d'appareil | URL | Partage et restauration au F5 |
| Liste filtrée | Sélecteur mémorisé | Dérivée des données sources et de l'URL |
| KPI | Sélecteur mémorisé | Calculés sur tous les dossiers autorisés au gérant |

Actions asynchrones : auth/login, auth/logout, auth/fetchUser ; clients/fetchClients, clients/createClient ; devices/fetchDevices, devices/createDevice, devices/updateDevice, devices/deleteDevice ; parts/fetchParts, parts/createPart, parts/updatePart, parts/deletePart ; repairs/fetchRepairs, repairs/fetchRepair, repairs/createRepair, repairs/assignTechnician, repairs/saveDiagnosis, repairs/submitQuote, repairs/decideQuote, repairs/startRepair, repairs/saveTest, repairs/pay, repairs/closeRepair, repairs/cancelRepair. Actions synchrones : clearError, reset (déconnexion). Sélecteurs de base : selectUser, selectDevices, selectRepairs, selectParts ; dérivés : selectFilteredRepairs, selectDashboardStats (createSelector). Les données filtrées ne sont jamais stockées.

KPI : nombre total de dossiers, nombre de dossiers actifs (hors CLOTURE), nombre de réparations réussies (test_result = reussi et statut REPARE ou CLOTURE), somme des paiements enregistrés en MAD. Pas de pagination dans le petit jeu de démonstration ; ne jamais calculer un total global sur une page partielle.

## 5. Routes et composants

| URL | Écran | Accès |
|---|---|---|
| /login | Connexion | Public |
| /dashboard | Tableau de bord | Gérant |
| /clients | Clients et création de comptes | Gérant |
| /devices | Appareils | Gérant |
| /repairs?q=&status=&type= | Réparations | Gérant, technicien affecté |
| /repairs/:id | Détail (diagnostic/devis/travaux/paiement) | Gérant, technicien affecté |
| /parts | Pièces | Gérant |
| /my-repairs?q=&status=&type= | Mes réparations | Client |
| /my-repairs/:id | Détail et décision | Client propriétaire |
| * | 404 | Tous |

React Router v6 : Routes, Route element, useParams, routes imbriquées via Outlet, ProtectedRoute (rôles), useSearchParams pour les filtres. Le backend applique les mêmes restrictions. Redirection des rôles vers leur accueil.

Composants : App → Provider → BrowserRouter → ProtectedRoute(roles) → Layout → Navbar(user), Outlet. Pages de listes → SearchFilters(value,onChange), DataState(status,error,onRetry), Table(items,onEdit,onDelete), Form(initialValues,onSubmit). RepairDetail → QuotePanel(quote,onDecision), RepairActions(repair,onAction). Deux hooks : `useQueryFilters` utilisé dans Repairs et MyRepairs ; `useLoadData` utilisé dans Devices et Parts. Chaque écran de données traite chargement, erreur, vide, rempli. Après logout, vider les slices privées.

Croquis textuels (voir également les schémas ci-dessous) :
- Connexion : logo, email, mot de passe, bouton, erreur.
- Dashboard : navigation, quatre cartes KPI, liste récente.
- Clients : liste, bouton nouveau compte, formulaire.
- Appareils : liste, formulaire ajout/modification, suppression avec confirmation.
- Pièces : liste, prix/quantité, formulaire et suppression.
- Réparations / Mes réparations : recherche, statut, type, tableau, détail.
- Détail : résumé, diagnostic, devis, boutons d'action selon rôle et état, paiement.

Charte : vert #1F6F5C, bleu nuit #0F172A, fond #F6F9F8, blanc. Bootstrap CSS, transition courte sur les boutons, logo importé depuis src/assets lors de l'intégration.

### Diagramme de classes (entités uniquement)

```mermaid
classDiagram
  class User {
    id
    name
    email
    role
  }
  class Device {
    id
    client_id
    type
    brand
    model
  }
  class Repair {
    id
    device_id
    technician_id
    status
    diagnosis
    test_result
  }
  class Quote {
    id
    repair_id
    labor_cost
    status
  }
  class QuoteItem {
    id
    quote_id
    part_id
    quantity
    unit_price
  }
  class Part {
    id
    reference
    name
    quantity
    price
  }
  class Payment {
    id
    repair_id
    amount
    paid_at
    received_by
  }
  User "1" -- "0..*" Device : propriétaire
  User "0..1" -- "0..*" Repair : technicien
  Device "1" -- "0..*" Repair
  Repair "1" -- "0..1" Quote
  Quote "1" -- "0..*" QuoteItem
  Part "1" -- "0..*" QuoteItem
  Repair "1" -- "0..1" Payment
  User "1" -- "0..*" Payment : encaisse
```

### Wireframes (basse fidélité)

```text
CONNEXION                    DASHBOARD
+-----------------------+    +-------------------------------+
| Logo RepairFlow       |    | Navigation     Tableau de bord|
| E-mail [___________]  |    | [Total] [Actifs] [Succès] [DH] |
| Mot de passe [_____]  |    | Réparations récentes          |
| [Se connecter]        |    | Appareil | Statut | Détail    |
| Message d'erreur      |    | ...                           |
+-----------------------+    +-------------------------------+

CLIENTS                      APPAREILS
+-----------------------+    +-------------------------------+
| Clients    [+ Nouveau]|    | Appareils          [+ Ajouter]|
| Nom | Email | Actions |    | Client | Type | Modèle | ...  |
| ...                   |    | ...           [Éditer] [Suppr] |
| Formulaire compte     |    | Formulaire appareil           |
+-----------------------+    +-------------------------------+

PIÈCES                       RÉPARATIONS / MES RÉPARATIONS
+-----------------------+    +-------------------------------+
| Stock      [+ Ajouter]|    | Dossiers          [+ Nouveau]*|
| Réf | Nom | Prix | Qté|    | [Recherche] [Statut] [Type]   |
| [Éditer] [Supprimer]  |    | Appareil | Statut | [Détail]  |
| Formulaire pièce      |    | ...                           |
+-----------------------+    +-------------------------------+

DÉTAIL RÉPARATION (personnel / client)
+-----------------------------------------------------------+
| Retour | Appareil | Statut                               |
| Diagnostic : ...                                         |
| Devis : lignes | main-d'œuvre | total                    |
| [Accepter] [Refuser]*                                     |
| [Démarrer] [Terminer] [Test réussi / échoué]*             |
| Paiement : montant / statut                              |
| [Encaisser] [Restituer]*                                  |
+-----------------------------------------------------------+
* Actions visibles selon le rôle et l'état du dossier.
```

### Arbre des composants

```text
Provider(store)
  BrowserRouter
    App
      Login
      ProtectedRoute(roles)
        Layout
          Navbar(user)
          Outlet
            Dashboard
              StatCard(label, value)
            Clients / Devices / Parts
              DataState(status, error, onRetry)
              Table(items, onEdit, onDelete)
              Form(initialValues, onSubmit)
            Repairs / MyRepairs
              SearchFilters(filters, onChange)
              DataState(status, error, onRetry)
              RepairTable(items)
            RepairDetail / MyRepairDetail
              DataState(status, error, onRetry)
              QuotePanel(quote, onDecision)
              RepairActions(repair, onAction)
      NotFound
```

## 6. Organisation

Binôme normalement obligatoire selon le cahier des charges. Répartition proposée (noms à confirmer) : membre A frontend clients/appareils et Redux ; membre B backend et réparations/stock ; intégration et revue mutuelle. Branches courtes, commits lisibles et réguliers, éviter les modifications concurrentes sur les mêmes fichiers. Document final de 3 à 6 pages, README complet, bilan réel, déploiement et 15 min de soutenance. Aucun test ni fonctionnalité n'est déclaré réalisé à ce stade.


## 7. Vérifications prévues

Au minimum six tests réels : sélecteur combinant recherche/statut/type ; calcul des quatre KPI ; accès interdit à un autre client ; devis refusé bloque le démarrage ; stock insuffisant bloque le démarrage sans décrément partiel ; paiement incorrect refusé ; restitution impayée refusée. Vérifier aussi F5, 404, quatre états UI, arrêt serveur, DevTools et deux usages de chaque hook. Aucun test n'est encore exécuté.

**Arbitrages Lite** : retour gratuit après refus/échec définitif, pas de facturation du diagnostic ou d'échec, aucune révision de devis, pas de restitution de stock, gérant regroupant réception et stock. Ce sont des choix pédagogiques proposés et non des exigences du cahier des charges. Répartition réelle du binôme à confirmer.
