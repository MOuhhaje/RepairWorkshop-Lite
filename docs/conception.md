# Document de conception — RepairWorkshop Lite

Version de travail synchronisée v1.0, 10 décembre 2026. Référence code e183ac4 ; source normative MINI-PROJET-Cahier-des-charges.pdf, sections 2–5. Ce Markdown est le dossier de conception source ; la mise en pages finale de 3 à 6 pages reste à réaliser. Voir [CDCF](cahier-des-charges-fonctionnel.md) et [règles de gestion](regles-de-gestion.md).

## 1. Problème, utilisateurs et périmètre

Un atelier fictif gère ses réparations par registres et tableurs, ce qui peut produire des oublis, des retards et des erreurs de calcul. L'application centralise les dossiers et les coûts. Aucun gain chiffré réel n'est affirmé.

- Gérant : clients, appareils, dossiers, affectation, devis, stock, paiement et tableau de bord.
- Technicien : ses dossiers, diagnostic, réparation et résultat des tests.
- Client : consultation de ses dossiers et acceptation/refus de ses devis.

Le gérant reprend les tâches de réception et de stock. Comptes clients créés par le gérant, pas d'inscription autonome dans ce MVP. Pas de vérification e-mail, de versionnement de devis, de réservation de pièces, de CUMP, de frais de diagnostic autonomes, de remises, de remboursements, de notifications, de paiement en ligne, ni d'audit avancé. Ces choix correspondent au périmètre implémenté. Les clients peuvent être désactivés/réactivés sans perdre leur historique. L'interface propose FR/EN/AR (RTL), thèmes clair/sombre et quatre documents opérationnels imprimables ; pas de facture fiscale ni d'archive PDF immuable.

## 2. Règles métier et parcours

Le référentiel complet RG01–RG20 est dans [regles-de-gestion.md](regles-de-gestion.md). Les trois refus prioritaires OFPPT sont RG13 : devis non accepté ; RG14 : stock insuffisant ; RG18 : restitution impayée. Le client propriétaire seul accepte ou refuse le devis unique. Une pièce liée à un devis ou un appareil lié à un dossier ne peut être supprimé ; le propriétaire d'un appareil avec historique ne peut changer. Un seul dossier non clôturé par appareil. L'encaissement est positif, exact et unique, seulement après réussite ; gratuité si devis nul, refus ou échec définitif. La désactivation du compte bloque les accès sans clôturer les dossiers.

Parcours : RECU → DIAGNOSTIC → ATTENTE_DEVIS → ATTENTE_ACCORD → ACCEPTE → EN_REPARATION → EN_TEST → REPARE → CLOTURE. Refus : ANNULE. Test échoué : reprise EN_REPARATION sans nouvelle sortie de pièces ou ECHEC. Depuis ECHEC/ANNULE, restitution gratuite et CLOTURE. Le paiement ne change pas REPARE. Aucun état sortant de CLOTURE.

### Cas d'utilisation (vue simplifiée)

Source UML finale : [01-cas-utilisation.puml](uml/01-cas-utilisation.puml).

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
  G --> K([Imprimer documents])
  U --> K
  G --> L([Préférences langue et thème])
  T --> L
  U --> L
```

### Matrice de droits

| Action | Gérant | Technicien | Client |
|---|---|---|---|
| Clients, appareils et pièces | Clients : création, lecture, modification, activation ; appareils et pièces : CRUD | — | — |
| Dossiers | Tous | Affectés | Propres |
| Diagnostic, réparation et tests | Lecture | Affectés : écriture | Suivi |
| Devis | Créer et soumettre | Lecture utile | Décider sur son devis |
| Paiement et restitution | Enregistrer | — | Lire son paiement |
| Dashboard global | Oui | Non | Non |
| Documents imprimables | Tous | Non | Propres |
| Thème et langue | Oui | Oui | Oui |

Les refus renvoient un message explicite : « Devis non accepté », « Stock insuffisant », « Montant incorrect », « Dossier actif déjà existant », « Restitution impossible : paiement intégral requis. ». Les transactions verrouillent le dossier/appareil et les pièces concernées pour éviter les doubles sorties, doubles paiements et dossiers simultanés. Pas de couche technique dédiée.

## 3. Schéma de données implémenté (7 tables métier)

| Table | Champs principaux |
|---|---|
| users | id, name, email (unique), password, role (gerant/technicien/client), active (booléen, défaut vrai) |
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
    USERS o|--o{ REPAIRS : assigned
    DEVICES ||--o{ REPAIRS : concerns
    REPAIRS ||--o| QUOTES : has
    QUOTES ||--o{ QUOTE_ITEMS : contains
    PARTS ||--o{ QUOTE_ITEMS : references
    REPAIRS ||--o| PAYMENTS : has
    USERS ||--o{ PAYMENTS : receives
```

## 4. Redux, état local et données calculées

