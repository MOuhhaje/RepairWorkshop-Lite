# Préparation du déploiement — état au 10 décembre 2026

Le cahier des charges impose React Router v6 et une application accessible en ligne avec F5 sur route interne. Le projet utilise react-router-dom 6.30.6 verrouillé et le mode déclaratif BrowserRouter/Routes. Aucun déploiement public n'est déclaré validé.

## 1. Blocage confirmé

Vérification des avis officiels le 10 décembre 2026 :

- [GHSA-x8j4-g9rr-8j87](https://github.com/advisories/GHSA-x8j4-g9rr-8j87) : déni de service de correspondance des routes, versions 6.0.0 à avant 7.18.3 ; correction 7.18.3 sur la branche 7. L'avis inclut le mode déclaratif, donc l'architecture SPA ne suffit pas à l'écarter.
- [GHSA-wrjc-x8rr-h8h6](https://github.com/advisories/GHSA-wrjc-x8rr-h8h6) : redirection externe via chemins non fiables, correction 7.18.0 sur la branche 7.
- [GHSA-337j-9hxr-rhxg](https://github.com/advisories/GHSA-337j-9hxr-rhxg) : désérialisation SSR, correction 7.18.0 ; l'avis précise que le mode déclaratif n'est pas concerné.

Ces références ne constituent pas un audit complet de tous les paquets. Relancer npm audit et composer audit avant toute mise en ligne. Aucune correction v6 n'est indiquée dans l'avis ReDoS. La contrainte OFPPT et le choix antérieur de conserver v6 empêchent une migration silencieuse. Ne pas désactiver les audits ni lancer npm audit fix --force.

## 2. Étape locale

```bash
git pull --rebase origin main
cd frontend
npm ci
npm audit
npm test
npm run build
```

Si le formateur accepte une branche 7 corrigée, tester une migration isolée avec une version vérifiée au moment de l'installation. Les changements de dépendances, tests, compatibilité du routeur et documentation doivent être contrôlés avant fusion. Pas de migration réalisée par ce document.

## 3. Configuration cible (à appliquer après résolution)

- Hébergeur avec PHP compatible avec composer.lock (8.4.1 minimum selon le verrou actuel, 8.5 recommandé), MySQL, HTTPS et possibilité d'exécuter Artisan.
- Servir le build Vite frontend/dist et relayer /api et /sanctum vers Laravel sur la même origine si possible. Le document root Laravel ne doit exposer que public/. Le fallback SPA vers index.html ne doit pas intercepter les requêtes API ni les assets.
- APP_ENV=production, APP_DEBUG=false, APP_KEY privé et unique, identifiants de base privés, domaines Sanctum et cookies de session adaptés à l'origine HTTPS. Ne pas exposer .env ou les fichiers de stockage.
- Installer les dépendances serveur depuis le lock et migrer sans effacer les données. Ne pas utiliser les comptes fictifs locaux comme comptes publics ; créer des comptes de démonstration distincts et sécurisés si nécessaire.
- Tester connexion, droits, quatre états UI, URL filtrée copiée, F5 sur /repairs/:id, 404, logout et audits.

Aucun hébergeur ni URL n'a été choisi ici. Les captures locales et la répétition de la soutenance peuvent avancer indépendamment du déploiement.
