# Fiche projet : 9arrabi (AWD)

## Problématique

Les habitants ont du mal à trouver des services locaux (électricité, bricolage, peinture, cours…). "9arrabi" est une plateforme web pour les Tunisiens qui leur permet de trouver des produits et services à proximité, et met en relation clients et commerçants.

## Identité

| Clé | Valeur |
| --- | --- |
| Nom du projet | 9arrabi (AWD - Architecture des Systèmes d'Information) |
| Organisation | tn.esprit.spring |
| Version de Java | 17 |
| Version de Spring Boot | 4.1.2 |
| Architecture | Microservices (Spring Cloud Gateway + Keycloak + Eureka) |
| Frontend | Angular |

## Microservices

| Microservice | Développeur | Package racine | Base de données | Port |
| --- | --- | --- | --- | --- |
| prestation | **Mariem** | tn.esprit.spring.prestation | db_prestation (MySQL) | 8092 |
| produit | Syrine | tn.esprit.spring.produit | db_produit (H2) | 8093 |
| localisation | Ahmed | tn.esprit.spring.localisation | db_localisation (MySQL) | 8091 |
| promotion | Mahdi | tn.esprit.spring.promotion | db_promotion (H2) | 8094 |
| evenement | Nesrine | tn.esprit.spring.evenement | db_evenement (MySQL) | 8089 |
| reservation | Eya | tn.esprit.spring.reservation | db_reservation (H2) | 8095 |
| forum | Tous | Next.js + Python | db_forum (PostgreSQL) | 8090 |

## Entités — Microservice Prestation (Mariem) ✅

### ServicePrestation

| Attribut | Type Java | Remarque |
| --- | --- | --- |
| idServicePrestation | Long | clé primaire auto-incrémentée |
| nom | String | nom du service |
| description | String | description détaillée |
| prix | Double | prix du service |
| duree | Double | durée en heures |
| categorie | String | ex: bricolage, peinture, cours |
| devis | List\<Devis\> | relation OneToMany vers Devis |

### Devis

| Attribut | Type Java | Remarque |
| --- | --- | --- |
| idDevis | Long | clé primaire auto-incrémentée |
| description | String | description de la demande |
| statut | StatutDevis | enum : EN_ATTENTE, ACCEPTE, REFUSE, ANNULE |
| prixPropose | Double | prix proposé par le client |
| condition | String | conditions particulières |
| date | LocalDate | date de création |
| dureeEstimee | LocalDate | date estimée de fin |
| servicePrestation | ServicePrestation | relation ManyToOne (clé étrangère) |

### Enum : StatutDevis

| Valeur | Signification |
| --- | --- |
| EN_ATTENTE | devis créé, en attente de réponse |
| ACCEPTE | devis accepté |
| REFUSE | devis refusé |
| ANNULE | devis annulé par le client |

## Relations — Microservice Prestation

| # | Entité A | Relation | Entité B | Côté propriétaire | Cascade |
| --- | --- | --- | --- | --- | --- |
| 1 | ServicePrestation | OneToMany | Devis | Devis (porte la FK) | PERSIST |

## Fonctionnalités — Microservice Prestation

### CRUD ServicePrestation
- `GET /prestation/service-prestation/retrieve-all-service-prestations`
- `GET /prestation/service-prestation/retrieve-service-prestation/{id}`
- `POST /prestation/service-prestation/add-service-prestation`
- `PUT /prestation/service-prestation/modify-service-prestation`
- `DELETE /prestation/service-prestation/remove-service-prestation/{id}`

### CRUD Devis
- `GET /prestation/devis/retrieve-all-devis`
- `GET /prestation/devis/retrieve-devis/{id}`
- `POST /prestation/devis/add-devis` _(statut initialisé à EN_ATTENTE automatiquement)_
- `PUT /prestation/devis/modify-devis`
- `DELETE /prestation/devis/remove-devis/{id}`

### Fonctionnalités métier
- `PUT /prestation/devis/annuler-devis/{id}` → passe le statut à ANNULE
- `PUT /prestation/devis/accepter-devis/{id}` → passe le statut à ACCEPTE
- `GET /prestation/devis/retrieve-devis-by-service/{serviceId}` → devis d'un service
- `GET /prestation/devis/retrieve-devis-by-statut/{statut}` → filtre par statut
- `GET /prestation/service-prestation/retrieve-by-categorie/{categorie}` → services par catégorie
- `GET /prestation/service-prestation/retrieve-by-prix-max/{prixMax}` → services pas chers

## Questions ouvertes

- Entités des autres microservices (produit, localisation, promotion, evenement, reservation) à compléter avec leurs équipiers.
