---
trigger: glob
globs: "**/services/*.java"
description: "Règles pour la couche service : CRUD, affectations, transactions (cours Ch5 et Ch9)."
---

# Couche service

- Chaque entité a une interface `IXService` et une classe `XServiceImpl implements IXService`.
- `XServiceImpl` porte `@Service` et `@AllArgsConstructor`. Les repositories sont des champs `private final`, injectés par constructeur (Ch5).
- Un service utilise des repositories. Il n'appelle jamais un contrôleur.
- Recherche par id : `orElseThrow(() -> new IllegalArgumentException("X introuvable : " + id))`.
- `save()` sert à la fois à créer et à modifier.

## Affectation et désaffectation (Ch9)

Avant d'écrire la méthode, vérifie dans le code des entités :

1. Le type de relation (OneToOne, OneToMany, ManyToOne, ManyToMany).
2. Le côté propriétaire : l'attribut **sans** `mappedBy`.
3. En unidirectionnel, le sens de la relation : on affecte depuis l'entité qui a l'attribut.
4. Les opérations `set()`, `add()`, `remove()` se font sur le côté propriétaire, puis `save()` de ce côté.

Schéma de toute méthode d'affectation :

1. `findById` des deux entités (avec `orElseThrow`).
2. `set` / `add` / `remove` côté propriétaire.
3. `save` de l'entité propriétaire.

- Désaffecter = `setX(null)` ou `getXs().remove(x)`. On supprime le lien, jamais les entités.
- Toute méthode qui lit puis écrit (affectation, désaffectation, ajout parent + enfants) porte `@Transactional` (`org.springframework.transaction.annotation.Transactional`).
- Ajout d'un parent avec ses enfants en bidirectionnel : renseigner le côté propriétaire de chaque enfant avant le `save` (ex. `entreprise.getEquipes().forEach(e -> e.setEntreprise(entreprise));`), sinon la clé étrangère reste NULL.
