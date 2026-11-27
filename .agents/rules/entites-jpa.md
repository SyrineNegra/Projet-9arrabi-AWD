---
trigger: glob
globs: "**/entities/*.java"
description: "Règles pour écrire les entités JPA et leurs associations (cours Ch2 et Ch3)."
---

# Entités et associations JPA

## Base de toute entité (Ch2)

- `@Entity` et `@Id` sont obligatoires. Clé : `Long idNomEntite`, `@GeneratedValue(strategy = GenerationType.IDENTITY)`.
- Lombok : `@Getter @Setter @NoArgsConstructor @AllArgsConstructor` uniquement. Pas de `@Data`, `@ToString`, `@EqualsAndHashCode`.
- Enum : `@Enumerated(EnumType.STRING)`. Date : `LocalDate`.
- Imports : `jakarta.persistence.*` (jamais `javax.persistence`).

## Côté propriétaire (Ch3, Ch9)

- Le côté propriétaire est celui qui porte la clé étrangère en base. C'est l'attribut **sans** `mappedBy`. Le cours l'appelle « Parent ».
- Le côté inverse porte `mappedBy = "<nom de l'attribut dans l'autre entité>"`. Le cours l'appelle « Child ».
- En `@OneToMany` / `@ManyToOne` bidirectionnel, `mappedBy` est toujours sur le `@OneToMany`. Le côté `@ManyToOne` est propriétaire.
- En `@ManyToMany`, le propriétaire est choisi selon le métier : prends celui indiqué dans docs/PROJET.md.
- En `@OneToOne`, le propriétaire est celui indiqué dans docs/PROJET.md (en général l'entité principale, ex. Projet pour ProjetDetail).

## Tableau de décision

| Relation | Côté propriétaire | Côté inverse (si bidirectionnelle) | Résultat en base |
| --- | --- | --- | --- |
| OneToOne | `@OneToOne private B b;` | `@OneToOne(mappedBy = "b") private A a;` | colonne `b_id_b` dans la table a |
| ManyToOne / OneToMany | `@ManyToOne private A a;` (dans B) | `@OneToMany(mappedBy = "a") private List<B> bs;` (dans A) | colonne `a_id_a` dans la table b |
| OneToMany unidirectionnelle | `@OneToMany private List<B> bs;` (dans A) | aucun | table de jointure `a_bs` |
| ManyToMany | `@ManyToMany private Set<B> bs;` | `@ManyToMany(mappedBy = "bs") private Set<A> as;` | table de jointure `a_bs` |

Utilise `Set<>` pour les `@ManyToMany` et `List<>` pour les `@OneToMany`.

## JSON et relations bidirectionnelles

- Une relation bidirectionnelle renvoyée en JSON boucle à l'infini. Mets `@JsonIgnore` (`com.fasterxml.jackson.annotation.JsonIgnore`) sur **un seul** des deux attributs.
- Choisis le côté qu'on n'a pas besoin d'envoyer ni de recevoir en JSON. Exemple : pour ajouter une entreprise avec ses équipes dans un seul JSON (Ch9), garde `Entreprise.equipes` et mets `@JsonIgnore` sur `Equipe.entreprise`. En cas de doute, demande.

## Cascade et Fetch (Ch3)

- Par défaut, aucune cascade. N'ajoute `cascade` que si docs/PROJET.md le prévoit ou si une fonctionnalité crée parent et enfants dans le même JSON (alors `CascadeType.PERSIST` ou `ALL`). Rappelle que `ALL` inclut `REMOVE`.
- Garde les FetchType par défaut (`...ToOne` = EAGER, `...ToMany` = LAZY) sauf demande explicite.
- `orphanRemoval = true` seulement si la fiche projet le demande.

## Après une modification d'entité

Rappelle de redémarrer l'application, puis de regarder dans phpMyAdmin la colonne de clé étrangère ou la table de jointure créée par Hibernate.
