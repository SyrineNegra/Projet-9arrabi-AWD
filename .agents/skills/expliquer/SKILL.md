---
name: expliquer
description: Explique simplement, en français et en s'appuyant sur le cours (docs/cours-spring.md), un fichier, une annotation, une erreur ou une notion Spring Boot, JPA, IoC, REST ou Swagger, sans modifier le code. À utiliser quand l'utilisateur demande « c'est quoi », « pourquoi », « explique » ou veut préparer une explication pour l'étudiante.
---

# Expliquer une notion ou du code

**Ne modifie aucun fichier** pendant ce skill.

## Étapes

1. Lis la partie de docs/cours-spring.md qui correspond à la question.
2. Si la question porte sur un fichier du projet, lis-le en entier.
3. Réponds avec cette structure :
   - **En une phrase** : ce que c'est ou ce que fait le code.
   - **Où ça se place** : la couche (contrôleur, service, repository, entité, configuration) et le trajet d'une requête si c'est utile.
   - **Le chapitre du cours** : Ch1 à Ch11, avec le vocabulaire du cours.
   - **Ligne par ligne** : seulement si du code est en jeu, et seulement les lignes importantes (annotations surtout).
   - **Une image pour s'en souvenir** : une analogie simple de la vie courante.
   - **Une question pour vérifier** : une question à poser à l'étudiante, avec la réponse attendue.
4. Utilise des phrases courtes, sans jargon non expliqué. Définis chaque terme technique la première fois (Bean, entité, ORM, endpoint…).
5. Si la question sort du programme (sécurité, tests, microservices…), dis-le en une phrase et donne seulement l'idée générale.

## Analogies du cours à réutiliser

- Style architectural = plan d'urbanisme d'une ville ; patron = plan d'un bâtiment (Ch1).
- IoC = principe Hollywood, « ne nous appelez pas, on vous appellera » (Ch1, Ch5).
- JPA = la norme ; Hibernate = le produit qui l'implémente (Ch2).
- DispatcherServlet = l'accueil qui transfère chaque appel au bon bureau (Ch6).
- Swagger = le mode d'emploi livré avec l'appareil, mis à jour automatiquement (Ch6 Spring Doc).
