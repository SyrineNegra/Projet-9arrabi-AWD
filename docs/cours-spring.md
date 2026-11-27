# Résumé du cours : module Architecture des SI (Spring)

Référence pour expliquer le code avec le vocabulaire du cours. Cas d'étude : gestion-projets (Projet, ProjetDetail, Equipe, Entreprise).

## Vue d'ensemble

Une requête traverse les couches dans cet ordre :

Client (Postman, Swagger UI, Angular) → Contrôleur `@RestController` → Service `@Service` → Repository `JpaRepository` → MySQL.

- Les entités `@Entity` forment le modèle qui circule entre les couches.
- Le conteneur Spring IoC crée les contrôleurs, services et repositories (ce sont des Beans) et les relie entre eux.
- Spring Boot et Maven forment le socle : pom.xml, starters, Tomcat embarqué, application.properties.

## Ch1 : Introduction à l'architecture des SI et Spring

**Rôle** : comprendre comment organiser une application avant de coder, et pourquoi Spring.

- **Système d'information** : personnes, logiciels, données et procédures qui gèrent l'information d'une organisation. L'informatique n'en est que le support.
- **Styles architecturaux** (organisation à grande échelle) :
  - Monolithe : tout dans un seul projet et un seul JAR. Simple au départ, difficile à faire grandir.
  - SOA : services réutilisables reliés par un bus d'entreprise (ESB).
  - Microservices : services indépendants, chacun avec sa base, derrière une API Gateway.
  - Événementiel : un composant publie un événement, les autres réagissent sans se connaître.
- **Patrons d'architecture** (solution réutilisable à l'intérieur d'un style) : en couches (présentation, métier, données), MVC (Modèle, Vue, Contrôleur), CQRS (séparer lecture et écriture), Hexagonal (métier isolé derrière des ports et adaptateurs), Publish/Subscribe, API Gateway.
- **Bibliothèque ou framework** : on appelle une bibliothèque ; un framework appelle notre code. C'est le principe Hollywood (« ne nous appelez pas, on vous appellera »), base de l'inversion de contrôle.
- **Spring** face à Jakarta EE et Quarkus : très mature, facile à prendre en main, dominant sur le marché de l'emploi.
- **Architecture logique** (comment le code est découpé : couches, MVC) et **physique** (où il tourne : N-tiers, par exemple Angular / Spring Boot / MySQL).
- **Analogie** : le style est le plan d'urbanisme d'une ville, le patron est le plan d'un bâtiment.
- **Notre projet** : un monolithe Spring Boot, découpé en couches, déployé en N-tiers.

## Ch2 : Spring Boot, Maven et persistance avec Spring Data JPA

**Rôle** : créer le projet et transformer une classe Java en table.

- **Spring Boot** : configuration centralisée dans `application.properties`, serveur Tomcat embarqué (rien à installer), starters (une dépendance qui ramène toutes les dépendances utiles en versions compatibles, gérées par `spring-boot-starter-parent`).
- **Les 4 starters** : Spring Web (API REST), Spring Data JPA (persistance), MySQL Driver (connexion), Lombok (moins de code répétitif).
- **Maven** : outil de build et de gestion des dépendances. Le `pom.xml` décrit le projet (groupId, artifactId, version) et ses dépendances. Les JAR sont téléchargés depuis Maven Central puis gardés dans le dépôt local `~/.m2`. Cycle de vie : compile, test, package, install, deploy.
- **Convention plutôt que configuration** : `src/main/java` (code), `src/main/resources` (configuration), `src/test/java` (tests), `target` (résultat de la compilation).
- **La pile de persistance** :
  - JDBC : on écrit le SQL à la main ; verbeux, mélange SQL et métier.
  - ORM : associe une classe à une table et un attribut à une colonne.
  - JPA : la spécification, la norme commune aux ORM.
  - Hibernate : le produit qui implémente JPA ; génère le SQL et les tables.
  - Spring Data JPA : la couche Spring au-dessus d'Hibernate, avec des interfaces prêtes à l'emploi.
- **Annotations d'entité** : `@Entity` (obligatoire), `@Id` (obligatoire), `@GeneratedValue(strategy = IDENTITY)` (auto-increment MySQL ; autres stratégies AUTO, SEQUENCE, TABLE), `@Table(name)`, `@Column(name)`, `@Enumerated(EnumType.STRING)`.
- **Lombok** : `@Getter`, `@Setter`, `@NoArgsConstructor`, `@AllArgsConstructor`, `@Builder` génèrent le code répétitif.
- **ddl-auto=update** : Hibernate crée ou met à jour les tables à partir des entités au démarrage.

