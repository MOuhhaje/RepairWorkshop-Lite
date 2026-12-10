# API Laravel et sécurité — RepairWorkshop Lite

Version 1.0 — 10 décembre 2026. Code de référence e183ac4, vérifié sur main au commit f7e6e5d. Sources : backend/routes/{api,web}.php, bootstrap/app.php, contrôleurs et middlewares, frontend/src/api.js et store. Voir [règles de gestion](regles-de-gestion.md) pour le détail des refus et [UML](uml/README.md) pour les scénarios.

## 1. Convention

API JSON, base relative /api côté React. Les routes Sanctum et Laravel sont hors préfixe lorsque indiqué. Axios envoie les cookies et le jeton XSRF ; Accept: application/json ; Accept-Language: fr/en/ar. Pas d'API versionnée, de jeton JWT ou d'API PDF dans le projet. Les réponses des ressources sont des objets ou tableaux JSON directs (pas d'enveloppe data ni pagination).

Les identifiants {id} ci-dessous correspondent aux paramètres de route et au model binding Laravel (client, device, part, repair). G = gérant ; T = technicien ; C = client. Toute route métier /api protégée passe par auth:sanctum puis active ; les rôles et, pour les dossiers, l'affectation/propriété sont contrôlés côté serveur.

## 2. Session et diagnostic

| Méthode | URL | Accès | Corps / résultat |
|---|---|---|---|
| GET | /sanctum/csrf-cookie | Public | Initialise CSRF |
| POST | /api/login | Public, CSRF et throttle:5,1 | email, password ; 200 message |
| GET | /api/user | G/T/C actifs | 200 id, name, email, role |
| POST | /api/logout | Session web authentifiée, CSRF | 204 ; invalide session |
| GET | /api/health | Public | 200 status, message |
| GET | /up | Public | Santé Laravel |
| GET | / | Public côté Laravel | Nom application (distinct de la route React /) |
| GET | /api/dashboard/access | G | 200 allowed: true (diagnostic des droits) |

Le dashboard ne dispose pas d'un endpoint de statistiques : il charge GET /api/repairs et calcule ses KPI dans Redux.

## 3. Clients, appareils et pièces

Toutes ces routes sont réservées au gérant.

| Méthode | URL | Données / effet |
|---|---|---|
| GET | /api/clients | Liste des comptes de rôle client |
| POST | /api/clients | name, email, password ; rôle client imposé |
| GET | /api/clients/{id} | Client identifié |
| PUT/PATCH | /api/clients/{id} | name, email ; pas de changement de rôle |
| PATCH | /api/clients/{id}/status | active (booléen) |
| GET | /api/devices | Appareils et client |
| POST | /api/devices | client_id, type, brand, model, serial_number (facultatif) |
| GET | /api/devices/{id} | Appareil |
| PUT/PATCH | /api/devices/{id} | Mêmes champs ; propriétaire non modifiable si dossier existant |
| DELETE | /api/devices/{id} | 204 si aucune dépendance |
| GET | /api/parts | Liste des pièces |
| POST | /api/parts | name, reference, price, quantity |
| GET | /api/parts/{id} | Pièce |
| PUT/PATCH | /api/parts/{id} | Mêmes champs ; expected_quantity facultatif, envoyé par le frontend |
| DELETE | /api/parts/{id} | 204 si aucun devis lié |
| GET | /api/technicians | Liste id/name des techniciens |

Création : 201 ; lecture/modification : 200 ; suppression réussie : 204. Le client n'est pas supprimable par l'API. L'activation/désactivation préserve ses données. L'e-mail est unique. Le mot de passe initial est validé (8 à 72 caractères, au plus 72 octets, sans caractère nul), puis haché.

## 4. Dossiers et transitions

| Méthode | URL | Accès | Corps / état après réussite |
|---|---|---|---|
| GET | /api/repairs | G/T/C | Liste selon rôle |
| GET | /api/repairs/{id} | G/T affecté/C propriétaire | Détail autorisé |
| POST | /api/repairs | G | device_id, description ; RECU, 201 |
| POST | /api/repairs/{id}/assign | G | technician_id ; DIAGNOSTIC |
| POST | /api/repairs/{id}/diagnosis | T affecté | diagnosis ; ATTENTE_DEVIS |
| POST | /api/repairs/{id}/quote | G | labor_cost, items ; ATTENTE_ACCORD |
| POST | /api/repairs/{id}/decision | C propriétaire | decision : accepter/refuser ; ACCEPTE/ANNULE |
| POST | /api/repairs/{id}/start | T affecté | Sans corps métier ; EN_REPARATION |
| POST | /api/repairs/{id}/finish | T affecté | Sans corps métier ; EN_TEST |
| POST | /api/repairs/{id}/test | T affecté | result : reussi/reprendre/echec ; REPARE/EN_REPARATION/ECHEC |
| POST | /api/repairs/{id}/pay | G | amount ; REPARE inchangé |
| POST | /api/repairs/{id}/close | G | Sans corps métier ; CLOTURE |

Toutes les transitions existantes renvoient 200 avec le dossier actualisé ; il n'y a pas de PUT/DELETE générique de dossier, ni d'endpoint pour modifier un devis soumis. La réponse contient device.client, technician, quote.items.part et, uniquement pour G/C, payment. Le filtrage par q/status/type est effectué côté frontend sur les dossiers autorisés, pas par paramètres API.

Exemple de soumission (identifiants et valeurs fictifs) :

```json
{
  "labor_cost": "100.00",
  "items": [{"part_id": 1, "quantity": 2}]
}
```

Le serveur lit le prix des pièces, stocke unit_price dans les lignes et calcule le total ; un prix fourni dans une ligne du corps est refusé par la validation. items peut être une liste vide. Le stock est déduit seulement lors du démarrage autorisé.

Exemple de réponse illustrative (extrait, pas une réponse capturée) :

```json
{
  "id": 12,
  "status": "ATTENTE_ACCORD",
  "quote": {
    "id": 8,
    "status": "SOUMIS",
    "labor_cost": "100.00",
    "total": "350.00",
    "items": [{"part_id": 1, "quantity": 2, "unit_price": "125.00"}]
  },
  "payment": null
}
```

Le reçu, bon de réception, devis et bon de restitution utilisent cette ressource en lecture seule ; aucun endpoint d'impression ni fichier PDF en base.

## 5. Erreurs et gestion frontend

| HTTP | Signification | Exemple |
|---|---|---|
| 401 | Non authentifié / compte inactif | Accès après expiration |
| 403 | Rôle ou propriété interdit | Accès à un autre dossier |
| 404 | Ressource inexistante | Cible non cliente |
| 409 | Conflit métier | Devis non accepté, stock insuffisant, paiement requis |
| 419 | Session/CSRF invalide | Jeton expiré ou absent |
| 422 | Validation invalide | E-mail, quantité, montant ; identifiants de connexion incorrects |
| 429 | Limitation de débit | Tentatives de connexion excessives |
| 500 | Erreur serveur inattendue | Incident à diagnostiquer côté serveur |

La désactivation au login renvoie 422 avec erreur email ; une session désactivée est refusée à l'accès API avec 401. Les validations Laravel utilisent message et errors ; les conflits métier renvoient un message. request.js transmet le message à rejectWithValue, DataState affiche les erreurs de chargement et Feedback/useAsyncAction celles des actions. Les messages de validation standard sont localisés ; les messages métier connus sont traduits côté React. L'arrêt serveur est un cas réseau sans réponse HTTP : afficher une erreur et permettre Réessayer.

## 6. Authentification et autorisation

1. Login.jsx demande /sanctum/csrf-cookie, puis POST /api/login via Axios avec les identifiants locaux.
2. AuthController valide, Auth::attempt vérifie le mot de passe haché, active est contrôlé ; une connexion réussie régénère la session.
3. fetchUser charge /api/user dans Redux. ProtectedRoute sélectionne l'écran selon le rôle ; il n'est pas une barrière de sécurité suffisante.
4. Laravel contrôle auth:sanctum, ActiveAccount, RoleMiddleware, puis RepairController::authorizeRead vérifie l'affectation ou le propriétaire. Les techniciens ne reçoivent pas la relation payment.
5. La désactivation supprime les sessions du client si le driver est database. ActiveAccount invalide également une session inactive encore présente.
6. Logout invalide la session et régénère le jeton CSRF. Le store réinitialise les domaines privés lors de la déconnexion/changement d'identité ; l'intercepteur traite certains 401 de la session courante. Les mots de passe ne passent pas dans les actions Redux.

Les endpoints de login/logout sont dans routes/web.php pour bénéficier de la session et de CSRF ; les routes métier sont dans routes/api.php avec statefulApi. SetLocale accepte fr, en, ar. Aucun secret réel n'est requis dans la documentation.

## 7. Intégrité des données

- Unicité de users.email, parts.reference, quotes.repair_id et payments.repair_id, ainsi que quote_items(quote_id, part_id).
- Clés étrangères restrictives à la suppression ; protection du propriétaire d'un appareil ayant des dossiers.
- Création de dossier sous verrou de l'appareil pour vérifier l'absence d'un dossier actif.
- Transitions via RepairController::change : transaction, verrou du dossier et contrôle d'accès ; démarrage avec verrouillage des pièces, validation de toutes les quantités puis décrément unique.
- Paiement exact, positif et unique ; restitution soumise aux conditions. Montants DECIMAL(10,2) et calcul serveur en centimes.
- Le formulaire de stock envoie expected_quantity ; l'API compare sous verrou. Ce champ est optionnel pour les autres clients API, donc cette protection n'est pas universelle.
- La recette SQLite ne suffit pas à prouver les comportements concurrentiels MySQL.

## 8. Déploiement et limites de sécurité

Le cahier impose React Router v6 et une application déployée avec F5 sur route interne. L'audit npm communiqué par le développeur a identifié deux vulnérabilités non résolues ; npm audit fix --force proposerait une version majeure 7. La version 6 est maintenue pour le référentiel ; pas de déploiement public déclaré validé. Voir [audit](audit.md). Un nouvel audit sera nécessaire avant livraison.

Pour la future production, une fois le blocage levé : servir le build Vite avec fallback index.html uniquement pour les routes SPA ; router /api et /sanctum vers Laravel (document root public/), conserver le même site/origine si possible, HTTPS, APP_ENV=production, APP_DEBUG=false, APP_KEY et identifiants de base privés, cookies de session sécurisés et domaines Sanctum cohérents. Ces dispositions sont des exigences de déploiement, pas une configuration déjà réalisée. Ne pas utiliser les comptes de démonstration ni le serveur de développement en production.

Validation déclarée : 46 tests backend + 51 frontend, build et 9/10 contrôles finaux. Aucun test n'est réexécuté par le rédacteur. Les preuves F5 en ligne, serveur arrêté, voyage temporel, captures et éventuelle validation du formateur restent à obtenir.
