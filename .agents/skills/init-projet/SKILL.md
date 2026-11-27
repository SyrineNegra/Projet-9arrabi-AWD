---
name: init-projet
description: Crée le projet Spring Boot Maven du cours (Spring Web, Spring Data JPA, MySQL Driver, Lombok, springdoc-openapi), configure application.properties, crée les packages entities, repositories, services, control, puis vérifie que l'application démarre. À utiliser une seule fois, après preparer-projet.
---

# Initialiser le projet Spring Boot (cours Ch2)

## Pré-requis à vérifier d'abord

1. `docs/PROJET.md` est rempli (sinon, propose `/preparer-projet`).
2. `java -version` affiche 17 ou plus. Sinon, explique comment installer un JDK 17 ou 21 (Temurin) et arrête-toi.
3. MySQL tourne sur le port 3306 : demande à l'utilisateur de démarrer MySQL dans XAMPP ou WAMP et de confirmer.
4. Aucun `pom.xml` n'existe déjà à la racine. S'il en existe un, arrête-toi et demande.

## Étapes

1. **Générer le projet avec Spring Initializr.** Sous Windows (PowerShell), en remplaçant les valeurs par celles de docs/PROJET.md :

   ```powershell
   Invoke-WebRequest "https://start.spring.io/starter.zip?type=maven-project&language=java&javaVersion=17&groupId=tn.esprit&artifactId=<artifactId>&name=<artifactId>&packageName=tn.esprit.<package>&dependencies=web,data-jpa,mysql,lombok" -OutFile starter.zip
   Expand-Archive starter.zip -DestinationPath _starter
   ```

   Ailleurs : `curl -o starter.zip "<même URL>"` puis `unzip starter.zip -d _starter`.

2. **Ramener le contenu à la racine du workspace** (à côté de AGENTS.md, docs et .agents), sans écraser ces fichiers. Supprime ensuite `starter.zip` et `_starter` (fichiers temporaires que tu viens de créer).
3. **Ajouter springdoc** dans le `pom.xml`. Lis la version de Spring Boot dans `<parent>` :
   - Spring Boot 3.x → `springdoc-openapi-starter-webmvc-ui` en version 2.x ;
   - Spring Boot 4.x → `springdoc-openapi-starter-webmvc-ui` en version 3.x.
   Prends la dernière version de la bonne branche sur Maven Central (search.maven.org) ou springdoc.org. Ne mets pas une version au hasard.

   ```xml
   <dependency>
       <groupId>org.springdoc</groupId>
       <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
       <version>VERSION_COMPATIBLE</version>
   </dependency>
   ```

4. **Configurer `src/main/resources/application.properties`** :

   ```properties
   spring.application.name=<artifactId>
   # Base de données MySQL (XAMPP / WAMP), créée si elle n'existe pas
   spring.datasource.url=jdbc:mysql://localhost:3306/<nomdb>?createDatabaseIfNotExist=true
   spring.datasource.username=root
   spring.datasource.password=
   # JPA / Hibernate : affiche le SQL et met à jour les tables à partir des entités
   spring.jpa.show-sql=true
   spring.jpa.hibernate.ddl-auto=update
   # Serveur Tomcat embarqué
   server.port=8089
   server.servlet.context-path=/<contextpath>
   ```

   Si l'utilisateur a un mot de passe MySQL, demande-le et mets-le dans `spring.datasource.password`.

5. **Créer les packages** vides sous `src/main/java/tn/esprit/<package>/` : `entities`, `repositories`, `services`, `control` (ajoute un fichier `package-info.java` dans chacun pour qu'ils existent).
6. **Compiler** : `.\mvnw.cmd -q compile` (Windows) ou `./mvnw -q compile`.
7. **Démarrer** : `.\mvnw.cmd spring-boot:run`. Attends la ligne `Started ...Application`. Lis le skill `verifier-api` si une erreur apparaît.
8. **Vérifier** :
   - Swagger UI s'ouvre (vide pour l'instant) : `http://localhost:8089/<contextpath>/swagger-ui/index.html`. Ouvre-le dans le navigateur intégré si possible.
   - La base `<nomdb>` apparaît dans phpMyAdmin.
9. Si Git est installé, propose `git init` puis un premier commit « Initialisation du projet Spring Boot ».

## Explication à donner à la fin (Ch2)

Explique simplement : le rôle du `pom.xml` et des 4 starters, le Tomcat embarqué, `application.properties`, l'arborescence Maven (`src/main/java`, `src/main/resources`, `target`) et ce que fait `ddl-auto=update`. Propose l'étape suivante : `/crud-entite` pour la première entité de la fiche.
