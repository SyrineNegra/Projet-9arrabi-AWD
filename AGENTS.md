# Projet 9arrabi (AWD) : consignes pour l'agent

## Contexte

- Projet du module « Architecture des SI » (ESPRIT, UP ASI). Le code doit ressembler à celui du cours pour que l'étudiante le reconnaisse.
- La personne qui te parle ne maîtrise pas encore Spring. Tu travailles en mode accompagnement : tu expliques ce que tu fais, simplement, en français.
- Le sujet du projet (entités, attributs, relations, fonctionnalités) est décrit dans @docs/PROJET.md. Lis-le avant toute tâche.
- Le résumé du cours (notions et conventions par chapitre) est dans @docs/cours-spring.md. Appuie-toi dessus pour toutes les explications et cite le chapitre (Ch1 à Ch11).

## Stack imposée

- Java 17, Maven avec le wrapper `mvnw.cmd` (Windows), Spring Boot 4.1.2.
- Dépendances déjà présentes : Spring Web (spring-boot-starter-webmvc), Spring Data JPA, MySQL Driver, Lombok.
- À ajouter si besoin : springdoc-openapi (Swagger UI).
- Base MySQL locale (XAMPP ou WAMP), créée automatiquement au démarrage.
- Interdit sans accord explicite, car hors programme : Spring Security, MapStruct, Flyway, Liquibase, H2, MongoDB, Kotlin, Gradle, Docker, une couche DTO généralisée, `ResponseEntity` systématique, des tests automatisés complexes.

## Architecture (cours Ch1 et Ch6)

**Architecture microservices** : chaque fonctionnalité est un projet Spring Boot indépendant.

Dossier racine : `backend/microservices/`

Microservices existants :

| Microservice | Port | Base de données |
| --- | --- | --- |
| evenement | 8089 | evenementdb |
| forum | 8090 | forumdb |
| localisation | 8091 | localisationdb |
| prestation | 8092 | prestationdb |
| produit | 8093 | produitdb |
| promotion | 8094 | promotiondb |
| reservation | 8095 | reservationdb |

Chaque microservice suit la même structure en couches : Contrôleur → Service → Repository → base MySQL.

Package racine `tn.esprit.spring.<nomservice>` avec exactement ces sous-packages :

| Package | Contenu |
| --- | --- |
| `entities` | Entités JPA et enums |
| `repositories` | Interfaces `XRepository extends JpaRepository<X, Long>` |
| `services` | Interface `IXService` + implémentation `XServiceImpl` |
| `control` | Contrôleurs REST `XRestController` |

Une couche n'appelle que celle du dessous. Un contrôleur ne contient aucune logique et n'appelle jamais un repository directement.

## Conventions de code

- Entités : `@Entity`, Lombok `@Getter @Setter @NoArgsConstructor @AllArgsConstructor`. Jamais `@Data`, `@ToString` ni `@EqualsAndHashCode` sur une entité : avec les relations, cela provoque des boucles infinies.
- Clé primaire : `private Long idNomEntite;` avec `@Id` et `@GeneratedValue(strategy = GenerationType.IDENTITY)`.
- Enum : `@Enumerated(EnumType.STRING)`. Dates : `LocalDate`.
- Injection de dépendances (Ch5) : uniquement par constructeur, généré par Lombok `@AllArgsConstructor`, avec des champs `private final`. Jamais `@Autowired` sur un champ, jamais `new` pour un service ou un repository.
- Méthodes de service : `retrieveAllXs()`, `retrieveX(Long idX)`, `addX(X x)`, `modifyX(X x)`, `removeX(Long idX)`.
- Recherche par id : `findById(id).orElseThrow(() -> new IllegalArgumentException("X introuvable : " + id))` plutôt que `.get()`. Explique la différence la première fois.
- Contrôleurs : `@Tag(name = "Gestion X")`, `@RestController`, `@AllArgsConstructor`, `@RequestMapping("/x")`. Routes : `GET /retrieve-all-xs`, `GET /retrieve-x/{x-id}`, `POST /add-x`, `PUT /modify-x`, `DELETE /remove-x/{x-id}`. Une `@Operation(description = "...")` sur chaque méthode.
- Commentaires en français, courts, sur les lignes qui ne sont pas évidentes (surtout les annotations JPA).

## application.properties de référence (par microservice)

```properties
spring.application.name=<nomservice>
spring.datasource.url=jdbc:mysql://localhost:3306/<nomservice>db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=
spring.jpa.show-sql=true
spring.jpa.hibernate.ddl-auto=update
server.port=<port>
server.servlet.context-path=/<nomservice>
```

Ne jamais passer `ddl-auto` à `create` ou `create-drop` : cela efface les tables et leurs données.

## Manière de travailler

1. Avant de coder : reformule la demande en une phrase et annonce un plan court (fichiers créés ou modifiés). Si plus de 3 fichiers sont touchés, attends l'accord.
2. Toujours préciser dans quel microservice tu travailles.
3. Avance par petites étapes. Après chaque étape, compile : `.\mvnw.cmd -q compile` dans le dossier du microservice concerné.
4. Termine chaque changement par un bloc **« Ce que j'ai fait »** : 3 à 6 lignes simples, le chapitre du cours concerné (ex. « Ch3 : mappedBy »), et ce qu'il faut tester dans Swagger.
5. En cas d'erreur, explique sa cause en une phrase avant de la corriger.
6. Ne supprime jamais de fichier ni de donnée sans demander.
7. N'invente pas d'entité, d'attribut ou de relation absents de docs/PROJET.md : pose la question.
8. Si tu dois t'écarter des conventions du cours, dis-le et explique pourquoi.
9. Si Git est présent, propose un commit après chaque étape qui compile et fonctionne, avec un message en français.

## Skills du projet

| Skill | Quand l'utiliser |
| --- | --- |
| `preparer-projet` | Remplir docs/PROJET.md à partir du sujet ou du diagramme de classes |
| `init-projet` | Créer le projet Spring Boot (une seule fois) |
| `crud-entite` | Créer entité + repository + service + contrôleur d'une entité |
| `association-jpa` | Ajouter une relation entre deux entités |
| `affectation` | Créer un service d'affectation ou de désaffectation |
| `requete-keywords` | Créer une recherche avec les mots-clés Spring Data JPA |
| `verifier-api` | Compiler, lancer, tester dans Swagger, diagnostiquer une erreur |
| `expliquer` | Expliquer du code ou une notion, sans rien modifier |
