---
name: affectation
description: Crée un service métier d'affectation ou de désaffectation entre deux entités déjà en base (affecter une équipe à une entreprise, un projet à une équipe, retirer un lien, ajouter un parent avec ses enfants) avec @Transactional et l'endpoint REST correspondant. À utiliser après association-jpa.
---

# Affectation et désaffectation (cours Ch9)

Paramètre attendu : la phrase métier (ex. « affecter un projet à une équipe »). Retrouve la fonctionnalité dans docs/PROJET.md.

## Étape 1 : appliquer les 4 règles du cours

Lis le code des deux entités et réponds à voix haute :

1. Type de relation : OneToOne, OneToMany, ManyToOne ou ManyToMany ?
2. Côté propriétaire : l'attribut **sans** `mappedBy` (le « Parent » du cours).
3. Si unidirectionnelle : quelle entité possède l'attribut ? On affecte depuis elle.
4. Donc : sur quel objet fait-on `set()`, `add()` ou `remove()`, et quel repository fait le `save()` ?

## Étape 2 : choisir le modèle

### Affecter, lien simple (OneToOne ou ManyToOne côté propriétaire)

```java
@Transactional
@Override
public void affecterEquipeAEntreprise(Long idEquipe, Long idEntreprise) {
    Equipe equipe = equipeRepository.findById(idEquipe)
            .orElseThrow(() -> new IllegalArgumentException("Equipe introuvable : " + idEquipe));
    Entreprise entreprise = entrepriseRepository.findById(idEntreprise)
            .orElseThrow(() -> new IllegalArgumentException("Entreprise introuvable : " + idEntreprise));

    // Equipe est propriétaire (@ManyToOne sans mappedBy) : c'est elle qu'on modifie
    equipe.setEntreprise(entreprise);
    equipeRepository.save(equipe);
}
```

### Affecter dans une collection (ManyToMany, ou OneToMany unidirectionnelle)

```java
@Transactional
@Override
public void affecterProjetAEquipe(Long idProjet, Long idEquipe) {
    Equipe equipe = equipeRepository.findById(idEquipe).orElseThrow(...);
    Projet projet = projetRepository.findById(idProjet).orElseThrow(...);

    equipe.getProjets().add(projet);   // Equipe est propriétaire de la table de jointure
    equipeRepository.save(equipe);
}
```

### Ajouter un parent avec ses enfants dans un seul JSON (bidirectionnelle)

Nécessite `cascade = CascadeType.PERSIST` (ou `ALL`) sur la collection du parent.

```java
@Transactional
@Override
public Entreprise ajouterEntrepriseEtEquipes(Entreprise entreprise) {
    // Equipe est propriétaire : sans cette ligne, entreprise_id resterait NULL
    entreprise.getEquipes().forEach(equipe -> equipe.setEntreprise(entreprise));
    return entrepriseRepository.save(entreprise);
}
```

### Désaffecter

```java
// Lien simple : on met la référence à null
projet.setProjetDetail(null);
projetRepository.save(projet);

// Collection : on retire l'élément (le projet n'est pas supprimé)
equipe.getProjets().remove(projet);
equipeRepository.save(equipe);
```

`remove(projet)` fonctionne parce que, dans la même transaction, JPA renvoie le même objet Projet que celui de la collection.

## Étape 3 : exposer l'endpoint

- Ajoute la méthode dans l'interface `IXService` puis dans `XServiceImpl`.
- Dans le contrôleur de l'entité propriétaire :

```java
@Operation(description = "Affecter un projet à une équipe")
@PutMapping("/affecter-projet-a-equipe/{projet-id}/{equipe-id}")
public void affecterProjetAEquipe(@PathVariable("projet-id") Long idProjet,
                                  @PathVariable("equipe-id") Long idEquipe) {
    equipeService.affecterProjetAEquipe(idProjet, idEquipe);
}
```

## Étape 4 : vérifier

1. Compile, redémarre, appelle l'endpoint dans Swagger avec des id qui existent.
2. Montre dans phpMyAdmin l'état **avant** et **après** : seule la clé étrangère ou la ligne de la table de jointure change.
3. Si rien ne change en base : l'affectation a été faite sur le côté inverse. Corrige en passant par le côté propriétaire.

## Explication à donner (Ch9)

Explique les 4 règles appliquées à ce cas, pourquoi `@Transactional` (tout ou rien), et que désaffecter supprime le lien, jamais les entités.
