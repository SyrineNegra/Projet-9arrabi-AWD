---
trigger: glob
globs: "**/control/*.java"
description: "Règles pour les contrôleurs REST et la documentation Swagger (cours Ch6 et Ch6 Spring Doc)."
---

# Contrôleurs REST

- Annotations de classe, dans cet ordre : `@Tag(name = "Gestion X")`, `@RestController`, `@AllArgsConstructor`, `@RequestMapping("/x")`.
- Le contrôleur dépend de l'interface `IXService` (champ `private final`), jamais de `XServiceImpl` ni d'un repository.
- Aucune logique dans le contrôleur : il reçoit, appelle le service, renvoie le résultat.
- Le contrôleur renvoie directement l'entité ou la liste (style du cours). Jackson la convertit en JSON.
- `@Controller` est réservé aux pages HTML : ici on utilise toujours `@RestController`.

## Verbes HTTP (Ch6)

| Opération | Verbe | Annotation | Données |
| --- | --- | --- | --- |
| Créer | POST | `@PostMapping("/add-x")` | `@RequestBody X x` |
| Lire tout | GET | `@GetMapping("/retrieve-all-xs")` | aucune |
| Lire un | GET | `@GetMapping("/retrieve-x/{x-id}")` | `@PathVariable("x-id") Long idX` |
| Modifier | PUT | `@PutMapping("/modify-x")` | `@RequestBody X x` |
| Supprimer | DELETE | `@DeleteMapping("/remove-x/{x-id}")` | `@PathVariable("x-id") Long idX` |
| Affecter / désaffecter | PUT | `@PutMapping("/affecter-a-a-b/{a-id}/{b-id}")` | deux `@PathVariable` |
| Rechercher | GET | `@GetMapping("/...")` | `@PathVariable` ou `@RequestParam` |

- Toujours nommer la variable de chemin : `@PathVariable("x-id")`.
- Pour une date en paramètre : `@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date` (format `2025-01-31`).

## Swagger (Ch6 Spring Doc)

- Imports : `io.swagger.v3.oas.annotations.Operation` et `io.swagger.v3.oas.annotations.tags.Tag`.
- Une `@Operation(description = "...")` en français sur chaque méthode, qui dit ce que fait l'endpoint.
- Après un ajout d'endpoint, indique l'URL de Swagger UI : `http://localhost:8089/<contextpath>/swagger-ui/index.html`.
