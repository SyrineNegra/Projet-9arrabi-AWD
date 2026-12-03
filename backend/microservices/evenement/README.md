# Documentation Technique: Microservice Evenement

## 1. Vue d'ensemble et Architecture

Le microservice **Evenement** fait partie de l'application 9arrabi, une plateforme basée sur une architecture microservices permettant aux utilisateurs de rechercher des produits, des services et des événements locaux.

Ce microservice assure la gestion des événements ainsi que la gestion des participations associées.

**Framework et technologies :**
- Framework : Spring Boot 4.1.2
- Langage : Java 17
- Persistance : Spring Data JPA
- ORM : Hibernate
- Base de données : MySQL
- Documentation API : Springdoc OpenAPI 3.2.0
- Service Discovery : Netflix Eureka Client
- Build : Maven Wrapper

**Configuration technique :**
- Nom du service Eureka : `evenement`
- Port d'écoute : `8081`
- Base de données : `evenement_db`
- URL MySQL : `jdbc:mysql://localhost:3306/evenement_db?createDatabaseIfNotExist=true`
- Serveur Eureka : `http://localhost:8761/eureka/`

**Configuration JPA :**

La propriété `spring.jpa.hibernate.ddl-auto=update` permet à Hibernate de mettre à jour automatiquement le schéma de la base de données en fonction des entités.

Les propriétés `spring.jpa.show-sql=true` et `spring.jpa.properties.hibernate.format_sql=true` permettent d'afficher les requêtes SQL dans la console.

## 2. Travaux réalisés

### 2.1 Gestion des événements

Implémentation des opérations CRUD à travers `EvenementController` et `EvenementServiceImpl` :

- Création d'un événement avec `creerEvenement()`.
- Consultation de la liste des événements avec `afficherEvenements()`.
- Recherche d'un événement par identifiant avec `afficherEvenement()`.
- Modification des informations d'un événement avec `modifierEvenement()`.
- Suppression d'un événement avec `annulerEvenement()`.

**Gestion des erreurs :**

La recherche d'un événement inexistant déclenche une exception `ResponseStatusException` avec le statut HTTP 404 Not Found et le message `Evenement introuvable`.

### 2.2 Gestion des participations

Implémentation de la gestion des inscriptions à travers `ParticipationController` et `ParticipationServiceImpl`.

Fonctionnalités développées :

- Inscription d'un participant à un événement existant.
- Consultation de toutes les participations.
- Recherche d'une participation par identifiant.
- Annulation d'une participation.

**Règles métier appliquées lors de l'inscription :**

1. Vérification de l'existence de l'événement.
2. Vérification de la capacité maximale de l'événement.
3. Association de la participation à l'événement correspondant.
4. Initialisation automatique de la date d'inscription.
5. Initialisation automatique du statut à `EN_ATTENTE`.

Si l'événement n'existe pas, le système retourne une erreur HTTP 404 Not Found.

Si la capacité maximale est atteinte, le système retourne une erreur HTTP 400 Bad Request avec le message `Capacite maximale atteinte`.

**Annulation :**

L'annulation d'une participation ne supprime pas l'enregistrement. Elle modifie son statut en `ANNULEE`.

### 2.3 Intégration Eureka

Le microservice est configuré comme client Eureka afin de s'enregistrer auprès du serveur de découverte des services.

Configuration dans `application.properties` :

```properties
spring.application.name=evenement
eureka.client.service-url.defaultZone=http://localhost:8761/eureka/
eureka.client.register-with-eureka=true
eureka.client.fetch-registry=true
eureka.instance.prefer-ip-address=true
```

Cette intégration permet aux autres composants de l'architecture de découvrir le microservice Evenement.

### 2.4 Intégration API Gateway

Le microservice Evenement a été testé à travers l'API Gateway sur le port `8085`.

Exemples d'accès testés :

- Accès direct : `http://localhost:8081/evenement`
- Accès via Gateway : `http://localhost:8085/evenement`

Les requêtes GET et POST ont été exécutées avec succès à travers le Gateway.

La configuration interne des routes du Gateway est gérée en dehors du dossier du microservice Evenement.

## 3. Modèle de données

Le microservice repose sur deux entités principales : `Evenement` et `Participation`.

### 3.1 Entité Evenement

| Attribut | Type | Description |
|---|---|---|
| id | Long | Identifiant de l'événement |
| titre | String | Titre de l'événement |
| description | String | Description de l'événement |
| capacite | Integer | Capacité maximale |
| typeEvenement | TypeEvenement | Type de l'événement |
| dateDebut | Date | Date de début |
| dateFin | Date | Date de fin |
| participations | List<Participation> | Participations associées |

**Énumération TypeEvenement :**
- `CONFERENCE`
- `ATELIER`
- `FORMATION`
- `AUTRE`

### 3.2 Entité Participation

| Attribut | Type | Description |
|---|---|---|
| id | Long | Identifiant de la participation |
| statut | StatutParticipation | État de la participation |
| dateInscription | Date | Date d'inscription |
| evenement | Evenement | Événement associé |

**Énumération StatutParticipation :**
- `EN_ATTENTE`
- `CONFIRMEE`
- `ANNULEE`

