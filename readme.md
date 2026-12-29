# 9arrabi

9arrabi est une application web qui facilite la recherche de produits et de services locaux. Elle repose sur une architecture en microservices.

## Services

| Service      | Description                                                               | Membre |
|--------------|---------------------------------------------------------------------------|---|
| Prestation   | Publication et consultation des services et offerte des devis             | Mariem |
| Produit      | Publication et consultation des produits et les commander                 | Syrine |
| Localisation | Adresses et recherche d'offres à proximité                                | Ahmed |
| Promotion    | Création des promotions et codes promo pour les services et les produits. | Mahdi |
| Evenement    | Publication, consultation et participation à des événements.              | Nesrine |
| Réservation  | Créneaux et réservations des services                                     | Eya |
| Forum        | Espace d'échange pour les utilisateurs.                                   | Tous |

## Architecture

![Architecture](documentation/diagrams/architecture9arrabiMAJ.png)

## Technologies

- Back-end : Spring Boot, MySQL
- Dashboard : Python, PostgreSQL, Next.js
- Front-end : Angular, Bootstrap, Node.js
- Documentation API : Springdoc OpenAPI (Swagger UI)
- Déploiement : Docker, Docker Compose

## Lancement

Prérequis : IntelliJ, Keycloak (26.8.4), Node.js

### Comment lancer

1. Mettre à jour le dépôt depuis la branche principale (`main`) :

```bash
git pull origin main
```
2. Lancer Keycloak depuis son dossier d'installation dans un terminal :
bin/kc.bat start-dev --http-port=8180

3. Lancer les microservices dans IntelliJ dans l'ordre suivant :
Eureka (D'abord) > Gateway > Les autres Microservices

4. Exécuter server.js pour la partie forum (à configurer dans IntelliJ).
5. Se déplacer vers le dossier frontend, installer les dépendances et démarrer l'application :

```bash
cd ProjetAWD\Projet-9arrabi-AWD\frontend
npm install
npm start
```

6. Lancer le service de modération :
```bash
cd ProjetAWD\Projet-9arrabi-AWD\backend\microservices\forum\moderation-service
python app.py
```

## Accès

- Front-end (Angular) : http://localhost:8099
- API Gateway : http://localhost:8080
- Documentation API (Swagger UI) : http://localhost:8085/swagger-ui/index.html
- Dashboard : http://localhost:3000


