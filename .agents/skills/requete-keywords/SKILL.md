---
name: requete-keywords
description: Traduit une recherche décrite en français (ex. « les projets dont le coût dépasse X ») en méthode dérivée Spring Data JPA (findBy, countBy, existsBy, deleteBy avec GreaterThan, Between, Containing, OrderBy…), éventuellement avec projection DTO, puis l'expose dans le service et le contrôleur. À utiliser pour toute recherche ou statistique simple.
---

# Requêtes avec les mots-clés Spring Data JPA (cours Ch11)

Paramètre attendu : la recherche en français. Si elle est ambiguë (inclusif ou strict, tri, sensibilité à la casse), pose la question.

## Étape 1 : construire le nom de la méthode

Syntaxe : `[sujet]By[Attribut][Keyword][And|Or ...][OrderBy...](paramètres)`

| Sujet | Retour | Usage |
| --- | --- | --- |
| `findBy`, `readBy`, `getBy` | `List<X>`, `X`, `Optional<X>` | récupérer |
| `existsBy` | `boolean` | vérifier l'existence |
| `countBy` | `long` | compter |
| `deleteBy`, `removeBy` | `void` ou `long` | supprimer (ajouter `@Transactional` dans le service) |
| `findDistinctBy` | comme find | sans doublons |

| Catégorie | Keywords |
| --- | --- |
| Comparaison | `GreaterThan`, `GreaterThanEqual`, `LessThan`, `LessThanEqual`, `Between`, `Before`, `After`, `In`, `NotIn` |
| Texte | `Like` (mettre les % soi-même), `Containing` (% ajoutés), `StartingWith`, `EndingWith`, `IgnoreCase`, `AllIgnoreCase` |
| Null et collections | `IsNull`, `IsNotNull`, `IsEmpty`, `IsNotEmpty` |
| Booléens | `True`, `False` |
| Tri | `OrderByAttributAsc`, `OrderByAttributDesc` |

- Les noms d'attributs doivent être **exactement** ceux de l'entité (majuscule initiale dans le nom de méthode).
- Traverser une association : `findByProjetDetailTechnologieContaining`. En cas d'ambiguïté, sépare avec `_` : `countByProjetDetail_DateDebutBetween`.

## Étape 2 : écrire les trois couches

```java
// ProjetRepository : la requête est déduite du nom
List<Projet> findByProjetDetailCoutProvisoireGreaterThan(Long cout);
long countByProjetDetail_DateDebutBetween(LocalDate debut, LocalDate fin);
```

```java
// Service
@Override
public List<Projet> retrieveProjetsCoutSuperieur(Long cout) {
    return projetRepository.findByProjetDetailCoutProvisoireGreaterThan(cout);
}
```

```java
// Contrôleur
@Operation(description = "Projets dont le coût provisoire dépasse une valeur")
@GetMapping("/projets-cout-superieur/{cout}")
public List<Projet> projetsCoutSuperieur(@PathVariable("cout") Long cout) {
    return projetService.retrieveProjetsCoutSuperieur(cout);
}

@Operation(description = "Nombre de projets qui commencent entre deux dates")
@GetMapping("/nb-projets-entre-dates")
public long nbProjetsEntreDates(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
    return projetService.nbProjetsEntreDates(debut, fin);
}
```

## Projection DTO (seulement si on veut une partie des champs)

- Classe dans `entities` ou un package `dto`, avec un constructeur dont les paramètres portent **les mêmes noms** que les attributs de l'entité.
- Seules les méthodes `find/read/get…By` peuvent renvoyer un DTO, pas `count`, `exists` ni `delete`.

```java
public class EquipeDTO {
    private String nomEquipe;
    private Integer nbMembres;
    public EquipeDTO(String nomEquipe, Integer nbMembres) { ... }
    // getters
}

List<EquipeDTO> findByNomEquipeContaining(String nomEquipe);
```

## Limites

Les keywords ne gèrent pas SUM, AVG, MAX, GROUP BY, HAVING ni les sous-requêtes. Dans ces cas, dis-le et propose une requête JPQL avec `@Query`, en précisant que c'est au-delà du Ch11.

## Vérifier et expliquer

1. Si l'application ne démarre pas avec « No property 'x' found for type 'Y' », un mot du nom de méthode ne correspond à aucun attribut.
2. Teste dans Swagger, puis montre dans la console le SQL généré (grâce à `spring.jpa.show-sql=true`).
3. Explique la méthode en la lisant mot par mot, avec la requête SQL équivalente à côté.