```js
// Forme initiale réelle, hors données serveur chargées.
const crud = { items: [], status: 'idle', error: null, requestId: null, mutationId: null };
const state = {
  health: { data: null, status: 'idle', error: null }, // diagnostic API
  auth: { user: null, status: 'idle', error: null, loggingOut: false, requestId: null },
  clients: { ...crud }, // liste des clients et statut actif
  devices: { ...crud },
  parts: { ...crud },
  repairs: { ...crud, selected: null, detailStatus: 'idle', detailError: null, detailRequestId: null },
};
```

Six slices, avec configureStore et Provider ; useSelector et useDispatch dans les pages. Les thunks gèrent pending/fulfilled/rejected ; crudCases mutualise les cas communs, les identifiants de requête protègent des réponses périmées. Le changement d'identité et la déconnexion effacent les données privées.

| Donnée | Emplacement | Justification |
|---|---|---|
| Session et données API partagées | Redux | Plusieurs écrans, état de chargement et erreurs |
| Détail sélectionné | Redux repairs.selected | Synchronisation après transition |
| Formulaires, techniciens du formulaire, type de document, attente et messages d'action | Local | Limités à l'écran |
| E-mail/mot de passe de connexion et mot de passe initial | Local | Pas de mot de passe dans les actions Redux |
| Langue et thème | Contexte React + localStorage | Préférences d'affichage persistantes |
| Recherche des CRUD | Local | Propre à chaque écran |
| Recherche des dossiers, statut et type | URL q/status/type | Partage, F5 et retour au détail |
| Liste filtrée, types, KPI, dossiers récents | Calculé | Sélecteurs mémorisés, sans duplication |
| Documents disponibles, montant de ligne, état du paiement | Calculé | Dérivés du dossier |

Actions asynchrones (noms réels, préfixe tranche/événement) : health/fetch ; auth/fetchUser, auth/logout ; clients/fetchClients, clients/updateClient, clients/setClientStatus ; devices/fetchDevices, devices/createDevice, devices/updateDevice, devices/deleteDevice ; parts/fetchParts, parts/createPart, parts/updatePart, parts/deletePart ; repairs/fetchRepairs, repairs/fetchRepair, repairs/createRepair, repairs/changeRepair. Ce dernier transmet id, action et values pour assign, diagnosis, quote, decision, start, finish, test, pay, close. Connexion et création client via Axios direct puis rechargement Redux, pour éviter les mots de passe dans DevTools.

Action synchrone exportée : auth/sessionExpired. Sélecteurs de base exportés : selectHealth, selectAuth, selectClients, selectDevices, selectParts, selectRepairs. Sélecteurs mémorisés : selectFilteredRepairs, selectDeviceTypes, selectDashboardStats, selectRecentRepairs. Aucun résultat filtré stocké.

KPI : nombre total ; actifs hors CLOTURE ; réussis (test_result reussi et REPARE/CLOTURE) ; somme des paiements enregistrés, en MAD. Les montants sont additionnés en centimes puis convertis en chaîne. Cinq derniers dossiers par id décroissant. Chargement intégral adapté au mini-projet ; une pagination imposerait des agrégats serveur pour les totaux globaux.

## 5. Routes et composants

| URL | Écran | Accès |
|---|---|---|
| / | Redirection selon session et rôle | Public |
| /login | Connexion | Public |
| /health | Diagnostic de l'API | Public |
| /dashboard | Tableau de bord | Gérant |
| /clients | Clients et création de comptes | Gérant |
| /devices | Appareils | Gérant |
| /repairs?q=&status=&type= | Réparations | Gérant, technicien affecté |
| /repairs/:id | Détail et documents autorisés ; filtres conservés en query string | Gérant, technicien affecté |
| /parts | Pièces | Gérant |
| /my-repairs?q=&status=&type= | Mes réparations | Client |
| /my-repairs/:id | Détail, décision et documents ; filtres conservés | Client propriétaire |
| /403 | Accès interdit | Tous |
| * | 404 | Tous |

React Router v6 : Routes, Route element, useParams, routes imbriquées via Outlet, ProtectedRoute (rôles), useSearchParams pour les filtres. Le backend applique les mêmes restrictions. Redirection des rôles vers leur accueil.

Composants : Provider(store) → BrowserRouter → PreferencesProvider → App → ProtectedRoute(roles) → Layout → Outlet. Layout contient navigation, Preferences et identité. Pages CRUD → CrudPage(title, data, fields, columns, onSave, onDelete, extraAction) → DataTable, DataState, Feedback. RepairList(title, basePath, canCreate, filters, setFilter, clearFilters) → RepairTable(items, basePath, search), DataState. RepairDetail → Details(repair, role) → QuotePanel, RepairActions(repair, role, perform, busy), PaymentPanel, RepairDocuments et PrintDocument(repair, type, onBack). Hooks : useQueryFilters dans Repairs et MyRepairs ; useLoadData dans plusieurs listes et Dashboard ; useAsyncAction dans CrudPage, création de dossier et détail. Les quatre états sont prévus ; la recette exhaustive serveur coupé reste à prouver.

