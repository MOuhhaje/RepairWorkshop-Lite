# Redux Toolkit — état, actions et sélecteurs

Version 1.0 — 10 décembre 2026. Référence : frontend/src/store, main.jsx, hooks, pages et composants au commit f7e6e5d (code applicatif e183ac4). OFPPT §2 technique (M17–M20) et §4.1.

## 1. Store et tranches

store/store.js utilise combineReducers et configureStore({ reducer: rootReducer }). main.jsx fournit store au Provider. Les composants lisent via useSelector et déclenchent les actions avec useDispatch. Chaque domaine possède sa slice createSlice.

```js
// Forme de l'état INITIAL réel (extrait commenté, pas une nouvelle implémentation).
const crud = {
  items: [], status: 'idle', error: null,
  requestId: null, mutationId: null,
};
const state = {
  health: { data: null, status: 'idle', error: null }, // diagnostic API
  auth: {
    user: null, status: 'idle', error: null,
    loggingOut: false, requestId: null,
  }, // session et rôle ; jamais le mot de passe
  clients: { ...crud }, // comptes clients, dont active
  devices: { ...crud }, // appareils avec propriétaire
  parts: { ...crud }, // références, prix, quantités
  repairs: {
    ...crud,
    selected: null, detailStatus: 'idle',
    detailError: null, detailRequestId: null,
  }, // dossiers autorisés et détail
};
```

Les identifiants de requête évitent certaines réponses périmées. Les domaines CRUD partagent initialCrudState et crudCases.js, sans fusionner les slices. request.js centralise rejectWithValue et les messages d'erreur Axios. Au changement d'identité, rootReducer réinitialise les domaines privés et conserve auth/health. La déconnexion réinitialise aussi les slices privées via extraReducers. Une réponse 401 de la session courante peut déclencher sessionExpired ; /user et /logout gèrent leur résultat dans leurs propres thunks.

## 2. Répartition Redux / local / calculé

| Donnée | Place | Pourquoi |
|---|---|---|
| Utilisateur, rôle, état de session | Redux auth | Partagés entre navigation, routes et pages |
| Diagnostic API | Redux health | État de requête et résultat du diagnostic |
| Listes clients, appareils, pièces, dossiers | Redux | Réutilisation des données chargées |
| Détail du dossier | Redux repairs.selected | Affichage et mise à jour après mutation |
| status/error et identifiants de requête | Redux | Contrôle des requêtes en cours et résultats |
| E-mail / mot de passe de connexion, mot de passe initial | Local | Ne pas exposer les secrets dans les actions Redux |
| Formulaires, ouverture, techniciens disponibles, busy/error/message d'action | Local | État temporaire d'un écran |
| Recherche CRUD (clients, appareils, pièces) | Local | Recherche propre au tableau |
| Type de document sélectionné | Local | Aperçu de la page détail |
| Thème, langue | Contexte React + localStorage | Préférences persistantes, hors domaine métier |
| q, status, type des réparations | URL | Partage, retour au détail, actualisation |
| Liste de réparations filtrée | Calculé : selectFilteredRepairs | Dépend de items et URL |
| Types d'appareil disponibles | Calculé : selectDeviceTypes | Dépend des dossiers |
| Quatre KPI et cinq récents | Calculé : sélecteurs dashboard | Pas de valeurs redondantes à maintenir |
| Total du devis | Calculé serveur : Quote::getTotalAttribute | Prix historiques, source de vérité |
| État de paiement et documents disponibles | Calculé : paymentState / availableDocuments | Déduit du dossier et du rôle |

Aucune liste filtrée n'est stockée dans Redux. Une réponse API peut contenir le total calculé du devis ; ce n'est pas un deuxième calcul métier indépendant côté frontend.

## 3. Actions asynchrones (18 thunks déclarés)

| Tranche | Action tranche/événement | Requête |
|---|---|---|
| health | health/fetch | GET /api/health |
| auth | auth/fetchUser | GET /api/user |
| auth | auth/logout | POST /api/logout |
| clients | clients/fetchClients | GET /api/clients |
| clients | clients/updateClient | PUT /api/clients/{id} |
| clients | clients/setClientStatus | PATCH /api/clients/{id}/status |
| devices | devices/fetchDevices | GET /api/devices |
| devices | devices/createDevice | POST /api/devices |
| devices | devices/updateDevice | PUT /api/devices/{id} |
| devices | devices/deleteDevice | DELETE /api/devices/{id} |
| parts | parts/fetchParts | GET /api/parts |
| parts | parts/createPart | POST /api/parts |
| parts | parts/updatePart | PUT /api/parts/{id} |
| parts | parts/deletePart | DELETE /api/parts/{id} |
| repairs | repairs/fetchRepairs | GET /api/repairs |
| repairs | repairs/fetchRepair | GET /api/repairs/{id} |
| repairs | repairs/createRepair | POST /api/repairs |
| repairs | repairs/changeRepair | POST /api/repairs/{id}/{action} |

