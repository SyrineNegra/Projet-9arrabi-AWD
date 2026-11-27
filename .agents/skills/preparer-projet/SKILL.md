---
name: preparer-projet
description: Remplit la fiche docs/PROJET.md à partir du sujet du projet (énoncé, PDF, diagramme de classes en image ou en texte) avec les entités, attributs, enums, relations, côté propriétaire et fonctionnalités. À utiliser au tout début, avant de générer du code Spring Boot.
---

# Préparer la fiche projet

Objectif : transformer le sujet en une fiche précise que tous les autres skills utiliseront. Ce skill ne génère **aucun code Java**.

## Étapes

1. Demande le sujet si tu ne l'as pas : énoncé, PDF, capture du diagramme de classes UML, ou description en texte. Lis-le entièrement.
2. **Identité du projet** : propose un `artifactId` en minuscules avec tirets (ex. `gestion-projets`), le package `tn.esprit.<artifactid sans tiret>`, le nom de base `<artifactid sans tiret>db`, le context-path `/<artifactid sans tiret>`, le port 8089.
3. **Entités** : nom en PascalCase au singulier. Pour chaque attribut, un type Java : `String`, `Integer`, `Long`, `Float`, `Double`, `boolean`, `LocalDate`, ou un enum. Ajoute toujours la clé `idNomEntite` de type `Long`.
4. **Enums** : nom en PascalCase, valeurs en MAJUSCULES.
5. **Relations** : pour chaque trait du diagramme, note :
   - les deux entités et la cardinalité (OneToOne, OneToMany, ManyToOne, ManyToMany) ;
   - le sens : une flèche = unidirectionnelle (dans le sens de la flèche), pas de flèche = bidirectionnelle (demande confirmation) ;
   - le côté propriétaire (clé étrangère) :
     - OneToMany / ManyToOne : toujours le côté « Many » ;
     - OneToOne : l'entité principale (celle qui « possède » l'autre), sauf indication contraire ;
     - ManyToMany : demande lequel est le plus logique côté métier ;
   - la cascade éventuelle (par défaut : aucune).
6. **Fonctionnalités** : CRUD de chaque entité, puis les affectations, désaffectations et recherches demandées par le sujet, une par ligne, en français.
7. Remplace tout le contenu d'exemple de docs/PROJET.md par la fiche obtenue, en gardant le même format de tableaux.
8. Liste à la fin les **questions ouvertes** (ce qui est ambigu dans le sujet) et pose-les à l'utilisateur. Ne devine pas.
9. Résume la fiche en 5 lignes et propose l'étape suivante : `/init-projet`.

## Vérifications avant de terminer

- Chaque relation a un côté propriétaire.
- Aucun attribut sans type.
- Les noms d'attributs sont en camelCase, sans accent ni espace (ex. `coutProvisoire`, pas `coût provisoire`).
