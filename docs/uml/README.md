# Conception UML finale — RepairWorkshop Lite

Version 1.0 — 10 décembre 2026. Modèle établi à partir du code applicatif e183ac4 et des documents fonctionnels synchronisés 75f913c : [CDCF](../cahier-des-charges-fonctionnel.md), [règles de gestion](../regles-de-gestion.md), [conception](../conception.md).

## Index des sources PlantUML

| Fichier | Objet | Traçabilité |
|---|---|---|
| [01-cas-utilisation.puml](01-cas-utilisation.puml) | Acteurs, frontière du système, cas d'utilisation, include/extend | BF01–BF17 |
| [02-classes.puml](02-classes.puml) | Sept classes métier et multiplicités | RG01–RG20 |
| [03-sequence-connexion.puml](03-sequence-connexion.puml) | Sanctum, session, compte actif, Redux | BF01, RG01–RG02 |
| [04-sequence-reception-diagnostic.puml](04-sequence-reception-diagnostic.puml) | Création, affectation, diagnostic | BF05–BF07, RG07–RG09 |
| [05-sequence-devis-decision.puml](05-sequence-devis-decision.puml) | Soumission, prix historiques et décision | BF08–BF09, RG10–RG12 |
| [06-sequence-stock-tests.puml](06-sequence-stock-tests.puml) | Refus, transaction et reprise sans décrément | BF10–BF11, RG13–RG15 |
| [07-sequence-paiement-restitution.puml](07-sequence-paiement-restitution.puml) | Encaissement exact et clôture | BF12–BF13, RG16–RG19 |
| [08-sequence-documents.puml](08-sequence-documents.puml) | Aperçu, impression PDF navigateur | BF16, RG20 |
| [09-activite-reparation.puml](09-activite-reparation.puml) | Cycle métier complet et décisions | BF05–BF13 |
| [10-schema-relationnel.puml](10-schema-relationnel.puml) | Tables, clés, types SQL et contraintes | Migrations Laravel |
| [11-etats-reparation.puml](11-etats-reparation.puml) | Machine à états du dossier | RG08–RG19 |
| [12-sequence-statut-client.puml](12-sequence-statut-client.puml) | Activation, session et historique | BF02, RG01–RG02 |
| [13-sequence-filtres-dashboard.puml](13-sequence-filtres-dashboard.puml) | URL, liste dérivée et KPI | BF14–BF15 |

## Choix de modélisation

- Les noms français sont accompagnés des noms de classes et des champs réels lorsque pertinent. Les trois acteurs correspondent aux valeurs du champ role ; aucune table de rôles ni sous-classe Eloquent fictive.
- Le diagramme de classes est un modèle métier, non un inventaire de toutes les propriétés/méthodes héritées d'Eloquent. Le schéma relationnel détaille les colonnes physiques des sept tables métier, y compris timestamps et attributs techniques de users. Les tables d'infrastructure Laravel (sessions, password_reset_tokens, migrations et autres tables techniques) ne sont pas dessinées. Les contraintes FK métier sont restrictives à la suppression.
- Le total du devis est calculé et non persisté. Le paiement n'est ni un état du dossier ni une facture fiscale. Le dossier clôturé conserve le résultat technique ; aucun document n'est stocké.
- Les diagrammes de séquence montrent les interactions principales. Les appels intermédiaires Axios, Eloquent et middleware sont condensés ; toute mutation protégée exige authentification, compte actif, rôle, validation et accès à la ressource. Les réponses 401/403/404/422 peuvent interrompre les scénarios nominaux.
- Le diagramme d'activité présente un parcours métier de bout en bout, et non une seule requête HTTP. Une attente de stock ou paiement signifie une nouvelle tentative humaine, pas une boucle bloquante du serveur.
- BF03/BF04 sont représentés dans les cas d'utilisation et les classes. Les préférences BF17 sont côté navigateur, sans entité SQL.
- Les versions PlantUML sont les références éditables. La validation de syntaxe/rendu avec PlantUML est à effectuer avant la mise en page finale.

## Schéma relationnel textuel

PK : clé primaire ; FK : clé étrangère ; UQ : unicité ; ? : nullable. Les timestamps techniques sont dans le diagramme 10.

```text
users(id PK, name, email UQ, password, role, active)
devices(id PK, client_id FK -> users.id, type, brand, model, serial_number?)
repairs(id PK, device_id FK -> devices.id, technician_id? FK -> users.id,
        description, diagnosis?, status, test_result?, received_at, closed_at?)
quotes(id PK, repair_id FK UQ -> repairs.id, labor_cost, status, submitted_at, decided_at?)
parts(id PK, name, reference UQ, price, quantity)
quote_items(id PK, quote_id FK -> quotes.id, part_id FK -> parts.id,
            quantity, unit_price, UQ(quote_id, part_id))
payments(id PK, repair_id FK UQ -> repairs.id, amount, paid_at,
         received_by FK -> users.id)
```

Les restrictions rôle, état et dossier actif sont implémentées dans Laravel ; elles ne constituent pas toutes des contraintes SQL déclaratives.

## Export des diagrammes

Chaque fichier est autonome et encodé en UTF-8. Ouvrir dans un éditeur PlantUML ou utiliser localement Java et un fichier plantuml.jar obtenu depuis une source officielle. Depuis la racine du dépôt :

```bash
java -jar plantuml.jar -charset UTF-8 -tsvg "docs/uml/*.puml"
java -jar plantuml.jar -charset UTF-8 -tpng "docs/uml/*.puml"
```

SVG recommandé pour la conception finale et la soutenance ; PNG pour les captures si nécessaire. Aucune dépendance supplémentaire de l'application. Les sources ne contiennent pas de données personnelles réelles. Les exports graphiques ne sont pas inclus dans ce commit.