Croquis textuels (voir également les schémas ci-dessous) :
- Connexion : logo, email, mot de passe, bouton, erreur, langue et thème.
- Dashboard : navigation, quatre cartes KPI, liste récente.
- Clients : liste, bouton nouveau compte, formulaire, statut actif/inactif, activation.
- Appareils : liste, formulaire ajout/modification, suppression avec confirmation.
- Pièces : liste, prix/quantité, formulaire et suppression.
- Réparations / Mes réparations : recherche, statut, type, tableau, détail.
- Détail : résumé, diagnostic, devis, boutons d'action selon rôle et état, paiement et documents. Aperçu A4 blanc, bouton Imprimer/PDF, retour au dossier.

Charte : vert #1F6F5C, bleu nuit #0F172A, fond #F6F9F8, blanc. Bootstrap CSS, transition courte sur les boutons, logo importé depuis src/assets. Thème sombre via data-bs-theme, RTL via dir, traductions centralisées. Impression CSS A4.

### Diagramme de classes (entités uniquement)

Source UML finale : [02-classes.puml](uml/02-classes.puml) ; [schéma relationnel](uml/10-schema-relationnel.puml).

```mermaid
classDiagram
  class User {
    id
    name
    email
    role
    active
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
| Nom | Email | Actif   |    | Client | Type | Modèle | ...  |
| ...                   |    | ...           [Éditer] [Suppr] |
| Activer / Désactiver  |    | Formulaire appareil           |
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
| [Encaisser] [Restituer]* [Documents]*                     |
+-----------------------------------------------------------+
* Actions visibles selon le rôle et l'état du dossier.
```

### Arbre des composants

```text
Provider(store) > BrowserRouter > PreferencesProvider > App
  Login > Preferences
  ProtectedRoute(roles) > Layout > Outlet
    Dashboard > StatCard(label, value, description)
              > RepairTable(items, compact)
    Clients / Devices / Parts
      CrudPage(title, data, fields, columns, onSave, onDelete, extraAction)
        PageHeader(title, description) / Feedback(error, message)
        DataState(status, error, empty, onRetry)
          DataTable(columns, items, actions)
    Repairs / MyRepairs
      RepairList(title, basePath, canCreate, filters, setFilter, clearFilters)
        DataState > RepairTable(items, basePath, search)
    RepairDetail
      DataState > Details(repair, role)
        QuotePanel(quote)
        RepairActions(repair, role, perform, busy)
        PaymentPanel(repair) / RepairDocuments(repair, role, onSelect)
        PrintDocument(repair, type, onBack) si aperçu
  /403 et * (404)
```

## 6. Organisation

Binôme normalement obligatoire selon le cahier des charges. Répartition proposée (noms à confirmer) : membre A frontend clients/appareils et Redux ; membre B backend et réparations/stock ; intégration et revue mutuelle. Branches courtes, commits lisibles et réguliers, éviter les modifications concurrentes sur les mêmes fichiers. Document final de 3 à 6 pages, README complet, bilan réel, déploiement et 15 min de soutenance. La répartition proposée n'est pas une attribution réelle : noms, contributions et éventuelle dérogation restent à confirmer. Le code, les tests et les extensions ont été réalisés ; l'utilisateur confirme la recette locale 9/10.


## 7. Validation et limites

Le développeur confirme 46 tests Laravel et 51 tests Vitest passants (97 au total), build et les contrôles manuels des comptes, thèmes, langues et quatre documents. Le rédacteur n'a pas réexécuté ces tests. Le contrôle exhaustif serveur coupé, la preuve du voyage dans le temps Redux, les captures réelles et F5 sur une route en ligne restent à documenter.

React Router v6 reste conforme au référentiel, mais les deux vulnérabilités signalées par npm audit ne sont pas corrigées. Déploiement public non validé ; demander l'autorisation d'une version majeure sécurisée ou une solution compatible. Le seuil de 20 commits est dépassé ; répartition temporelle et contributions individuelles à prouver. La version paginée de 3 à 6 pages, les UML détaillés et le bilan seront finalisés sans inventer de données.

## 8. Annexes UML finales

Voir [index de conception UML](uml/README.md) : 13 sources PlantUML autonomes, dont huit séquences, activité, états et schéma relationnel. Ces sources remplacent les anciennes vues préliminaires en cas de différence ; les vues Mermaid intégrées restent des résumés. Export graphique et mise en page de 3 à 6 pages à réaliser.

## 9. Références techniques finales

[Architecture, routes et composants](architecture-technique.md), [Redux : état, actions et sélecteurs](redux.md), [API et sécurité](api-et-securite.md). Ces trois annexes documentent le code e183ac4 vérifié sur main f7e6e5d. 6 slices, 18 thunks, 10 sélecteurs nommés exportés dont 4 mémorisés. Trois hooks dans hooks/ et usePreferences défini dans preferences.jsx (4 hooks au total). La mise en pages de la conception OFPPT devra synthétiser ces annexes en 3 à 6 pages, sans inclure un catalogue API exhaustif.
