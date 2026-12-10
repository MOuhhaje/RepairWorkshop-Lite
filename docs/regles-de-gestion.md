# Règles de gestion — RepairWorkshop Lite

Version 1.0, 10 décembre 2026. Référence : code au commit e183ac4. Les règles ci-dessous décrivent la version implémentée ; elles ne sont pas toutes imposées par l'OFPPT.

## 1. Comptes, données et accès

| ID | Règle | Refus / effet |
|---|---|---|
| RG01 | Un utilisateur a un rôle parmi gérant, technicien et client ; seul le gérant crée/modifie les clients et change leur statut. E-mail unique ; mot de passe haché. | 403 si rôle interdit ; 404 pour une cible non cliente ; 422 si validation échoue. |
| RG02 | Un nouveau client est actif par défaut. La désactivation bloque connexion et API protégée ; les sessions en base sont supprimées. | « Compte désactivé. Contactez le gérant. » ; aucune suppression de l'historique. |
| RG03 | Chaque appareil appartient à un utilisateur de rôle client. | Validation 422 si propriétaire invalide. |
| RG04 | Un appareil ayant un dossier ne peut ni être supprimé ni changer de propriétaire. | « Impossible de supprimer un appareil utilisé dans un dossier. » / « Le propriétaire ne peut pas être changé après la création d’un dossier. » |
| RG05 | Une pièce a une référence unique, un prix non négatif à deux décimales maximum, une quantité entière non négative. Une pièce liée à un devis ne peut être supprimée. | Validation 422 ; « Impossible de supprimer une pièce utilisée dans un devis. » |
| RG06 | Une modification de stock issue de l'interface transmet la quantité initiale ; si la quantité a changé entre-temps, une modification concurrente est refusée. Si seule une autre donnée change, la quantité actuelle est conservée. | « Le stock a changé. Actualisez la liste avant de modifier la quantité. » Le champ reste facultatif pour les appels API directs. |
| RG07 | Le gérant voit tous les dossiers, le technicien uniquement les dossiers affectés, le client uniquement ceux de ses appareils. | 403 « Accès interdit. » ; les données d'encaissement sont exclues de la réponse technicien. |

## 2. Dossiers, devis, interventions

| ID | Règle | Refus / effet |
|---|---|---|
| RG08 | Un appareil ne peut avoir qu'un dossier non clôturé ; ANNULE et ECHEC restent actifs tant que non restitués. | 409 « Dossier actif déjà existant. » |
| RG09 | L'affectation ou réaffectation est réservée au gérant à RECU ou DIAGNOSTIC ; le diagnostic est saisi uniquement par le technicien affecté. | 409 « Action impossible pour ce statut. » ou 403. |
| RG10 | Un devis est créé une seule fois après diagnostic, main-d'œuvre ≥ 0 ; lignes de pièces distinctes, quantités strictement positives, maximum 100 lignes. Devis de main-d'œuvre seule autorisé. | Validation 422 ; « Devis déjà soumis. » (contrôle complémentaire). |
| RG11 | Total calculé en centimes : main-d'œuvre + somme quantité × prix unitaire historique ; maximum 99 999 999,99 MAD. Les prix fournis par le client ne sont pas acceptés. | 422 « Montant du devis trop élevé. » ou erreur de validation. |
| RG12 | Seul le client propriétaire décide une fois sur un devis soumis. Acceptation → ACCEPTE ; refus → ANNULE. | 403 ou 409 ; aucun devis révisé dans Lite. |
| RG13 | Démarrage uniquement si devis accepté et dossier ACCEPTE. | **409 « Devis non accepté. »** |
| RG14 | Toutes les pièces doivent être disponibles au démarrage ; contrôle, décrément et changement d'état sont transactionnels. Aucun stock négatif, aucune sortie partielle. | **409 « Stock insuffisant : [référence]. »** |
| RG15 | Fin des travaux → EN_TEST ; résultat réussi → REPARE, reprise → EN_REPARATION, échec définitif → ECHEC. La reprise ne redéduit pas les pièces. | 409 « Action impossible pour ce statut. » Les pièces consommées restent décomptées en cas d'échec. |

## 3. Encaissement, restitution et documents

