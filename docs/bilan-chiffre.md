# Bilan chiffré — RepairWorkshop Lite

Référentiel : OFPPT M204/C12, section 4.5. Mesures du dépôt au commit 058994dcf00bda4e560c2726f2e1a22ce879701b, avant le présent commit documentaire. Le code applicatif est celui de e183ac4.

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
| Commits au commit de référence | 46 |

Méthode : 17 fichiers components/ contenant 25 fonctions composants, 9 fichiers pages/ contenant 11 fonctions composants, App.jsx et PreferencesProvider (2 fonctions supplémentaires). main.jsx est un point de montage, pas un composant déclaré. Les lignes des fonctions comprennent la déclaration et l'accolade finale, blancs et commentaires internes inclus ; les imports et fonctions voisines sont exclus. Les sélecteurs d'entrée internes ne sont pas comptés. Les tests passants sont déclarés par le développeur, non rejoués pendant la documentation.

## 2. Commits par personne

| Attribution Git visible | Commits au relevé |
|---|---:|
| MOuhhaje (compte GitHub associé) | 46 |
| Autres comptes identifiés | 0 |

Première et dernière dates d'auteur : 10 décembre 2026, 15:58:40 UTC et 18:39:07 UTC. Tous les commits du relevé portent la même date UTC. Le nombre minimal est dépassé ; la régularité dans le temps et les contributions humaines individuelles ne sont pas démontrées. Ne pas assimiler le compte GitHub à la personne qui a écrit chaque ligne. Actualiser au moment du rendu : git shortlog -sn HEAD et git rev-list --count HEAD.

## 3. Temps et retour d'expérience (à compléter par les membres)

- Temps total estimé réellement consacré, y compris conception, installation, développement, tests et documentation : à renseigner (heures).
- Ce qui a pris le plus de temps : à confirmer par les membres. Les workflows de devis, stock et paiement ont plusieurs règles et transactions ; les difficultés rencontrées sont à décrire personnellement.
- Ce qui a été plus simple que prévu : à confirmer. Les CRUD partagent un composant et des reducers communs ; vérifier si cela correspond au vécu de l'équipe.

La durée entre les premiers et derniers commits n'est pas le temps de travail. Aucun chiffre horaire n'est inventé.

## 4. Ce que nous referions autrement — trame de 15 lignes à personnaliser

Les quinze propositions suivantes sont des pistes fondées sur le code, les audits et les limites observées, **pas un témoignage attribué aux membres**. Chaque membre doit confirmer ou modifier ces lignes selon son expérience réelle avant remise.

1. Fixer dès le début un périmètre réduit et les règles de refus prioritaires.
2. Vérifier la compatibilité des versions et les avis de sécurité avant de choisir les dépendances.
3. Installer et tester un premier déploiement compatible dès le début.
4. Organiser les contributions réelles et les branches avant les modifications partagées.
5. Répartir les commits sur la durée effective du travail.
6. Écrire les tests de transitions du dossier dès la conception des contrôleurs.
7. Tester les accès par rôle et par propriétaire pour chaque opération sensible.
8. Traiter les cas de session expirée dès l'authentification initiale.
9. Concevoir les mises à jour de stock pour éviter les écrasements concurrents.
10. Mutualiser les tableaux et formulaires seulement lorsqu'une duplication apparaît.
11. Définir les données Redux, locales et dérivées avant de créer les slices.
12. Prévoir les traductions et le RTL dès les premiers composants communs.
13. Vérifier les quatre états d'affichage et les scénarios réseau pendant chaque phase.
14. Capturer les preuves de démonstration et les résultats de tests au fur et à mesure.
15. Documenter les limites réelles et relire le code avant de préparer la soutenance.

## 5. État avant remise

Mesures techniques disponibles ; temps estimé, répartition humaine, expérience personnelle et choix des exemples d'utilisation de l'IA à valider par les membres. Le déploiement public reste non validé.
