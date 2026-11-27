---
name: crud-entite
description: Crée pour une entité de la fiche projet les quatre fichiers du cours (entité JPA, repository JpaRepository, interface IXService et XServiceImpl, contrôleur XRestController avec Swagger) qui exposent le CRUD complet en REST. À utiliser pour chaque entité, sans ses relations.
---

# CRUD complet d'une entité (cours Ch2, Ch4, Ch5, Ch6)

Paramètre attendu : le nom de l'entité (ex. `/crud-entite Equipe`). S'il manque, demande-le. Lis ses attributs dans docs/PROJET.md.

**Ne crée pas encore les relations** (`@OneToMany`, etc.) : elles viennent ensuite avec le skill `association-jpa`. Si l'entité utilise un enum, crée-le aussi dans `entities`.

## Fichiers à créer (exemple avec Equipe, à adapter)

### 1. `entities/Equipe.java` (Ch2)

```java
package tn.esprit.<package>.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Equipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)   // AUTO_INCREMENT MySQL
    private Long idEquipe;

    private String nomEquipe;

    private Integer nbMembres;

    @Enumerated(EnumType.STRING)   // stocke le nom de la valeur, pas son numéro
    private Domaine domaine;
}
```

### 2. `repositories/EquipeRepository.java` (Ch4)

```java
package tn.esprit.<package>.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.esprit.<package>.entities.Equipe;

public interface EquipeRepository extends JpaRepository<Equipe, Long> {
}
```

### 3. `services/IEquipeService.java` et `services/EquipeServiceImpl.java` (Ch5)

```java
public interface IEquipeService {
    List<Equipe> retrieveAllEquipes();
    Equipe retrieveEquipe(Long idEquipe);
    Equipe addEquipe(Equipe equipe);
    Equipe modifyEquipe(Equipe equipe);
    void removeEquipe(Long idEquipe);
}
```

```java
@Service
@AllArgsConstructor
public class EquipeServiceImpl implements IEquipeService {

    private final EquipeRepository equipeRepository;   // injecté par Spring (constructeur)

    @Override
    public List<Equipe> retrieveAllEquipes() {
        return equipeRepository.findAll();
    }

    @Override
    public Equipe retrieveEquipe(Long idEquipe) {
        return equipeRepository.findById(idEquipe)
                .orElseThrow(() -> new IllegalArgumentException("Equipe introuvable : " + idEquipe));
    }

    @Override
    public Equipe addEquipe(Equipe equipe) {
        return equipeRepository.save(equipe);
    }

    @Override
    public Equipe modifyEquipe(Equipe equipe) {
        return equipeRepository.save(equipe);   // save met à jour si l'id existe
    }

    @Override
    public void removeEquipe(Long idEquipe) {
        equipeRepository.deleteById(idEquipe);
    }
}
```

### 4. `control/EquipeRestController.java` (Ch6, Ch6 Spring Doc)

```java
@Tag(name = "Gestion Equipe")
@RestController
@AllArgsConstructor
@RequestMapping("/equipe")
public class EquipeRestController {

    private final IEquipeService equipeService;

    @Operation(description = "Récupérer toutes les équipes")
    @GetMapping("/retrieve-all-equipes")
    public List<Equipe> getEquipes() {
        return equipeService.retrieveAllEquipes();
    }

    @Operation(description = "Récupérer une équipe par son id")
    @GetMapping("/retrieve-equipe/{equipe-id}")
    public Equipe retrieveEquipe(@PathVariable("equipe-id") Long idEquipe) {
        return equipeService.retrieveEquipe(idEquipe);
    }

    @Operation(description = "Ajouter une équipe")
    @PostMapping("/add-equipe")
    public Equipe addEquipe(@RequestBody Equipe equipe) {
        return equipeService.addEquipe(equipe);
    }

    @Operation(description = "Modifier une équipe (l'id doit être dans le JSON)")
    @PutMapping("/modify-equipe")
    public Equipe modifyEquipe(@RequestBody Equipe equipe) {
        return equipeService.modifyEquipe(equipe);
    }

    @Operation(description = "Supprimer une équipe par son id")
    @DeleteMapping("/remove-equipe/{equipe-id}")
    public void removeEquipe(@PathVariable("equipe-id") Long idEquipe) {
        equipeService.removeEquipe(idEquipe);
    }
}
```

Imports Swagger : `io.swagger.v3.oas.annotations.Operation` et `io.swagger.v3.oas.annotations.tags.Tag`.

## Après la création

1. Compile, puis redémarre l'application.
2. Vérifie dans phpMyAdmin que la table a été créée avec les bonnes colonnes.
3. Donne un **JSON d'exemple** prêt à coller dans Swagger pour `POST /add-x` (sans l'id), puis l'ordre de test : POST → GET all → GET by id → PUT (avec l'id) → DELETE.
4. Bloc « Ce que j'ai fait » : un fichier par couche, avec le chapitre (entité Ch2, repository Ch4, injection Ch5, contrôleur Ch6, Swagger Ch6 Doc) et le trajet d'une requête (Contrôleur → Service → Repository → MySQL).
