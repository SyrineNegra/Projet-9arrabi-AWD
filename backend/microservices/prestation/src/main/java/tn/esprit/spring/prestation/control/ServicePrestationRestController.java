package tn.esprit.spring.prestation.control;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.prestation.entities.ServicePrestation;
import tn.esprit.spring.prestation.services.IServicePrestationService;

import java.util.List;

// Contrôleur REST pour les services prestation (Ch6 : @RestController, Swagger)
@Tag(name = "Gestion ServicePrestation")
@RestController
@AllArgsConstructor
@CrossOrigin(origins = "*")
@RequestMapping("/api/services")
public class ServicePrestationRestController {

    // Injection par constructeur (Ch5 — le contrôleur n'appelle jamais le repository directement)
    private final IServicePrestationService servicePrestationService;

    @Operation(description = "Récupère la liste de tous les services prestation disponibles")
    //@PreAuthorize("hasAnyAuthority('admin', 'prestataire', 'client', 'user')")
    @GetMapping
    public List<ServicePrestation> retrieveAllServicePrestations() {
        return servicePrestationService.retrieveAllServicePrestations();
    }

    @Operation(description = "Récupère un service prestation par son identifiant")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire', 'client')")
    @GetMapping("/{service-prestation-id}")
    public ServicePrestation retrieveServicePrestation(@PathVariable("service-prestation-id") Long idServicePrestation) {
        return servicePrestationService.retrieveServicePrestation(idServicePrestation);
    }

    @Operation(description = "Crée un nouveau service prestation")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire')")
    @PostMapping
    public ServicePrestation addServicePrestation(@RequestBody ServicePrestation servicePrestation, Authentication authentication) {
        if (authentication != null) {
            servicePrestation.setPrestataireUsername(authentication.getName());
            if ((servicePrestation.getPrestataireNom() == null || servicePrestation.getPrestataireNom().isBlank())
                    && authentication.getPrincipal() instanceof Jwt jwt) {
                String fullName = jwt.getClaimAsString("name");
                servicePrestation.setPrestataireNom(fullName != null && !fullName.isBlank() ? fullName : authentication.getName());
            }
        }
        return servicePrestationService.addServicePrestation(servicePrestation);
    }

    @Operation(description = "Met à jour un service prestation existant")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire')")
    @PutMapping("/modify-service-prestation")
    public ServicePrestation modifyServicePrestation(@RequestBody ServicePrestation servicePrestation, Authentication authentication) {
        return servicePrestationService.modifyServicePrestation(servicePrestation, authentication.getName(), isAdmin(authentication));
    }

    @Operation(description = "Supprime un service prestation par son identifiant")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire')")
    @DeleteMapping("/{service-prestation-id}")
    public void removeServicePrestation(@PathVariable("service-prestation-id") Long idServicePrestation, Authentication authentication) {
        servicePrestationService.removeServicePrestation(idServicePrestation, authentication.getName(), isAdmin(authentication));
    }

    // ---- Recherches (Ch8 : mots-clés Spring Data JPA) ----

    @Operation(description = "Recherche les services par catégorie (ex: bricolage, peinture, cours)")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire', 'client')")
    @GetMapping("/retrieve-by-categorie/{categorie}")
    public List<ServicePrestation> retrieveByCategorie(@PathVariable String categorie) {
        return servicePrestationService.retrieveByCategorie(categorie);
    }

    @Operation(description = "Recherche les services dont le prix est inférieur ou égal au montant donné")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire', 'client')")
    @GetMapping("/retrieve-by-prix-max/{prixMax}")
    public List<ServicePrestation> retrieveByPrixMax(@PathVariable Double prixMax) {
        return servicePrestationService.retrieveByPrixMax(prixMax);
    }

    @Operation(description = "Recherche les services par mot-clé dans le nom ou la description")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire', 'client')")
    @GetMapping("/search/{mot-cle}")
    public List<ServicePrestation> searchByMotCle(@PathVariable("mot-cle") String motCle) {
        return servicePrestationService.searchByMotCle(motCle);
    }

    @Operation(description = "Recherche combinée par catégorie et prix maximum")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire', 'client')")
    @GetMapping("/retrieve-by-categorie-and-prix-max")
    public List<ServicePrestation> retrieveByCategorieAndPrixMax(
            @RequestParam String categorie,
            @RequestParam Double prixMax) {
        return servicePrestationService.retrieveByCategorieAndPrixMax(categorie, prixMax);
    }

    @Operation(description = "Récupère tous les services triés par prix (direction: asc ou desc)")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire', 'client')")
    @GetMapping("/retrieve-all-sorted-by-prix")
    public List<ServicePrestation> retrieveAllSortedByPrix(
            @RequestParam(defaultValue = "asc") String direction) {
        return servicePrestationService.retrieveAllSortedByPrix(direction);
    }

    @Operation(description = "Récupère les services d'une catégorie triés par prix croissant")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire', 'client')")
    @GetMapping("/retrieve-by-categorie-sorted-by-prix/{categorie}")
    public List<ServicePrestation> retrieveByCategorieSortedByPrix(@PathVariable String categorie) {
        return servicePrestationService.retrieveByCategorieSortedByPrix(categorie);
    }

    @Operation(description = "Récupère uniquement les prestations créées par le prestataire connecté")
    //@PreAuthorize("hasAnyRole('admin', 'prestataire')")
    @GetMapping("/mes-prestations")
    public List<ServicePrestation> retrieveMesPrestations(Authentication authentication) {
        return servicePrestationService.retrieveMesPrestations(authentication.getName());
    }

    private boolean isAdmin(Authentication auth) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "admin".equals(a.getAuthority()));
    }
}
