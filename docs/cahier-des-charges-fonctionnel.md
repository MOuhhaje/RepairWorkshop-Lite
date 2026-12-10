# Cahier des charges fonctionnel — RepairWorkshop Lite

**Version 1.0 — 10 décembre 2026** | OFPPT, DDWFS 2e année, M204/C12  
Référentiel : MINI-PROJET-Cahier-des-charges.pdf, p. 1–4, formateur Khalid MZIBRA.  
Référence d'implémentation : commit e183ac499b0c1e5eb6d8685d0c1d136b0e7db10e.  
État : périmètre réalisé et validation locale déclarée par le développeur (97 tests passants, build et neuf contrôles finaux sur dix). Déploiement public non validé.

## 1. Contexte et finalité

Sujet retenu parmi les quatre proposés : gestion d'un atelier de réparation (clients, appareils, interventions, pièces, devis). RepairWorkshop Lite, interface RepairFlow, est une application web pédagogique pour un atelier fictif de réparation électronique. Le fonctionnement manuel supposé repose sur des registres, des devis séparés et des tableurs : risque de perte d'informations, double saisie, difficulté à suivre les interventions et à rapprocher les coûts et encaissements. Aucun entretien réel, volume d'activité ou gain chiffré n'est établi.

Objectifs : centraliser les dossiers ; rendre visible leur avancement ; calculer les devis et encaissements ; contrôler le stock ; permettre au client de décider et suivre sa réparation ; limiter les opérations non autorisées ; fournir des justificatifs imprimables.

## 2. Acteurs

| Acteur | Besoin |
|---|---|
| Gérant | Administrer les clients, appareils et pièces ; réceptionner et affecter ; établir les devis ; enregistrer les paiements et restitutions ; suivre les indicateurs. |
| Technicien | Voir ses dossiers affectés, diagnostiquer, démarrer les travaux et enregistrer les tests. |
| Client | Consulter ses dossiers, accepter/refuser ses devis, consulter ses paiements et imprimer ses documents. |

Le gérant cumule les fonctions de réception et de gestion du stock. Aucune inscription publique ; les comptes clients sont créés par le gérant.

## 3. Exigences fonctionnelles

Les identifiants BF permettent de rattacher les futures maquettes, cas d'utilisation et tests aux besoins. Les fonctions suivantes sont présentes dans la version de référence.

| ID | Fonction / acteur | Critère d'acceptation |
|---|---|---|
| BF01 | Connexion et déconnexion — tous | Accès à l'espace adapté au rôle ; identifiants invalides refusés ; session protégée. |
| BF02 | Comptes clients — gérant | Créer, consulter, rechercher, modifier nom/e-mail, activer/désactiver ; pas de suppression ni de changement de rôle. |
| BF03 | Appareils — gérant | CRUD complet ; rattachement à un client ; recherche ; suppression si aucun dossier lié. |
| BF04 | Pièces — gérant | CRUD complet ; référence unique, prix, quantité ; suppression si aucun devis lié. |
| BF05 | Réception — gérant | Créer un dossier RECU pour un appareil et sa panne ; refuser un second dossier actif. |
| BF06 | Affectation — gérant | Sélectionner un technicien à l'état RECU ou DIAGNOSTIC ; passer à DIAGNOSTIC. |
| BF07 | Diagnostic — technicien affecté | Enregistrer un diagnostic non vide ; passer à ATTENTE_DEVIS. |
| BF08 | Devis — gérant | Soumettre un devis unique avec main-d'œuvre et zéro à cent lignes de pièces ; calcul serveur à partir des prix historiques ; afficher le total. |
| BF09 | Décision — client propriétaire | Accepter ou refuser une seule fois ; passer à ACCEPTE ou ANNULE. |
| BF10 | Démarrage — technicien affecté | Exiger un devis accepté et un stock suffisant ; déduire les pièces une seule fois ; passer à EN_REPARATION. |
| BF11 | Travaux et tests — technicien affecté | Passer à EN_TEST, puis REPARE, ECHEC ou reprendre les travaux sans nouveau décrément. |
| BF12 | Paiement — gérant | Enregistrer un montant positif, unique et égal au devis accepté après test réussi ; aucun paiement partiel. |
| BF13 | Restitution — gérant | Clôturer après paiement intégral ou gratuitement si devis nul, refusé ou échec définitif ; conserver la date et le résultat. |
| BF14 | Suivi des dossiers — trois rôles | Listes et détails limités aux droits ; recherche par numéro, panne, type, marque, modèle, série ou client ; filtres statut et type combinables dans l'URL. |
| BF15 | Dashboard — gérant | Quatre KPI calculés sur tous les dossiers : total, actifs, réussis, montant encaissé ; cinq dossiers récents. |
| BF16 | Documents — gérant/client propriétaire | Bon de réception après réception, devis après soumission, reçu après paiement, bon de restitution après clôture ; aperçu, impression A4 ou PDF navigateur. |
| BF17 | Préférences — tous | Basculer clair/sombre et FR/EN/AR ; RTL pour l'arabe ; conserver le choix dans le navigateur. |

