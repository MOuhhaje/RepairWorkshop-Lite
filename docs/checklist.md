# Checklist de conformité OFPPT — état après validation locale déclarée

Légende : « confirmé » = résultat communiqué par le développeur ; « implémenté » = code présent, validation complète à faire. Ne pas confondre présence du code et preuve de fonctionnement.

## Fonctionnel et technique

| Exigence | État / preuve |
|---|---|
| Au moins quatre entités reliées | 7 entités métier implémentées ; migration active confirmée |
| Deux CRUD complets | Appareils et pièces ; tests backend phase 4 confirmés |
| Trois refus métier explicites | Devis non accepté, stock insuffisant, paiement incorrect, restitution impayée ; 97 tests passants déclarés |
| Quatre indicateurs calculés | Dashboard et sélecteur implémentés ; fonctionnement déclaré, preuve manuelle à conserver |
| Recherche + deux filtres combinables dans URL | q, status, type via useQueryFilters et createSelector ; phase 5 vérifiée manuellement, nouvel onglet à contrôler |
| Authentification et au moins deux rôles | Trois rôles, tests et connexion confirmés phase 3 |
| API Laravel | Fonctionnement déclaré validé jusqu'à la recette finale |
| Redux Toolkit | configureStore, Provider, slices, thunks à trois états, useSelector/useDispatch présents |
| Sélecteurs externes et mémorisés | Filtres, types, KPI et dossiers récents dérivés sans stockage de liste filtrée |
| React Router v6, six routes, useParams, protection, Outlet, 404 | Implémenté ; conserver v6 conformément au cahier, vulnérabilités non résolues |
| Bootstrap, animation, asset src/assets | Présents dans le code ; vérifier visuellement |
| Deux hooks utilisés chacun au moins deux fois | useLoadData sur plusieurs écrans et useQueryFilters sur deux listes |
| Six tests passants minimum | 97 déclarés passants (46 backend + 51 frontend) par le développeur |
| Quatre états sur chaque écran de données | Implémentés ; test exhaustif serveur coupé et réessai à faire |

## Livraison

- [ ] Déploiement public et F5 sur route interne : bloqué par les avis de sécurité React Router v6 ; obtenir une solution sécurisée compatible ou une dérogation du formateur.
- [ ] Au moins 20 commits répartis sur la période : 47 commits observés sur main au commit 5a0ee0c, tous datés du 10/12/2026 ; le nombre est atteint mais la répartition dans le temps n'est pas démontrée. Ne pas fabriquer l'historique.
- [x] Document de conception final produit séparément en PDF/Word (6 pages). Rubrique organisation actualisée.
- [ ] README : neuf rubriques rédigées, contribution individuelle confirmée ; ajouter les trois captures réelles.
- [x] [Bilan chiffré](bilan-chiffre.md) : mesures du dépôt, 28 h estimées, contribution et retour d'expérience validés par Oussama MOUHHAJE.
- [x] Travail individuel : Oussama MOUHHAJE, ensemble des tâches, 28 heures estimées.

## Validation locale finale

1. Lancer les migrations sans effacer les données : php artisan migrate.
2. Exécuter php artisan test (46 tests attendus), npm test (51 tests attendus), npm run build.
3. Tester le dashboard vide puis avec des dossiers payés, impayés, annulés, échoués et clôturés ; recalculer les quatre KPI à la main.
4. Combiner recherche, statut et type, copier l'URL dans un nouvel onglet et actualiser.
5. Arrêter Laravel pendant une consultation, vérifier le message et le bouton Réessayer ; redémarrer Laravel et réessayer.
6. Vérifier toutes les pages sur écran étroit, les états vides, le 404, les droits des rôles et les actions Redux dans DevTools.
7. Capturer les résultats réels pour la livraison. Vérifier npm audit et composer audit sans désactiver les contrôles.

## Soutenance (15 minutes)

2 min problème et utilisateurs ; 6 min démonstration avec Redux DevTools (deux rôles, CRUD, refus métier, filtres, URL copiée, KPI vérifié, serveur arrêté, F5 en ligne, voyage dans le temps) ; 2 min retour d'expérience ; 5 min questions. Préparer l'explication du code, les choix Redux/local/calculé et les exemples d'usage de l'IA. Les deux membres parlent si travail en binôme.

## Extension avant livraison

- [x] Activer/désactiver un client, vérifier connexion et session existante, puis réactiver.
- [x] Vérifier le thème sombre et la persistance après actualisation.
- [x] Vérifier FR/EN/AR, la direction RTL, les formulaires, tableaux et messages de validation.

## Documents imprimables

- [x] Impression des quatre documents déclarée validée ; contrôle spécifique FR/EN/AR et thème sombre à documenter.
- [ ] Vérifier les devis longs (plusieurs pages), les prix historiques et l’absence de reçu avant paiement.
- [ ] Vérifier les droits gérant/client et la restitution gratuite sans reçu de paiement.

## Documentation fonctionnelle

- [x] [Cahier des charges fonctionnel](cahier-des-charges-fonctionnel.md) et [règles de gestion](regles-de-gestion.md).
- [x] [Source de conception synchronisée](conception.md) avec code e183ac4.
- [x] UML détaillés : [13 sources PlantUML](uml/README.md).
- [ ] Exporter et vérifier graphiquement les 13 sources UML si elles sont jointes en annexe ; conception synthétique déjà mise en pages.

## Documentation technique

- [x] [Architecture, routes, composants et hooks](architecture-technique.md).
- [x] [État Redux, local et calculé, actions et sélecteurs](redux.md).
- [x] [API et sécurité](api-et-securite.md).
- [x] Éléments obligatoires synthétisés dans le document de conception de 6 pages ; preuves de livraison encore à compléter.

## Préparation de la soutenance et du déploiement

- [x] [Guide de soutenance](soutenance.md) : neuf actions imposées, onze questions, fichiers à maîtriser.
- [x] [Préparation du déploiement](deploiement.md) : blocage Router v6 vérifié, conditions de production documentées.
- [ ] Répéter la démonstration et réunir les preuves ; F5 en ligne non validé.
