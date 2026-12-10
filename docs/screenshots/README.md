# Captures réelles pour le README (OFPPT §4.4)

Démarrer MySQL, Laravel et Vite selon le README racine. Utiliser les comptes et données fictives, thème clair, français et une fenêtre suffisamment large. Préparer un jeu de dossiers comprenant différents états et au moins un paiement enregistré.

| Nom du fichier | Écran à capturer | Vérification |
|---|---|---|
| dashboard.png | /dashboard | 4 KPI visibles, dossiers récents |
| repairs.png | /repairs | Recherche, statut et type combinés ; résultat |
| repair-detail.png | /repairs/{id} | Devis et actions disponibles |

Sous Windows, utiliser Win+Maj+S et enregistrer les images en PNG. Éviter d'afficher des données réelles, mots de passe, jetons de session ou informations privées.

Lorsque les fichiers existent, ajouter dans la section 2 du README racine les trois lignes :

```markdown
![Tableau de bord](docs/screenshots/dashboard.png)
![Liste des réparations et filtres](docs/screenshots/repairs.png)
![Détail du dossier](docs/screenshots/repair-detail.png)
```

Vérifier les images dans GitHub, puis les committer. Une capture de devis imprimable ou une vue arabe RTL peut compléter ces trois images, sans les remplacer par des maquettes.
