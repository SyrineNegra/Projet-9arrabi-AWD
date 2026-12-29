package tn.esprit.spring.prestation.control;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.prestation.entities.Devis;
import tn.esprit.spring.prestation.entities.ServicePrestation;
import tn.esprit.spring.prestation.entities.StatutDevis;
import tn.esprit.spring.prestation.services.IDevisService;

import java.util.List;

// Contrôleur REST pour les devis (Ch6)
@Tag(name = "Gestion Devis")
@RestController
@AllArgsConstructor
@CrossOrigin(origins = "*")
@RequestMapping("/api/devis")
public class DevisRestController {

    private final IDevisService devisService;

    @Operation(description = "Récupère tous les devis")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT','USER')")
    @GetMapping
    public List<Devis> retrieveAllDevis() {
        return devisService.retrieveAllDevis();
    }

    @Operation(description = "Récupère un devis par son identifiant")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT', 'USER')")
    @GetMapping("/{devis-id}")
    public Devis retrieveDevis(@PathVariable("devis-id") Long idDevis) {
        return devisService.retrieveDevis(idDevis);
    }

    @Operation(description = "Crée un nouveau devis associé à un service par son ID")
    @PreAuthorize("hasAnyRole('ADMIN', 'CLIENT', 'USER')")
    @PostMapping("/{service-id}")
    public Devis addDevisToService(@PathVariable("service-id") Long idServicePrestation, @RequestBody Devis devis, Authentication authentication) {
        ServicePrestation sp = new ServicePrestation();
        sp.setIdServicePrestation(idServicePrestation);
        devis.setServicePrestation(sp);
        fillClientInfo(devis, authentication);
        return devisService.addDevis(devis);
    }

    @Operation(description = "Crée un nouveau devis (statut initialisé à EN_ATTENTE automatiquement)")
    @PreAuthorize("hasAnyRole('ADMIN', 'CLIENT', 'USER')")
    @PostMapping
    public Devis addDevis(@RequestBody Devis devis, Authentication authentication) {
        fillClientInfo(devis, authentication);
        return devisService.addDevis(devis);
    }

    private void fillClientInfo(Devis devis, Authentication authentication) {
        if (authentication != null) {
            devis.setClientUsername(authentication.getName());
            if ((devis.getClientNom() == null || devis.getClientNom().isBlank())
                    && authentication.getPrincipal() instanceof Jwt jwt) {
                String fullName = jwt.getClaimAsString("name");
                devis.setClientNom(fullName != null && !fullName.isBlank() ? fullName : authentication.getName());
            }
        }
    }

    @Operation(description = "Met à jour un devis existant (client propriétaire si EN_ATTENTE, ou admin)")
    @PreAuthorize("hasAnyRole('ADMIN', 'CLIENT', 'USER')")
    @PutMapping
    public Devis modifyDevis(@RequestBody Devis devis, Authentication authentication) {
        return devisService.modifyDevis(devis, authentication.getName(), isAdmin(authentication));
    }

    @Operation(description = "Supprime un devis par son identifiant")
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("{devis-id}")
    public void removeDevis(@PathVariable("devis-id") Long idDevis) {
        devisService.removeDevis(idDevis);
    }

    // ---- Fonctionnalités métier ----

    @Operation(description = "Annule un devis : passe son statut à ANNULE")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT', 'USER')")
    @PutMapping("/annuler-devis/{devis-id}")
    public Devis annulerDevis(@PathVariable("devis-id") Long idDevis, Authentication authentication) {
        return devisService.annulerDevis(idDevis, authentication.getName(), isAdmin(authentication));
    }

    @Operation(description = "Accepte un devis : passe son statut à ACCEPTE")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE')")
    @PutMapping("/accepter-devis/{devis-id}")
    public Devis accepterDevis(@PathVariable("devis-id") Long idDevis, Authentication authentication) {
        return devisService.accepterDevis(idDevis, authentication.getName(), isAdmin(authentication));
    }

    @Operation(description = "Refuse un devis : passe son statut à REFUSE")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE')")
    @PutMapping("/refuser-devis/{devis-id}")
    public Devis refuserDevis(@PathVariable("devis-id") Long idDevis, Authentication authentication) {
        return devisService.refuserDevis(idDevis, authentication.getName(), isAdmin(authentication));
    }

    @Operation(description = "Récupère tous les devis d'un service prestation donné")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT', 'USER')")
    @GetMapping("/retrieve-devis-by-service/{service-id}")
    public List<Devis> retrieveDevisByService(@PathVariable("service-id") Long idServicePrestation) {
        return devisService.retrieveDevisByService(idServicePrestation);
    }

    @Operation(description = "Filtre les devis par statut (EN_ATTENTE, ACCEPTE, REFUSE, ANNULE)")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT', 'USER')")
    @GetMapping("/retrieve-by-statut/{statut}")
    public List<Devis> retrieveDevisByStatut(@PathVariable StatutDevis statut) {
        return devisService.retrieveDevisByStatut(statut);
    }

