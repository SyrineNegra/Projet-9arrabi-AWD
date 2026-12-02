package tn.esprit.spring.prestation.control;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.prestation.entities.ServicePrestation;
import tn.esprit.spring.prestation.services.IServicePrestationService;

import java.util.List;

// Contrôleur REST pour les services prestation (Ch6 : @RestController, Swagger)
@Tag(name = "Gestion ServicePrestation")
@RestController
@AllArgsConstructor
@CrossOrigin(origins = "*")
@RequestMapping("/service-prestation")
public class ServicePrestationRestController {

    // Injection par constructeur (Ch5 — le contrôleur n'appelle jamais le repository directement)
    private final IServicePrestationService servicePrestationService;

    @Operation(description = "Récupère la liste de tous les services prestation disponibles")
    @GetMapping("/retrieve-all-service-prestations")
    public List<ServicePrestation> retrieveAllServicePrestations() {
        return servicePrestationService.retrieveAllServicePrestations();
    }

    @Operation(description = "Récupère un service prestation par son identifiant")
    @GetMapping("/retrieve-service-prestation/{service-prestation-id}")
    public ServicePrestation retrieveServicePrestation(@PathVariable("service-prestation-id") Long idServicePrestation) {
        return servicePrestationService.retrieveServicePrestation(idServicePrestation);
    }

    @Operation(description = "Crée un nouveau service prestation")
    @PostMapping("/add-service-prestation")
    public ServicePrestation addServicePrestation(@RequestBody ServicePrestation servicePrestation) {
        return servicePrestationService.addServicePrestation(servicePrestation);
    }

    @Operation(description = "Met à jour un service prestation existant")
    @PutMapping("/modify-service-prestation")
    public ServicePrestation modifyServicePrestation(@RequestBody ServicePrestation servicePrestation) {
        return servicePrestationService.modifyServicePrestation(servicePrestation);
    }

    @Operation(description = "Supprime un service prestation par son identifiant")
    @DeleteMapping("/remove-service-prestation/{service-prestation-id}")
    public void removeServicePrestation(@PathVariable("service-prestation-id") Long idServicePrestation) {
        servicePrestationService.removeServicePrestation(idServicePrestation);
    }

    // ---- Recherches (Ch8 : mots-clés Spring Data JPA) ----

    @Operation(description = "Recherche les services par catégorie (ex: bricolage, peinture, cours)")
    @GetMapping("/retrieve-by-categorie/{categorie}")
    public List<ServicePrestation> retrieveByCategorie(@PathVariable String categorie) {
        return servicePrestationService.retrieveByCategorie(categorie);
    }

    @Operation(description = "Recherche les services dont le prix est inférieur ou égal au montant donné")
    @GetMapping("/retrieve-by-prix-max/{prixMax}")
    public List<ServicePrestation> retrieveByPrixMax(@PathVariable Double prixMax) {
        return servicePrestationService.retrieveByPrixMax(prixMax);
    }

    @Operation(description = "Recherche les services par mot-clé dans le nom ou la description")
    @GetMapping("/search/{mot-cle}")
    public List<ServicePrestation> searchByMotCle(@PathVariable("mot-cle") String motCle) {
        return servicePrestationService.searchByMotCle(motCle);
    }

    @Operation(description = "Recherche combinée par catégorie et prix maximum")
    @GetMapping("/retrieve-by-categorie-and-prix-max")
    public List<ServicePrestation> retrieveByCategorieAndPrixMax(
            @RequestParam String categorie,
            @RequestParam Double prixMax) {
        return servicePrestationService.retrieveByCategorieAndPrixMax(categorie, prixMax);
    }

    @Operation(description = "Récupère tous les services triés par prix (direction: asc ou desc)")
    @GetMapping("/retrieve-all-sorted-by-prix")
    public List<ServicePrestation> retrieveAllSortedByPrix(
            @RequestParam(defaultValue = "asc") String direction) {
        return servicePrestationService.retrieveAllSortedByPrix(direction);
    }

    @Operation(description = "Récupère les services d'une catégorie triés par prix croissant")
    @GetMapping("/retrieve-by-categorie-sorted-by-prix/{categorie}")
    public List<ServicePrestation> retrieveByCategorieSortedByPrix(@PathVariable String categorie) {
        return servicePrestationService.retrieveByCategorieSortedByPrix(categorie);
    }
}
