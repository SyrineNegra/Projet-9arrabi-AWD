---
name: association-jpa
description: Ajoute une relation JPA entre deux entités existantes (OneToOne, OneToMany, ManyToOne, ManyToMany, unidirectionnelle ou bidirectionnelle) avec mappedBy, côté propriétaire, cascade, fetch et @JsonIgnore, d'après la fiche projet. À utiliser après avoir créé les entités avec crud-entite.
---

# Ajouter une association entre deux entités (cours Ch3)

Paramètres attendus : les deux entités (ex. `/association-jpa Entreprise Equipe`). Lis la ligne correspondante dans docs/PROJET.md : cardinalité, sens, côté propriétaire, cascade. Si la ligne manque ou est ambiguë, demande avant de coder.

## Étape 1 : annoncer le choix

Avant de modifier le code, écris en une ligne : « Relation X, sens Y, propriétaire Z, donc la clé étrangère sera dans la table T ».

## Étape 2 : appliquer le bon modèle

### OneToOne (exemple Projet → ProjetDetail, Projet propriétaire)

```java
// Projet.java : côté propriétaire, la colonne projet_detail_id_projet_detail sera dans la table projet
@OneToOne(cascade = CascadeType.ALL)   // cascade seulement si on crée projet + détail dans le même JSON
private ProjetDetail projetDetail;
```

Si bidirectionnelle, en plus :

```java
// ProjetDetail.java : côté inverse
@OneToOne(mappedBy = "projetDetail")
@JsonIgnore   // évite la boucle infinie en JSON
private Projet projet;
```

### ManyToOne seule (exemple Equipe → Entreprise)

```java
// Equipe.java : colonne entreprise_id_entreprise dans la table equipe
@ManyToOne
private Entreprise entreprise;
```

### OneToMany seule (exemple Entreprise → Equipe)

```java
// Entreprise.java : JPA crée une table de jointure entreprise_equipes
@OneToMany
private List<Equipe> equipes;
```

### OneToMany / ManyToOne bidirectionnelle (exemple Entreprise ↔ Equipe)

```java
// Entreprise.java : côté inverse (le côté "un")
@OneToMany(mappedBy = "entreprise")
private List<Equipe> equipes;

// Equipe.java : côté propriétaire (le côté "plusieurs")
@ManyToOne
@JsonIgnore   // ou sur Entreprise.equipes, selon le JSON voulu
private Entreprise entreprise;
```

### ManyToMany (exemple Equipe ↔ Projet, Equipe propriétaire)

```java
// Equipe.java : côté propriétaire, crée la table de jointure equipe_projets
@ManyToMany
private Set<Projet> projets;

// Projet.java : côté inverse, seulement si bidirectionnelle
@ManyToMany(mappedBy = "projets")
@JsonIgnore
private Set<Equipe> equipes;
```

## Étape 3 : règles à respecter

- `mappedBy` contient le **nom de l'attribut** de l'autre entité, pas le nom de la table.
- `@JsonIgnore` sur un seul des deux côtés d'une relation bidirectionnelle (voir la règle entites-jpa).
- Pas de cascade sauf si la fiche ou la fonctionnalité le demande. Rappelle que `CascadeType.ALL` inclut la suppression en cascade.
- FetchType par défaut, sauf demande.

## Étape 4 : vérifier

1. Compile et redémarre.
2. Dans phpMyAdmin, montre où est apparue la clé étrangère ou la table de jointure.
3. Si le démarrage échoue avec « mappedBy reference an unknown target entity property », le nom dans `mappedBy` est faux.

## Explication à donner (Ch3)

Explique : la cardinalité, uni ou bidirectionnelle, pourquoi ce côté est propriétaire (il porte la clé étrangère), ce que fait `mappedBy`, et pourquoi `@JsonIgnore`. Précise que dans le cours le propriétaire est appelé « Parent ». Propose ensuite `/affectation` pour relier des enregistrements existants.