    // ---- Recherches & Tris (Ch11) ----

    @Operation(description = "Recherche les devis créés entre deux dates (format: YYYY-MM-DD)")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT', 'USER')")
    @GetMapping("/retrieve-by-date-between")
    public List<Devis> retrieveByDateBetween(
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate dateDebut,
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate dateFin) {
        return devisService.retrieveByDateBetween(dateDebut, dateFin);
    }

    @Operation(description = "Récupère les devis d'un service filtrés par statut")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT', 'USER')")
    @GetMapping("/retrieve-by-service-and-statut/{service-id}/{statut}")
    public List<Devis> retrieveByServiceAndStatut(
            @PathVariable("service-id") Long idServicePrestation,
            @PathVariable StatutDevis statut) {
        return devisService.retrieveByServiceAndStatut(idServicePrestation, statut);
    }

    @Operation(description = "Récupère les devis d'un service triés par date décroissante")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT', 'USER')")
    @GetMapping("/retrieve-by-service-sorted-by-date/{service-id}")
    public List<Devis> retrieveByServiceSortedByDate(@PathVariable("service-id") Long idServicePrestation) {
        return devisService.retrieveByServiceSortedByDate(idServicePrestation);
    }

    // ---- Métier Avancé & Statistiques ----

    @Operation(description = "Calcule le chiffre d'affaires total (somme des devis acceptés) pour un service")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE')")
    @GetMapping("/chiffre-affaires/{service-id}")
    public Double calculerChiffreAffaires(@PathVariable("service-id") Long idServicePrestation) {
        return devisService.calculerChiffreAffairesService(idServicePrestation);
    }

    @Operation(description = "Compte le nombre de devis d'un service ayant un statut donné")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE')")
    @GetMapping("/count-by-service-and-statut/{service-id}/{statut}")
    public long compterDevisParServiceEtStatut(
            @PathVariable("service-id") Long idServicePrestation,
            @PathVariable StatutDevis statut) {
        return devisService.compterDevisParServiceEtStatut(idServicePrestation, statut);
    }


    @Operation(description = "Affecte un devis existant à un service prestation")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/affecter-a-service/{devis-id}/{service-id}")
    public Devis affecterDevisAService(
            @PathVariable("devis-id") Long idDevis,
            @PathVariable("service-id") Long idServicePrestation) {
        return devisService.affecterDevisAService(idDevis, idServicePrestation);
    }

    @Operation(description = "Désaffecte un devis de son service prestation")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/desaffecter/{devis-id}")
    public Devis desaffecterDevisDeService(@PathVariable("devis-id") Long idDevis) {
        return devisService.desaffecterDevisDeService(idDevis);
    }

    @Operation(description = "Recherche et trie les devis par statut, catégorie et prix proposé (asc/desc)")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE', 'CLIENT', 'USER')")
    @GetMapping("/search")
    public List<Devis> searchDevis(
            @RequestParam(required = false) StatutDevis statut,
            @RequestParam(required = false) String categorie,
            @RequestParam(defaultValue = "asc") String direction) {
        return devisService.searchDevis(statut, categorie, direction);
    }

    @Operation(description = "Récupère uniquement les devis proposés par le client connecté")
    @PreAuthorize("hasAnyRole('ADMIN', 'CLIENT', 'USER')")
    @GetMapping("/mes-devis")
    public List<Devis> searchMesDevis(
            Authentication authentication,
            @RequestParam(required = false) StatutDevis statut,
            @RequestParam(required = false) String categorie,
            @RequestParam(defaultValue = "asc") String direction) {
        return devisService.searchMesDevis(authentication.getName(), statut, categorie, direction);
    }

    @Operation(description = "Récupère uniquement les devis reçus sur les prestations du prestataire connecté")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE')")
    @GetMapping("/mes-devis-prestataire")
    public List<Devis> searchDevisPrestataire(
            Authentication authentication,
            @RequestParam(required = false) StatutDevis statut,
            @RequestParam(required = false) String categorie,
            @RequestParam(defaultValue = "asc") String direction) {
        return devisService.searchDevisPrestataire(authentication.getName(), statut, categorie, direction);
    }

    @Operation(description = "Retourne les statistiques avancées du prestataire connecté")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRESTATAIRE')")
    @GetMapping("/stats-prestataire")
    public IDevisService.PrestataireStatsDTO getStatsPrestataire(Authentication authentication) {
        return devisService.getStatsPrestataire(authentication.getName());
    }

    private boolean isAdmin(Authentication auth) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "admin".equalsIgnoreCase(a.getAuthority())
                        || "ROLE_ADMIN".equalsIgnoreCase(a.getAuthority()));
    }
}