changeRepair reçoit { id, action, values }, avec action = assign, diagnosis, quote, decision, start, finish, test, pay ou close. Un thunk unique évite neuf déclarations répétitives. La création client et la connexion sont volontairement des appels Axios directs, puis rechargement Redux par fetchClients ou fetchUser : createAsyncThunk place notamment ses arguments dans meta.arg, donc les mots de passe ne doivent pas être passés à un thunk. La lecture de la liste des techniciens est locale au formulaire.

Chaque thunk émet pending, fulfilled et rejected. Les lectures mettent à jour status/error et items/data (ou detailStatus/detailError/selected). Les mutations de gestion et de réparation suivent mutationId, remplacent/ajoutent/suppriment les éléments concernés, puis laissent useAsyncAction gérer busy, message et erreur via unwrap(). Logout utilise loggingOut.

| Phase d'une lecture de liste | Effet |
|---|---|
| pending | status = loading, error = null, requestId enregistré |
| fulfilled (requête courante) | items = payload, status = succeeded, requestId = null |
| rejected (requête courante) | status = failed, error = payload, requestId = null |

Exemple tiré de useLoadData.js :

```js
const dispatch = useDispatch()
const data = useSelector(selector)
useEffect(() => {
  dispatch(fetchAction())
}, [dispatch, fetchAction])
return { ...data, reload: () => dispatch(fetchAction()).unwrap() }
```

## 4. Actions synchrones

- auth/sessionExpired : action créée par createSlice, remet auth à l'état non connecté avec status succeeded.
- app/reset : type interne utilisé par rootReducer pour reconstruire l'état initial des reducers, pas une action exportée ni dispatchée par l'interface.

Les filtres ne génèrent pas d'action Redux : useQueryFilters modifie l'URL ; les sélecteurs lisent les paramètres. Les changements de langue et thème utilisent le contexte.

## 5. Sélecteurs

Dix sélecteurs nommés exportés, dont quatre créés avec createSelector. Les fonctions d'entrée internes (ex. selectItems dans dashboardSelectors.js) ne sont pas comptées dans ce total. homeForRole, paymentState et availableDocuments sont des fonctions utilitaires, pas des sélecteurs Redux exportés.

| Sélecteur | Fichier | Type |
|---|---|---|
| selectHealth | healthSlice.js | Base |
| selectAuth | authSlice.js | Base |
| selectClients | clientsSlice.js | Base |
| selectDevices | devicesSlice.js | Base |
| selectParts | partsSlice.js | Base |
| selectRepairs | repairsSlice.js | Base |
| selectFilteredRepairs | repairSelectors.js | Mémorisé |
| selectDeviceTypes | repairSelectors.js | Mémorisé |
| selectDashboardStats | dashboardSelectors.js | Mémorisé |
| selectRecentRepairs | dashboardSelectors.js | Mémorisé |

Les sélecteurs de base retournent directement une tranche ; ils n'ont pas besoin de calcul ni de mémorisation supplémentaire. Les sélecteurs dérivés évitent des filtrages, tris et agrégations inutiles tant que leurs entrées ne changent pas. Ils sont déclarés hors des composants.

### Recherche et filtres combinés

RepairList appelle réellement :

```js
const visible = useSelector(state =>
  selectFilteredRepairs(state, filters.q, filters.status, filters.type))
const types = useSelector(selectDeviceTypes)
```

useQueryFilters lit q, status, type et maintient la query string. Le sélecteur combine les trois conditions par ET : recherche insensible à la casse sur les champs identifiant/panne/type/marque/modèle/série/client, égalité du statut et égalité du type. Si un filtre est vide, il n'est pas contraignant. Copier l'URL restitue les critères, sous réserve de l'accès au dossier par l'utilisateur connecté.

### Indicateurs

selectDashboardStats utilise state.repairs.items complet du gérant, sans filtre.

| KPI | Calcul |
|---|---|
| total | items.length |
| active | status différent de CLOTURE |
| successful | test_result = reussi et status REPARE ou CLOTURE |
| revenue | Somme de payment.amount réellement enregistré |

Les sommes sont réalisées en centimes avec BigInt, puis retournées sous forme de chaîne décimale. Aucun BigInt n'est stocké dans Redux. selectRecentRepairs copie le tableau avant de trier par id décroissant et prend cinq éléments.

Exemple pédagogique fictif : 4 dossiers, deux clôturés et deux actifs ; un REPARE réussi et un CLOTURE réussi ; paiements enregistrés 100,00 et 250,50 MAD. KPI : total 4, actifs 2, réussis 2, encaissé 350,50 MAD.

## 6. Démonstration et limites

Dans Redux DevTools, observer fetchRepairs/pending, fulfilled ou rejected, puis changeRepair/fulfilled. Le voyage temporel rejoue l'état client, pas les mutations MySQL ; éviter de présenter un état ancien comme l'état réel du stock. La preuve de démonstration du voyage temporel reste à conserver. À grande échelle, le chargement intégral de dossiers et le filtrage client deviennent coûteux ; une API paginée et des agrégats serveur seraient une évolution, pas une fonctionnalité actuelle.