| ID | Règle | Refus / effet |
|---|---|---|
| RG16 | Un paiement est enregistré uniquement par le gérant sur un dossier REPARE, test réussi et devis accepté. | 409 « Paiement impossible : réparation non validée. » ou refus de statut. |
| RG17 | Le paiement est unique, positif, exactement égal au devis ; aucun paiement si total nul. | 409 « Montant incorrect. », « Paiement déjà enregistré. » ou « Aucun paiement requis. » ; 422 si montant invalide. |
| RG18 | Restitution d'un dossier REPARE seulement après test réussi, devis accepté et paiement intégral (sauf devis nul, sans paiement). | **409 « Restitution impossible : paiement intégral requis. »** ou « Restitution impossible : test ou devis non validé. » |
| RG19 | Dossier ANNULE ou ECHEC restitué gratuitement, sans paiement existant. La clôture enregistre closed_at et préserve test_result ; aucune réouverture. | 409 « Restitution sans frais impossible : paiement existant. » ou refus de statut. |
| RG20 | Les documents dépendent d'événements enregistrés : réception, devis soumis, paiement enregistré, clôture. Le gérant et le client propriétaire seuls disposent de l'interface d'impression. | Aucun reçu de paiement pour dossier gratuit ; aucune restitution imprimable avant CLOTURE. Impression en lecture seule. |

RG13, RG14, RG18 sont les trois refus prioritaires de la soutenance. Les messages indiqués sont ceux du serveur français ; selon l'ordre des validations, un autre refus applicable peut être renvoyé. Les validations standard utilisent HTTP 422, les conflits métier 409, les accès non authentifiés 401 et les droits insuffisants 403.

## 4. Transitions autorisées

| État avant | Action | Acteur | État après |
|---|---|---|---|
| Aucun dossier actif | Créer | Gérant | RECU |
| RECU / DIAGNOSTIC | Affecter | Gérant | DIAGNOSTIC |
| DIAGNOSTIC | Diagnostiquer | Technicien affecté | ATTENTE_DEVIS |
| ATTENTE_DEVIS | Soumettre devis | Gérant | ATTENTE_ACCORD |
| ATTENTE_ACCORD | Accepter | Client propriétaire | ACCEPTE |
| ATTENTE_ACCORD | Refuser | Client propriétaire | ANNULE |
| ACCEPTE | Démarrer avec stock suffisant | Technicien affecté | EN_REPARATION |
| EN_REPARATION | Terminer travaux | Technicien affecté | EN_TEST |
| EN_TEST | Test réussi | Technicien affecté | REPARE |
| EN_TEST | Reprendre | Technicien affecté | EN_REPARATION |
| EN_TEST | Échec définitif | Technicien affecté | ECHEC |
| REPARE | Encaisser montant exact | Gérant | REPARE |
| REPARE / ECHEC / ANNULE | Restituer sous conditions | Gérant | CLOTURE |

Aucune transition sortante de CLOTURE. Les états du devis sont SOUMIS, ACCEPTE, REFUSE. Le paiement est une relation facultative et non un état technique.

## 5. Indicateurs

| ID | Formule |
|---|---|
| KPI01 | Nombre total de dossiers. |
| KPI02 | Nombre de dossiers dont status est différent de CLOTURE. |
| KPI03 | Nombre de dossiers dont test_result vaut reussi et status vaut REPARE ou CLOTURE. |
| KPI04 | Somme des montants des paiements réellement enregistrés, en MAD, calcul exact en centimes. |

Les cinq derniers dossiers sont triés par identifiant décroissant. Les KPI ne sont pas calculés sur la liste filtrée.

## 6. Traçabilité code et tests

- RG01–RG02 : AuthController, ClientController, ActiveAccount ; AuthTest, ClientStatusTest.
- RG03–RG06 : DeviceController, PartController, ManagementTest.
- RG07–RG15 : RepairController, Quote, RepairTest.
- RG16–RG19 : RepairController, PaymentTest, paymentState.js.
- RG20 : documents.js, PrintDocument.jsx, documents.test.js ; accès aux dossiers contrôlé par RepairController.
- KPI01–04 : dashboardSelectors.js, dashboard.test.js.

Les contrôles concurrentiels sur MySQL ne sont pas démontrés uniquement par les tests SQLite. Les documents sont régénérés avec les libellés actuels ; les prix unitaires du devis sont historiques.