### 3.3 Relations entre les entités

Une relation bidirectionnelle est définie entre les deux entités :

- `Evenement` possède une relation `OneToMany` avec `Participation`.
- `Participation` possède une relation `ManyToOne` avec `Evenement`.
- La clé étrangère `evenement_id` est définie dans la table Participation.
- `CascadeType.ALL` permet de propager les opérations de persistance depuis l'événement vers ses participations.
- `@JsonIgnore` sur la liste des participations évite leur sérialisation dans la réponse JSON de l'événement.

## 4. API REST exposée

### 4.1 Gestion des événements

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/evenement` | Créer un événement |
| GET | `/evenement` | Afficher tous les événements |
| GET | `/evenement/{id}` | Récupérer un événement par ID |
| PUT | `/evenement/{id}` | Modifier un événement |
| DELETE | `/evenement/{id}` | Supprimer un événement |

### 4.2 Gestion des participations

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/participations/evenement/{evenementId}` | Ajouter une participation à un événement |
| GET | `/participations` | Afficher toutes les participations |
| GET | `/participations/{id}` | Récupérer une participation par ID |
| PUT | `/participations/{id}/annuler` | Annuler une participation |

## 5. Vérification, Tests et Démarrage

### 5.1 Tests des événements

Les opérations suivantes ont été vérifiées :

- Consultation de la liste des événements.
- Création d'un événement.
- Accès aux événements à travers le Gateway.
- Vérification de la présence des événements créés dans la réponse GET.

### 5.2 Tests des participations

Une inscription à l'événement d'identifiant `3` a été réalisée avec succès.

Le système a retourné une participation avec :
- Un identifiant généré automatiquement.
- Un statut `EN_ATTENTE`.
- Une date d'inscription générée automatiquement.
- Une association avec l'événement demandé.

### 5.3 Ordre de démarrage

**Prérequis :**
- JDK 17 configuré.
- MySQL démarré via XAMPP.
- Base de données `evenement_db` accessible.
- Serveur Eureka disponible.

**Étapes :**

1. Démarrer le serveur Eureka sur le port `8761`.
2. Vérifier le tableau de bord : `http://localhost:8761`.
3. Démarrer le microservice Evenement.
4. Vérifier son accès : `http://localhost:8081/evenement`.
5. Démarrer l'API Gateway sur le port `8085` pour tester les routes intégrées.

**Commande Maven :**

```powershell
.\mvnw.cmd spring-boot:run
```

## 6. Jeu de données de test et scénarios API

### 6.1 Exemples de données

Les événements suivants ont été utilisés lors des tests :

| ID | Titre | Capacité | Type |
|---|---|---:|---|
| 1 | Placeholder | 0 | À vérifier |
| 3 | Tech Conference 2026 | 100 | CONFERENCE |
| 4 | AI and Machine Learning Workshop | 30 | ATELIER |
| 5 | Startup Networking Meetup | 50 | À vérifier |
| 6 | Gateway Integration Test | 20 | CONFERENCE |
| 7 | Gateway Integration Test | 20 | CONFERENCE |

Les types indiqués comme « À vérifier » doivent être confirmés dans la base de données avant de considérer ce tableau comme un inventaire définitif.

### 6.2 Commandes SQL de vérification

À exécuter dans phpMyAdmin, dans la base `evenement_db` :

```sql
USE evenement_db;

-- Afficher tous les événements
SELECT * FROM evenement;

-- Afficher toutes les participations
SELECT * FROM participation;

-- Afficher les participations avec leur événement associé
SELECT
    p.id AS participation_id,
    p.statut,
    p.date_inscription,
    e.id AS evenement_id,
    e.titre AS evenement
FROM participation p
JOIN evenement e ON p.evenement_id = e.id;
```

### 6.3 Scénarios de test API

| ID | Méthode | Endpoint | Scénario | Résultat attendu |
|---|---|---|---|---|
| CT-01 | POST | `/evenement` | Créer un événement | Événement enregistré |
| CT-02 | GET | `/evenement` | Afficher tous les événements | Liste retournée |
| CT-03 | GET | `/evenement/{id}` | Rechercher un événement inexistant | 404 Not Found |
| CT-04 | PUT | `/evenement/{id}` | Modifier un événement existant | Événement modifié |
| CT-05 | DELETE | `/evenement/{id}` | Supprimer un événement | Événement supprimé |
| CT-06 | POST | `/participations/evenement/{evenementId}` | Inscription à un événement existant | Participation créée |
| CT-07 | POST | `/participations/evenement/{evenementId}` | Inscription à un événement inexistant | 404 Not Found |
| CT-08 | POST | `/participations/evenement/{evenementId}` | Inscription lorsque la capacité est atteinte | 400 Bad Request |
| CT-09 | GET | `/participations` | Afficher toutes les participations | Liste retournée |
| CT-10 | PUT | `/participations/{id}/annuler` | Annuler une participation | Statut `ANNULEE` |

*Remarque : les résultats attendus des scénarios CT-01 à CT-10 sont déduits de l'implémentation. Seuls les scénarios exécutés doivent être présentés comme des tests effectivement réussis.*