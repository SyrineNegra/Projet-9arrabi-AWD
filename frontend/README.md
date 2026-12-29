# 9arrabi Frontend (Angular)

## Prérequis
- Node.js + npm
- Backend localisation démarré (par défaut `http://localhost:8091`)

## Installation
```bash
cd frontend
npm install
```

## Lancer
```bash
npm start
```
Puis ouvrir `http://localhost:8099`.

## Configuration API
- Par défaut le front appelle directement le microservice localisation sur `http://localhost:8091` (voir `public/config.json`).
- L'URL API est modifiable depuis la barre du haut (sauvegardée dans le navigateur).
- Pas d'intégration gateway : le proxy `proxy.conf.json` pointe vers `http://localhost:8091`.

## Pages incluses
- `/dashboard` : tableau de bord (compteur + localisations récentes)
- `/localisation` : CRUD complet des localisations
- Autres modules (`/prestation`, `/produit`, `/promotion`, `/evenement`, `/reservation`, `/forum`) : pages placeholder avec navigation.
