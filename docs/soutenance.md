# Préparation de la soutenance — RepairWorkshop Lite

Oussama MOUHHAJE — OFPPT DDWFS, M204/C12. Durée maximale : 15 minutes. Source : cahier des charges §5.1–5.3 (p. 3–4). Guide de préparation, non preuve de recette. Code applicatif e183ac4 ; documentation vérifiée sur main au commit 8089570.

## 1. Avant la soutenance

- Démarrer MySQL, Laravel et Vite ; vérifier les trois comptes fictifs et préparer deux ou trois profils de navigateur distincts (sessions séparées).
- Ouvrir Redux DevTools dans la session gérant ; préparer l'onglet de code et les terminaux. Vérifier les tests et le build, sans effacer les données.
- Utiliser une base locale de démonstration distincte des données personnelles. Préparer les dossiers et pièces à l'avance via l'interface. Les identifiants réels et les KPI dépendent de la base utilisée.
- Pour démontrer le refus de stock, préparer un dossier ACCEPTE affecté au technicien, avec une ligne exigeant deux unités et un stock de une unité. Le devis ne réserve pas le stock. Le bouton de démarrage est disponible sur le dossier accepté ; Laravel refusera le démarrage. Vérifier que le stock et le statut restent inchangés.
- Préparer un appareil fictif sans dossier pour un CRUD complet (création, lecture, modification et suppression).
- Préparer des réparations de plusieurs types et statuts, ainsi qu'un dossier payé. Choisir un filtre retournant au moins un résultat.
- Capturer les trois écrans requis selon [les instructions](screenshots/README.md). Le déploiement et le F5 en ligne restent bloqués ; ne pas présenter le F5 local comme preuve en ligne.

## 2. Déroulement (15 min)

### 00:00–02:00 — Problème et utilisateurs (sans technique)

« RepairFlow est une application destinée à un atelier de réparation électronique. Un suivi manuel peut rendre difficile la recherche des dossiers, le contrôle des pièces et la coordination entre l'atelier et le client. Le projet centralise ces informations et encadre le parcours de la réception à la restitution.

Le gérant organise les dossiers, les devis, les stocks et les paiements. Le technicien consulte ses interventions, réalise le diagnostic et les tests. Le client suit son appareil et accepte ou refuse le devis. L'objectif est d'éviter les erreurs de suivi et d'empêcher les opérations qui ne respectent pas les règles de l'atelier. »

### 02:00–08:00 — Démonstration en direct

| Temps relatif à la soutenance | Action et preuve |
|---|---|
| 02:00–02:40 | Connexion gérant puis technicien dans un profil séparé. Comparer navigation, accès et dossiers affectés. |
| 02:40–03:35 | CRUD appareil : créer un appareil fictif, vérifier sa présence, modifier le modèle, supprimer l'appareil sans dépendance. Observer pending/fulfilled dans Redux DevTools. |
| 03:35–04:15 | Technicien : démarrer le dossier accepté avec stock insuffisant. Montrer le message explicite et l'état inchangé. |
| 04:15–05:05 | Gérant : combiner recherche, statut, type ; copier l'URL filtrée et l'ouvrir dans un nouvel onglet de la même session. |
| 05:05–05:45 | Dashboard : vérifier manuellement le nombre de dossiers actifs ou la somme de paiements à partir des données préparées. |
| 05:45–06:35 | Arrêter Laravel (Ctrl+C dans son terminal local, laisser Vite actif). Depuis une liste, provoquer un nouveau chargement, observer l'erreur ; relancer Laravel et cliquer Réessayer. |
| 06:35–07:00 | F5 sur une route interne de l'application en ligne après déploiement validé. Si non disponible, annoncer honnêtement le blocage ; le F5 local ne remplace pas l'exigence. |
| 07:00–08:00 | Redux DevTools : utiliser une lecture de données (ex. fetchRepairs), remonter à pending puis revenir à fulfilled. Expliquer que le voyage temporel ne réécrit pas MySQL. |

Préparer les profils et les états avant le départ ; répéter le scénario avec un chronomètre. Si le temps le permet, montrer le troisième rôle client et un document imprimable, sans sacrifier les neuf obligations.

### 08:00–10:00 — Retour d'expérience

« J'ai consacré environ 28 heures au projet sur une semaine. L'installation et les tests ont demandé du temps : versions PHP/Composer, extensions SQLite et correction des erreurs. Les composants React réutilisables, Eloquent et Redux Toolkit ont facilité le développement. Si je devais recommencer, je vérifierais plus tôt les dépendances, je préparerais les tests et le déploiement dès le début, et je documenterais les preuves de validation au fur et à mesure. »

Le bilan détaillé et les quinze lignes validées sont dans [bilan-chiffre.md](bilan-chiffre.md).

### 10:00–15:00 — Questions du formateur

## 3. Les onze questions du cahier des charges

