---
name: verifier-api
description: Compile et lance l'application Spring Boot, teste les endpoints dans Swagger UI, vérifie la base MySQL et diagnostique les erreurs courantes (MySQL arrêté, port occupé, mappedBy, keywords, Lombok, boucle JSON, 404, 405, 415, 500). À utiliser après chaque étape de développement ou quand quelque chose ne marche pas.
---

# Vérifier l'API

## Étape 1 : compiler

`.\mvnw.cmd -q compile` (Windows) ou `./mvnw -q compile`. En cas d'erreur, lis le premier message, explique-le en une phrase, corrige.

## Étape 2 : démarrer

`.\mvnw.cmd spring-boot:run` en arrière-plan. Attends la ligne `Started ...Application in ... seconds`. Si une instance tourne déjà, arrête-la d'abord.

## Étape 3 : tester

1. Ouvre `http://localhost:8089/<contextpath>/swagger-ui/index.html` (navigateur intégré si disponible).
2. Pour chaque contrôleur concerné, dans cet ordre : POST (ajout), GET tout, GET par id, PUT, puis les affectations et recherches, et DELETE en dernier.
3. Fournis à chaque fois le JSON exact à coller.
4. Vérifie dans la console le SQL exécuté, et dans phpMyAdmin le contenu des tables.
5. Résume dans un tableau : endpoint, code HTTP obtenu, OK ou problème.

## Erreurs fréquentes

| Message ou symptôme | Cause probable | Correction |
| --- | --- | --- |
| `Communications link failure` | MySQL n'est pas démarré | Démarrer MySQL dans XAMPP ou WAMP |
| `Access denied for user 'root'` | Mauvais mot de passe MySQL | Corriger `spring.datasource.password` |
| `Port 8089 was already in use` | L'application tourne déjà | Arrêter l'ancienne instance |
| `Failed to determine a suitable driver class` | URL de base absente | Vérifier `spring.datasource.url` |
| `cannot find symbol` sur un getter ou setter | Lombok non traité à la compilation | Vérifier la dépendance Lombok et `annotationProcessorPaths` du `maven-compiler-plugin` |
| `mappedBy reference an unknown target entity property` | Nom faux dans `mappedBy` | Mettre le nom exact de l'attribut de l'autre entité |
| `No property 'x' found for type 'Y'` | Nom de méthode keyword incorrect | Corriger le nom pour qu'il colle aux attributs |
| `expected single matching bean but found 2` | Deux Beans du même type | `@Primary` ou `@Qualifier` (Ch5) |
| `StackOverflowError` ou JSON sans fin | Relation bidirectionnelle sérialisée, ou `@ToString`/`@Data` | `@JsonIgnore` sur un côté, retirer `@Data`/`@ToString` |
| `IllegalArgumentException: X introuvable` (500) | L'id n'existe pas en base | Utiliser un id existant (vérifier avec GET tout) |
| 404 Not Found | Mauvais context-path ou mauvaise route | Comparer l'URL avec `@RequestMapping` et `context-path` |
| 405 Method Not Allowed | Mauvais verbe HTTP | GET, POST, PUT ou DELETE selon l'annotation |
| 415 Unsupported Media Type | Corps envoyé sans JSON | `Content-Type: application/json` (Swagger le fait seul) |
| 400 Bad Request | JSON mal formé ou mauvais type | Vérifier les noms de champs et le format des dates `2025-01-31` |
| L'affectation ne change rien en base | Modification faite côté `mappedBy` | Passer par le côté propriétaire (Ch9) |

## Étape 4 : conclure

Bloc « Ce que j'ai vérifié » : ce qui marche, ce qui ne marche pas, et la prochaine étape conseillée. Si tout fonctionne et que Git est présent, propose un commit.
