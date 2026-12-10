# Audit final — RepairWorkshop Lite

Audit statique du code et des fichiers verrouillés, le 10 décembre 2026. Les phases fonctionnelles ont été déclarées opérationnelles avant la refonte ; les sorties complètes des derniers tests ne sont pas disponibles. Cet audit ne vaut pas recette exécutée, test de pénétration ou certification de sécurité.

## Corrections

| Priorité | Constat | Correction |
|---|---|---|
| Haute | Le formulaire de pièce peut contenir une ancienne quantité après consommation de stock. | Quantité initiale envoyée par React, transaction et verrou côté Laravel ; modification du stock rejetée si la quantité initiale n'est plus actuelle. Une modification d'autres champs conserve le stock actuel. |
| Haute | Une session expirée ou un changement de compte peut laisser des données privées en mémoire. | Réinitialisation des domaines privés lors d'un changement d'identité ; traitement des 401 et contrôle des identifiants des requêtes de session. |
| Moyenne | Contrôles d'autorisation répétés dans les transitions de dossier. | Vérification centralisée sous verrou, en conservant les middlewares de rôle. |
| Moyenne | Mot de passe multioctet susceptible de dépasser la limite bcrypt malgré la limite de caractères. | Validation en octets et rejet des caractères nuls à la création d'un client. |
| Moyenne | Structure des lignes de devis insuffisamment explicite. | Liste de lignes contenant uniquement part_id et quantity ; prix calculés côté serveur. |
| Moyenne | Variables d'environnement de tests potentiellement héritées du poste. | APP_ENV, DB_CONNECTION, DB_DATABASE et DB_URL forcés dans phpunit.xml. Exécuter config:clear avant les tests. |
| Faible | Messages génériques en anglais et duplication de traitement Axios. | Traductions des règles de validation utilisées, réutilisation de request.js dans repairsSlice. |

La quantité initiale reste facultative dans l'API pour ne pas casser les appels existants ; les appels directs ne l'envoyant pas restent des mises à jour absolues de stock. Le frontend fourni l'envoie systématiquement lors d'une modification.

## Périmètre conservé

- Laravel MVC, relations Eloquent, sessions Sanctum, transactions et contraintes référentielles.
- React JavaScript, Bootstrap, Router v6, Redux Toolkit et six slices (auth, health, clients, devices, parts, repairs). Les règles métier restent côté serveur.
- Paiements intégraux et uniques, devis immuables, stock déduit une seule fois, contrôle d'accès par rôle et propriété, clôture après paiement ou sans frais selon le résultat.
- Aucun nouveau paquet, aucune migration supplémentaire. Les routes de santé et de vérification des droits sont conservées pour les tests et le diagnostic.
- 41 tests Laravel et 43 tests Vitest attendus après les ajouts. Les huit nouveaux tests ne sont pas exécutés dans l'environnement d'audit.

## Risques et limitations restants

1. Le verrou npm contient react-router et react-router-dom 6.30.6. GHSA-x8j4-g9rr-8j87 (gravité élevée, correction v7.18.3 sur la branche 7) et GHSA-wrjc-x8rr-h8h6 (correction v7.18.0) affectent cette version. Les avis officiels sont consultables sur https://github.com/advisories/GHSA-x8j4-g9rr-8j87 et https://github.com/advisories/GHSA-wrjc-x8rr-h8h6. Pas de déploiement public tant qu'une version compatible corrigée ou une dérogation permettant une version majeure sécurisée n'a pas été obtenue. Exécuter les audits des dépendances complets avant livraison.
2. Le lock Composer inclut Symfony 8.2.1 et exige PHP >= 8.4.1 ; la contrainte racine est plus permissive. Le README précise le minimum reproductible. Pas de modification du lock sans Composer.
3. Le chargement intégral des dossiers est volontaire pour ce mini-projet et ses KPI. À grande échelle, prévoir pagination et agrégations côté serveur.
4. Les tests SQLite ne prouvent pas les propriétés de concurrence MySQL ; tester les mises à jour de stock simultanées sur MySQL.
5. Redux DevTools est utile pour la soutenance ; son historique peut contenir des données de démonstration. Ne pas utiliser de données réelles ni publier une application de démonstration sans sécuriser son environnement.
6. Les tests navigateur, l'audit complet des dépendances, le build et le test du serveur arrêté restent à refaire. Les comptes de démonstration sont réservés à local/testing.
7. Les 20 commits sont atteints en nombre mais la répartition dans le temps n'est pas prouvée. Captures d'écran réelles, document final, bilan et déploiement restent à livrer.

## Validation à effectuer

Depuis backend : php artisan config:clear, php artisan test, composer audit. Depuis frontend : npm test, npm run build, npm audit. Tester deux sessions (gérant et technicien) sur le même stock, changer de compte et vérifier les listes, puis contrôler les quatre KPI et la navigation avec filtres. Ne pas utiliser migrate:fresh sur la base de démonstration.