1. **Pourquoi Redux plutôt que state local ?** Les listes et la session sont partagées et asynchrones ; un formulaire ou un message temporaire n'est utile qu'au composant. Les mots de passe restent locaux pour ne pas apparaître dans les actions/DevTools.
2. **Quelle donnée du store pourrait être supprimée car calculable ?** La liste filtrée et les KPI sont déjà calculés, donc absents du store. Le détail selected peut contenir une ressource également présente dans items, mais il correspond à un chargement individuel et doit être synchronisé. Ne pas supprimer arbitrairement des données serveur.
3. **Si un troisième rôle était demandé ?** Il y en a déjà trois. Pour un quatrième rôle, il faudrait préciser les droits, puis adapter les routes et contrôles Laravel, le seeder si besoin, homeForRole, App, Layout, les actions conditionnelles et tests concernés. Le nombre exact dépend du périmètre du nouveau rôle, pas de l'ajout d'un simple libellé.
4. **Fichier dont tu es le moins fier ?** Proposition à choisir personnellement : CrudPage.jsx, le plus long composant (79 lignes). Il mutualise beaucoup de tâches ; si les formulaires devenaient plus complexes, extraire davantage la logique de formulaire sans multiplier les abstractions.
5. **Expliquer dix lignes choisies au hasard.** Lire les fichiers indiqués en section 4 et expliquer chaque variable, entrée, sortie, condition, erreur possible et appel suivant. Cette question est la priorité.
6. **Pourquoi mémoriser ce sélecteur ?** selectFilteredRepairs filtre et produit un nouveau tableau ; createSelector réutilise le résultat quand les entrées restent stables. selectAuth retourne directement une référence de tranche et n'a pas besoin de calcul.
7. **Redux sur trois écrans ?** Pas systématiquement ; un état local ou un contexte suffit si les données sont peu partagées. Ici le cahier l'impose et les listes, la session, les mutations et les KPI justifient son usage.
8. **10 000 enregistrements ?** Le chargement intégral, le poids des réponses et le rendu des tableaux risquent de devenir coûteux. Ajouter pagination/filtres serveur, index adaptés et agrégats serveur globaux ; mesurer avant d'optimiser.
9. **Route protégée = sécurité réelle ?** Non. ProtectedRoute contrôle l'interface ; Laravel authentifie la session, vérifie le compte actif, le rôle et la propriété/affectation. Tester les accès directs à l'API.
10. **Désaccord en équipe ?** Projet individuel. Expliquer plutôt un arbitrage effectivement rencontré : conserver le périmètre réduit et éviter une architecture trop complexe ; ne pas inventer un désaccord.
11. **Usage de l'IA ?** ChatGPT a assisté la conception, le code, les tests proposés et la documentation. Montrer trois échanges réels : un gardé, un corrigé, un refusé. Pistes à retrouver dans les conversations : proposition de composants CRUD partagés ; correction de la gestion du stock ou des sessions ; rejet de la documentation WBS/Gantt/PERT non requise. Ne pas présenter une reconstitution comme une citation originale.

## 4. Fichiers à savoir expliquer

| Fichier | Notions à maîtriser |
|---|---|
| frontend/src/main.jsx | Provider, BrowserRouter, PreferencesProvider |
| frontend/src/store/store.js | configureStore, combineReducers, rootReducer, intercepteurs 401 |
| frontend/src/store/repairsSlice.js | createAsyncThunk, pending/fulfilled/rejected, requestId, changeRepair |
| frontend/src/store/crudCases.js | Reducers mutualisés, ajout/modification/suppression immuables via Immer |
| frontend/src/store/repairSelectors.js | createSelector, filtres cumulés |
| frontend/src/store/dashboardSelectors.js | KPI, calcul exact en centimes, copie avant sort |
| frontend/src/hooks/useQueryFilters.js | useSearchParams, URLSearchParams, replace |
| frontend/src/hooks/useLoadData.js | useEffect, dispatch, useSelector, reload |
| frontend/src/components/ProtectedRoute.jsx | Navigate, Outlet, contrôle rôle frontend |
| frontend/src/components/DataState.jsx | Quatre états et réessai |
| backend/app/Http/Controllers/RepairController.php | Autorisation, transitions, transactions, stock et paiement |
| backend/app/Models/Quote.php | Prix historiques, centimes et total dérivé |

Exercice : prendre dix lignes de chacun de ces fichiers, les expliquer sans lire le commentaire, puis les relier à une action réellement visible dans l'application.

## 5. Vérification finale

La recette 97 tests passants est déclarée par le développeur ; les preuves de soutenance ne sont pas encore toutes réalisées. Cocher les neuf actions de §5.2 seulement après répétition. Le F5 en ligne est bloqué par les vulnérabilités Router v6 ; consulter [préparation du déploiement](deploiement.md).
