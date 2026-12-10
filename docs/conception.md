# Document de conception — RepairWorkshop Lite

Brouillon v0.1, 10 décembre 2026. Périmètre proposé pour la variante pédagogique ; il ne modifie pas les décisions du dépôt original. Source normative : MINI-PROJET-Cahier-des-charges.pdf, sections 2–5.

## 1. Problème, utilisateurs et périmètre

Un atelier fictif gère ses réparations par registres et tableurs, ce qui peut produire des oublis, des retards et des erreurs de calcul. L'application centralise les dossiers et les coûts. Aucun gain chiffré réel n'est affirmé.

- Gérant : clients, appareils, dossiers, affectation, devis, stock, paiement et tableau de bord.
- Technicien : ses dossiers, diagnostic, réparation et résultat des tests.
- Client : consultation de ses dossiers et acceptation/refus de ses devis.

Le gérant reprend les tâches de réception et de stock. Comptes clients créés par le gérant, pas d'inscription autonome dans ce MVP. Pas de vérification e-mail, de versionnement de devis, de réservation de pièces, de CUMP, de frais de diagnostic autonomes, de remises, de remboursements, de notifications, de paiement en ligne, ni d'audit avancé. Ces choix simplifient ou reportent certaines décisions du projet original ; ils sont à valider pour Lite.

## 2. Règles métier et parcours

- RG1 : impossible de commencer les travaux sans devis accepté par le client propriétaire.
- RG2 : impossible de commencer si une pièce du devis manque ; toutes les quantités sont décrémentées ensemble au démarrage effectif (transaction et contrôle serveur).
- RG3 : impossible de restituer un appareil avant tests réussis et paiement intégral du montant dû (zéro dû : pas d'encaissement).
- RG4 : un appareil ne peut avoir qu'un dossier non clôturé/non annulé.
- RG5 : le technicien ne voit et ne modifie que ses dossiers ; le client ne voit que ses propres données. Autorisation côté Laravel, pas uniquement via React.
- RG6 : un devis soumis ne peut pas être modifié ; le client propriétaire seul décide. En cas de refus, le dossier peut être annulé avant travaux. Pas de révision dans cette version.
- RG7 : paiement positif, exact et unique, seulement après succès ; pas de paiement partiel. En cas d'échec technique, le dossier reste à traiter : facturation de l'échec et retour de pièces hors MVP.

Parcours : RECU → DIAGNOSTIC → ATTENTE_DEVIS → ATTENTE_ACCORD → ACCEPTE → EN_REPARATION → EN_TEST → REPARE → CLOTURE. Échec du test : reprise EN_REPARATION sans nouvelle sortie de pièces, ou état ECHEC. Refus : ANNULATION avant travaux. Le paiement est indépendant du statut technique.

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

KPI : nombre total de dossiers, nombre de dossiers actifs (hors CLOTURE et ANNULE), nombre de réparations réussies (REPARE ou CLOTURE), somme des paiements enregistrés en MAD. Pas de pagination dans le petit jeu de démonstration ; ne jamais calculer un total global sur une page partielle.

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

Croquis textuels (à affiner dans le document final) :
- Connexion : logo, email, mot de passe, bouton, erreur.
- Dashboard : navigation, quatre cartes KPI, liste récente.
- Clients : liste, bouton nouveau compte, formulaire.
- Appareils : liste, formulaire ajout/modification, suppression avec confirmation.
- Pièces : liste, prix/quantité, formulaire et suppression.
- Réparations / Mes réparations : recherche, statut, type, tableau, détail.
- Détail : résumé, diagnostic, devis, boutons d'action selon rôle et état, paiement.

Charte : vert #1F6F5C, bleu nuit #0F172A, fond #F6F9F8, blanc. Bootstrap CSS, transition courte sur les boutons, logo importé depuis src/assets lors de l'intégration.

## 6. Organisation

Binôme normalement obligatoire selon le cahier des charges. Répartition proposée (noms à confirmer) : membre A frontend clients/appareils et Redux ; membre B backend et réparations/stock ; intégration et revue mutuelle. Branches courtes, commits lisibles et réguliers, éviter les modifications concurrentes sur les mêmes fichiers. Document final de 3 à 6 pages, README complet, bilan réel, déploiement et 15 min de soutenance. Aucun test ni fonctionnalité n'est déclaré réalisé à ce stade.