## Ch3 : Associations, Fetch et Cascade

**Rôle** : traduire les liens du diagramme de classes en clés étrangères et tables de jointure.

- **Cardinalités** : `@OneToOne` (Projet ↔ ProjetDetail), `@OneToMany` / `@ManyToOne` (Entreprise ↔ Equipe), `@ManyToMany` (Equipe ↔ Projet, avec table de jointure).
- **Unidirectionnelle** : une seule entité connaît l'autre. **Bidirectionnelle** : chacune a un attribut vers l'autre.
- **mappedBy** : rend la relation bidirectionnelle. Il se place sur le côté inverse (appelé « Child » dans le cours). L'autre côté, le propriétaire (appelé « Parent »), porte la clé étrangère. En 1-N, `mappedBy` est toujours sur le `@OneToMany`, donc le côté `@ManyToOne` est propriétaire.
- **CascadeType** : propage une opération du parent vers les entités liées. PERSIST (sauvegarde), MERGE (mise à jour), REMOVE (suppression), REFRESH (rechargement), DETACH, ALL (tout). Par défaut, rien n'est propagé.
- **FetchType** : EAGER (chargé avec l'entité principale) ou LAZY (chargé à la demande). Défauts : `@OneToOne` et `@ManyToOne` en EAGER, `@OneToMany` et `@ManyToMany` en LAZY. LAZY économise la mémoire, EAGER donne un accès immédiat.
- **orphanRemoval = true** : un enfant retiré de la collection du parent est supprimé en base.

## Ch4 : JPA Repository

**Rôle** : la couche d'accès aux données. On déclare une interface, Spring génère l'implémentation au démarrage.

- Le service ne parle jamais directement à la base : il passe par un repository.
- `public interface ProjetRepository extends JpaRepository<Projet, Long> { }` : type de l'entité, puis type de sa clé.
- **Hiérarchie** : Repository (interface vide, marqueur) → CrudRepository (`save`, `findById`, `findAll`, `deleteById`) → PagingAndSortingRepository (tri et pagination) → JpaRepository (tout, plus `flush`, `saveAndFlush`). En pratique on étend JpaRepository.
- `save` sert à créer et à modifier. `findById` renvoie un `Optional`.

## Ch5 : Inversion de contrôle (IoC) et injection de dépendances (DI)

**Rôle** : Spring crée les objets et les relie, à la place du développeur.

- **Couplage fort** : une classe crée elle-même sa dépendance avec `new`. Changer une classe en casse d'autres, et on ne peut pas tester une classe seule.
- **Couplage faible** : une classe dépend d'une interface et l'implémentation lui est fournie de l'extérieur.
- **Annotations stéréotypes** : `@Component` (générique), `@Service` (métier), `@Repository` (données), `@Controller` (MVC), `@RestController` (REST). Au démarrage, Spring scanne le projet (component scanning) et crée ces objets.
- **Bean** : objet créé, configuré et géré par le conteneur Spring.
- **Portée (scope)** : singleton par défaut (une seule instance partagée) ; prototype (nouvelle instance à chaque demande) avec `@Scope("prototype")` ; request et session pour le web.
- **IoC** = le principe : le conteneur (ApplicationContext) lit la configuration, crée les Beans, injecte leurs dépendances, appelle `@PostConstruct`, les garde prêts, puis appelle `@PreDestroy` à l'arrêt.
- **DI** = le mécanisme. Trois façons d'obtenir une dépendance : `new` (couplage fort), Factory (centralisé mais manuel), injection (Spring fournit tout).
- **Types d'injection** : par constructeur (recommandé, dépendances obligatoires, champs `final`), par setter (dépendances optionnelles), par champ avec `@Autowired` (rapide mais moins testable). Avec un seul constructeur, `@Autowired` est facultatif. Lombok `@AllArgsConstructor` ou `@RequiredArgsConstructor` génère ce constructeur.
- **Plusieurs Beans du même type** : `@Primary` (choix par défaut) ou `@Qualifier("nomDuBean")` (choix précis).

## Ch6 : Spring MVC et API REST

**Rôle** : exposer le CRUD sous forme d'URL REST qui échangent du JSON.

- **Trajet d'une requête** : client → DispatcherServlet (Front Controller, reçoit tout) → HandlerMapping (trouve la méthode selon l'URL et le verbe) → `@RestController` → Service → Repository → base. Au retour, Jackson (HttpMessageConverter) convertit l'objet en JSON.
- `@Controller` renvoie une page HTML ; `@RestController` = `@Controller` + `@ResponseBody`, renvoie des données JSON.
- `@RequestMapping("/projet")` donne le préfixe d'URL. `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping` relient un verbe HTTP à une méthode.
- `@PathVariable` : valeur dans le chemin (`/projet/{id}`). `@RequestParam` : valeur dans l'URL (`?nom=valeur`). `@RequestBody` : JSON du corps converti en objet.
- **CRUD et HTTP** : Create = POST, Read = GET, Update = PUT, Delete = DELETE.
- **Codes** : 200 OK, 201 Created, 204 No Content, 400 requête invalide, 401 non authentifié, 404 introuvable, 500 erreur serveur.
- **Postman** : outil pour construire, envoyer et rejouer des requêtes HTTP.
- **Organisation du TP** : packages `entities`, `repositories`, `services` (IProjetService + ProjetServiceImpl), `control` (ProjetRestController).

