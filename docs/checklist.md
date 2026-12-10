# Checklist de conformité OFPPT

Toutes les cases restent à valider par une preuve réelle.

- [ ] Au moins quatre entités reliées (7 tables prévues).
- [ ] Deux CRUD complets : appareils, pièces, y compris suppression sans dépendances.
- [ ] Trois refus métier avec messages clairs ; vérifier côté serveur.
- [ ] Quatre KPI calculés ; vérification manuelle d'un KPI.
- [ ] Recherche + statut + type combinables via createSelector et URL ; copie de l'URL dans un nouvel onglet.
- [ ] Authentification et deux rôles réellement différents au minimum (3 prévus).
- [ ] API Laravel opérationnelle.
- [ ] Redux configureStore, createSlice par domaine, createAsyncThunk (3 états), Provider, useSelector/useDispatch.
- [ ] Sélecteurs externes dont au moins un mémorisé ; aucune liste filtrée en Redux.
- [ ] Router v6 : au moins 6 routes, useParams, protection, Outlet, 404.
- [ ] Bootstrap, animation, asset importé depuis src/assets.
- [ ] Deux hooks personnalisés utilisés chacun deux fois.
- [ ] Au moins six tests passants (filtre combiné, KPI, accès, devis refusé, stock insuffisant, paiement invalide, restitution bloquée).
- [ ] Tous écrans de données : chargement, erreur, vide, rempli ; serveur arrêté et réessai.
- [ ] Déploiement et F5 sur route interne.
- [ ] 20 commits réels minimum répartis pendant le projet.
- [ ] Document de conception final 3–6 pages, avec croquis, arbre des composants et props.
- [ ] README : projet 3 lignes, 3 captures, installation, comptes de test, réalisé/non réalisé, bugs, architecture, répartition.
- [ ] Bilan réel : composants, slices, thunks, sélecteurs dont mémorisés, tests, plus long composant, commits par personne, temps et retour d'expérience 15 lignes.
- [ ] Démo 15 min : 2 rôles, CRUD, refus, filtres, URL, KPI, serveur arrêté, F5, voyage dans le temps Redux DevTools.
- [ ] Binôme et répartition confirmés ; dérogation éventuelle auprès du formateur ; savoir expliquer le code et l'usage de l'IA.