## 4. Matrice des droits

| Fonction | Gérant | Technicien | Client |
|---|---|---|---|
| Comptes clients, appareils, pièces | Gestion | Non | Non |
| Dossiers | Tous | Affectés | Propres |
| Réception, affectation, devis | Écriture | Lecture du dossier affecté | Lecture du dossier propre |
| Diagnostic, démarrage, tests | Lecture | Écriture si affecté | Lecture |
| Décision du devis | Lecture | Lecture | Décision sur son devis |
| Paiement / restitution | Enregistrement | Pas de données de paiement | Lecture du paiement et de la clôture |
| Documents | Tous les dossiers | Non | Dossiers propres |
| Tableau de bord | Oui | Non | Non |
| Langue et thème | Oui | Oui | Oui |

Les droits d'accès aux données et mutations sont vérifiés par Laravel, et non seulement par les routes ou boutons React.

## 5. Règles de gestion

Référentiel détaillé : [regles-de-gestion.md](regles-de-gestion.md). Trois refus à démontrer en priorité : devis non accepté, stock insuffisant, restitution sans paiement intégral. Ces trois situations satisfont l'exigence minimale OFPPT de refus explicites. Les autres règles complètent le périmètre retenu.

## 6. Exigences non fonctionnelles et contraintes académiques

| ID | Exigence | Critère / preuve |
|---|---|---|
| ENF01 | Sécurité des accès | Session Sanctum, CSRF, hachage des mots de passe, limitation des tentatives, contrôle des rôles et de la propriété, comptes inactifs bloqués. |
| ENF02 | Intégrité | Clés étrangères, références uniques, transactions et verrouillage pour stock, dossiers et paiement ; validation serveur. |
| ENF03 | Ergonomie | Bootstrap, interface responsive, états chargement/erreur/vide/rempli, confirmations et messages de refus, thème clair/sombre. |
| ENF04 | Internationalisation | FR/EN/AR, RTL, validation localisée ; données saisies non traduites. |
| ENF05 | Maintenabilité | Laravel MVC, React JavaScript, composants et hooks partagés ; Redux Toolkit avec slices/thunks et sélecteurs externes mémorisés ; aucune liste filtrée stockée. |
| ENF06 | Navigation | React Router v6 : routes paramétrées, protégées, imbriquées, 404 ; recherche et filtres URL. |
| ENF07 | Vérification | Au moins six tests passants ; 46 Laravel et 51 frontend déclarés passants localement. |
| ENF08 | Livraison | Déploiement en ligne, F5 interne, README, au moins 20 commits répartis sur la période, conception 3–6 pages, bilan et soutenance. |

Les points ENF03 et ENF06 liés à la démonstration serveur arrêté, voyage temporel DevTools, URL copiée et F5 en ligne restent à documenter par des preuves. Aucun temps de réponse, taux de disponibilité ou capacité maximale mesurée n'est revendiqué. La liste intégrale des dossiers est adaptée à un petit jeu de données pédagogique ; pagination et agrégations serveur seraient nécessaires à plus grande échelle.

## 7. Hors périmètre

Multi-ateliers, gestion autonome des techniciens, inscription libre, réinitialisation et vérification d'e-mail, rôles dynamiques, historique avancé/audit, notifications, réservations de stock, valorisation CUMP, versions de devis, remises, taxes, factures fiscales, paiement en ligne, remboursement, paiement partiel, frais autonomes de diagnostic, retour automatique en stock, archives PDF immuables. Les justificatifs imprimables ne sont pas des factures fiscales. La désactivation d'un client ne clôture pas ses dossiers et n'empêche pas le gérant de gérer son historique.

## 8. Réception et limites

Le développeur a confirmé les 46 tests Laravel, 51 tests frontend, build, comptes actifs/inactifs, thèmes, langues et quatre documents imprimés. Ces résultats sont déclaratifs ; ils n'ont pas été réexécutés dans l'environnement de rédaction. React Router v6 est conservé conformément au référentiel ; les vulnérabilités signalées restent non résolues et empêchent de considérer la livraison publique comme validée. La répartition réelle du travail, les captures, le bilan chiffré et la régularité temporelle des commits doivent être renseignés à partir de preuves réelles.

## 9. Sources de traçabilité

- Cahier OFPPT : §1 sujet ; §2 minima fonctionnels, techniques et livraison ; §4.1 conception ; §4.4–4.5 README et bilan ; §5 soutenance.
- Code : backend/routes/api.php, backend/routes/web.php, contrôleurs Auth/Client/Device/Part/Repair ; middleware ActiveAccount et RoleMiddleware ; migrations ; frontend/src/App.jsx, store/repairSelectors.js, store/dashboardSelectors.js, documents.js, preferences.jsx.
- Validation : confirmation de l'utilisateur du 10 décembre 2026 (9/10, sécurité routeur non résolue).
