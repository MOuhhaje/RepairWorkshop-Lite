# Bilan chiffré — RepairWorkshop Lite

Référentiel : OFPPT M204/C12, section 4.5. Mesures du dépôt au commit 5a0ee0c566c437ab3847baa7d290fa39fd18c6df, avant le présent commit documentaire. Le code applicatif est celui de e183ac4.

## 1. Mesures vérifiables

| Indicateur | Valeur |
|---|---:|
| Composants React nommés, fonctions internes incluses | 38 |
| Fichiers JSX contenant ces composants (hors main.jsx) | 28 |
| Slices Redux | 6 |
| Thunks createAsyncThunk | 18 |
| Sélecteurs Redux nommés exportés | 10 |
| Dont mémorisés createSelector | 4 |
| Tests Laravel | 46 |
| Tests Vitest | 51 |
| Tests totaux déclarés passants | 97 |
| Plus long composant : CrudPage (lignes 23–101) | 79 lignes |
| Plus long fichier de composants : RepairDetail.jsx | 107 lignes |
| Hooks personnalisés | 4 |
| Commits au commit de référence | 47 |

Méthode : 17 fichiers components/ contenant 25 fonctions composants, 9 fichiers pages/ contenant 11 fonctions composants, App.jsx et PreferencesProvider (2 fonctions supplémentaires). main.jsx est un point de montage, pas un composant déclaré. Les lignes des fonctions comprennent la déclaration et l'accolade finale, blancs et commentaires internes inclus ; les imports et fonctions voisines sont exclus. Les sélecteurs d'entrée internes ne sont pas comptés. Les tests passants sont déclarés par le développeur, non rejoués pendant la documentation.

## 2. Commits par personne

| Attribution Git visible | Commits au relevé |
|---|---:|
| MOuhhaje (compte GitHub associé) | 47 |
| Autres comptes identifiés | 0 |

Première et dernière dates d'auteur : 10 décembre 2026, 15:58:40 UTC et 18:47:48 UTC. Tous les commits du relevé portent la même date UTC. Le nombre minimal est dépassé ; la régularité dans le temps et les contributions humaines individuelles ne sont pas démontrées. Ne pas assimiler le compte GitHub à la personne qui a écrit chaque ligne. Actualiser au moment du rendu : git shortlog -sn HEAD et git rev-list --count HEAD.

## 3. Temps et retour d'expérience

### Organisation et contribution

Oussama MOUHHAJE déclare avoir réalisé le projet individuellement et pris en charge toutes les tâches : analyse fonctionnelle, conception UML et technique, installation, backend, frontend, Redux, intégration, tests, corrections, interface et documentation. L'aide de ChatGPT a été utilisée au cours de ces travaux ; le réalisateur a exécuté et validé la recette locale. L'autorisation de travailler individuellement reste à confirmer auprès du formateur.

### Temps de travail

Durée estimée par le réalisateur : une semaine, quatre heures par jour, soit **28 heures** (7 × 4). Cette estimation inclut la conception, la configuration, le développement, les tests et la documentation. Elle n'est pas un relevé horaire ; la durée entre les commits ne mesure pas le temps de travail effectif.

### Ce qui a pris le plus de temps

Le réalisateur a validé le retour d'expérience suivant :

- L'installation et la configuration de l'environnement Laravel, React et MySQL.
- La résolution des problèmes de compatibilité entre PHP, Composer et les dépendances.
- La configuration de SQLite pour l'exécution des tests Laravel.
- L'identification et la correction des erreurs détectées par les tests automatisés.
- La gestion des vulnérabilités des dépendances npm, tout en respectant l'obligation d'utiliser React Router v6.
- La synchronisation des données entre le frontend, Redux Toolkit et l'API Laravel.
- La gestion des transactions pour éviter les incohérences de stock et de paiement.
- L'implémentation des règles métier et des transitions entre les différents états d'une réparation.
- L'adaptation de l'interface aux trois langues, notamment la gestion du sens RTL pour l'arabe.
- La simplification du code tout en préservant les fonctionnalités et la sécurité de l'application.

Les problèmes d'installation et de tests ont notamment nécessité la mise à jour de Composer, l'activation des extensions SQLite de PHP et des corrections de validation. Les vulnérabilités React Router restent non résolues.

### Ce qui a été plus simple que prévu

La réalisation des interfaces CRUD a été plus simple que prévu grâce à la réutilisation des composants React. L'utilisation d'Eloquent a facilité la gestion des relations entre les entités et les opérations sur la base de données.

Redux Toolkit a également simplifié la gestion de l'état global et des requêtes asynchrones. Bootstrap a permis de réaliser rapidement une interface responsive. Enfin, l'utilisation des fonctionnalités natives du navigateur a facilité l'impression des documents sans installer de bibliothèque PDF supplémentaire.

## 4. Ce que je referais autrement — 15 lignes

Retour d'expérience validé par Oussama MOUHHAJE :

1. Si je devais refaire ce projet, je commencerais par mieux définir le périmètre fonctionnel.
2. Je vérifierais la compatibilité des technologies avant leur installation.
3. Je préparerais l'environnement de développement et de test dès le départ.
4. Je définirais précisément les règles métier avant de commencer le développement.
5. Je consacrerais davantage de temps à la conception de la base de données.
6. Je définirais la structure Redux avant de développer les interfaces.
7. J'éviterais la duplication du code grâce aux composants réutilisables.
8. Je développerais les fonctionnalités progressivement.
9. J'écrirais les tests automatisés en parallèle du développement.
10. Je vérifierais régulièrement les vulnérabilités des dépendances.
11. Je préparerais l'internationalisation dès la création des premiers composants.
12. Je testerais les différents états de l'interface après chaque fonctionnalité.
13. Je répartirais davantage les commits sur la durée du projet.
14. Je rédigerais la documentation au fur et à mesure du développement.
15. Enfin, je préparerais le déploiement plus tôt afin d'anticiper les difficultés techniques.

## 5. État avant remise

Bilan complété avec les mesures du dépôt et les informations personnelles confirmées par le réalisateur. Les 28 heures restent estimées. L'autorisation du travail individuel, les captures réelles, la démonstration de la régularité des commits et le déploiement public restent à valider. Les exemples d'utilisation de l'IA seront préparés pour la soutenance. Le document de conception paginé doit être synchronisé avec l'organisation désormais déclarée.