## Ch6 bis : Spring Doc (OpenAPI / Swagger)

**Rôle** : générer automatiquement la documentation de l'API, et une page pour la tester.

- **OpenAPI** (anciennement Swagger v3) : format standard qui décrit les requêtes et réponses d'une API REST. Généré depuis le code, donc toujours à jour.
- **springdoc-openapi** : l'implémentation Java. Une dépendance `springdoc-openapi-starter-webmvc-ui`, aucune configuration.
- **Swagger UI** : `http://localhost:8089/<context-path>/swagger-ui/index.html`.
- `@Tag(name = "Gestion Projet")` sur le contrôleur ; `@Operation(description = "...")` sur chaque méthode.
- Postman : on écrit les requêtes à la main. Swagger : la liste des endpoints est générée et sert aussi de testeur.

## Ch9 : Affectation et désaffectation

**Rôle** : écrire les services qui relient ou délient deux entités déjà en base.

- **Règle 1** : identifier le type de relation.
- **Règle 2** : identifier le côté propriétaire (« Parent »), celui sans `mappedBy`.
- **Règle 3** : en unidirectionnel, affecter dans le sens de la relation.
- **Règle 4** : faire `set()`, `add()`, `remove()` sur le côté propriétaire. Sinon : pas d'erreur, objets liés en mémoire, mais rien en base.
- **Schéma** : récupérer les deux entités par id → lier ou délier côté propriétaire → `save`.
- **Désaffecter** : `setX(null)` ou `remove()` de la collection, puis `save`. Le lien disparaît, les entités restent.
- **ManyToMany** : même cardinalité des deux côtés, on choisit le propriétaire selon le besoin métier.
- **@Transactional** sur la méthode de service : lecture, modification et écriture en une seule transaction, tout ou rien.

## Ch11 : Spring Data JPA Keywords

**Rôle** : écrire des recherches sans SQL ; Spring déduit la requête du nom de la méthode (query derivation).

- **Syntaxe** : `[sujet]By[Attribut][Keyword](paramètres)`, par exemple `findByDateDebutBetween(d1, d2)`.
- **Sujets** : `find/read/get/stream…By` (entités), `exists…By` (boolean), `count…By` (long), `delete/remove…By`, `Distinct`.
- **Keywords** : GreaterThan, LessThan, GreaterThanEqual, LessThanEqual, Between, Before, After, In, NotIn, Like, NotLike, Containing, StartingWith, EndingWith, IsNull, IsNotNull, IsEmpty, IsNotEmpty, True, False, IgnoreCase, AllIgnoreCase, OrderBy…Asc/Desc, And, Or.
- **Like** : il faut passer les `%` soi-même. **Containing** les ajoute.
- **Associations** : `findByProjetDetailTechnologieLike` fait la jointure ; le `_` lève une ambiguïté (`countByProjetDetail_DateDebutBetween`).
- **Projection DTO** : une méthode `find…By` peut renvoyer une classe DTO (constructeur avec les champs voulus). Pas pour count, exists, delete.
- **Limites** : pas d'agrégats (SUM, AVG, MAX), de GROUP BY, de HAVING ni de sous-requêtes ; noms vite illisibles. Dans ces cas on utilise JPQL.

## Pièges fréquents

- Affecter du côté `mappedBy` : rien n'est enregistré (Ch9).
- Confondre JPA (norme) et Hibernate (produit) (Ch2).
- `CascadeType.ALL` supprime aussi les entités liées (Ch3).
- `@Controller` au lieu de `@RestController` : Spring cherche une page HTML (Ch6).
- Deux Beans du même type sans `@Primary` ni `@Qualifier` : l'application ne démarre pas (Ch5).
- `findById(id).get()` sur un id absent : exception, erreur 500 (Ch4).
- Relation bidirectionnelle en JSON sans `@JsonIgnore` : boucle infinie (Ch3, Ch6).
