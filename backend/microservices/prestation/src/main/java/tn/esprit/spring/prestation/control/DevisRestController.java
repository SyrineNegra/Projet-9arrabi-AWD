package tn.esprit.spring.prestation.control;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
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
@RequestMapping("/devis")
public class DevisRestController {

    private final IDevisService devisService;

    @Operation(description = "Récupère tous les devis")
    @GetMapping("/retrieve-all-devis")
    public List<Devis> retrieveAllDevis() {
        return devisService.retrieveAllDevis();
    }

    @Operation(description = "Récupère un devis par son identifiant")
    @GetMapping("/retrieve-devis/{devis-id}")
    public Devis retrieveDevis(@PathVariable("devis-id") Long idDevis) {
        return devisService.retrieveDevis(idDevis);
    }

    @Operation(description = "Crée un nouveau devis associé à un service par son ID")
    @PostMapping("/add-devis/{service-id}")
    public Devis addDevisToService(@PathVariable("service-id") Long idServicePrestation, @RequestBody Devis devis) {
        ServicePrestation sp = new ServicePrestation();
        sp.setIdServicePrestation(idServicePrestation);
        devis.setServicePrestation(sp);
        return devisService.addDevis(devis);
    }

    @Operation(description = "Crée un nouveau devis (statut initialisé à EN_ATTENTE automatiquement)")
    @PostMapping("/add-devis")
    public Devis addDevis(@RequestBody Devis devis) {
        return devisService.addDevis(devis);
    }

    @Operation(description = "Met à jour un devis existant")
    @PutMapping("/modify-devis")
    public Devis modifyDevis(@RequestBody Devis devis) {
        return devisService.modifyDevis(devis);
    }

    @Operation(description = "Supprime un devis par son identifiant")
    @DeleteMapping("/remove-devis/{devis-id}")
    public void removeDevis(@PathVariable("devis-id") Long idDevis) {
        devisService.removeDevis(idDevis);
    }

    // ---- Fonctionnalités métier ----

    @Operation(description = "Annule un devis : passe son statut à ANNULE")
    @PutMapping("/annuler-devis/{devis-id}")
    public Devis annulerDevis(@PathVariable("devis-id") Long idDevis) {
        return devisService.annulerDevis(idDevis);
    }

    @Operation(description = "Accepte un devis : passe son statut à ACCEPTE")
    @PutMapping("/accepter-devis/{devis-id}")
    public Devis accepterDevis(@PathVariable("devis-id") Long idDevis) {
        return devisService.accepterDevis(idDevis);
    }

    @Operation(description = "Récupère tous les devis d'un service prestation donné")
    @GetMapping("/retrieve-devis-by-service/{service-id}")
    public List<Devis> retrieveDevisByService(@PathVariable("service-id") Long idServicePrestation) {
        return devisService.retrieveDevisByService(idServicePrestation);
    }

    @Operation(description = "Filtre les devis par statut (EN_ATTENTE, ACCEPTE, REFUSE, ANNULE)")
    @GetMapping("/retrieve-by-statut/{statut}")
    public List<Devis> retrieveDevisByStatut(@PathVariable StatutDevis statut) {
        return devisService.retrieveDevisByStatut(statut);
    }

    // ---- Recherches & Tris (Ch11) ----

    @Operation(description = "Recherche les devis créés entre deux dates (format: YYYY-MM-DD)")
    @GetMapping("/retrieve-by-date-between")
    public List<Devis> retrieveByDateBetween(
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate dateDebut,
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate dateFin) {
        return devisService.retrieveByDateBetween(dateDebut, dateFin);
    }

    @Operation(description = "Récupère les devis d'un service filtrés par statut")
    @GetMapping("/retrieve-by-service-and-statut/{service-id}/{statut}")
    public List<Devis> retrieveByServiceAndStatut(
            @PathVariable("service-id") Long idServicePrestation,
            @PathVariable StatutDevis statut) {
        return devisService.retrieveByServiceAndStatut(idServicePrestation, statut);
    }

    @Operation(description = "Récupère les devis d'un service triés par date décroissante")
    @GetMapping("/retrieve-by-service-sorted-by-date/{service-id}")
    public List<Devis> retrieveByServiceSortedByDate(@PathVariable("service-id") Long idServicePrestation) {
        return devisService.retrieveByServiceSortedByDate(idServicePrestation);
    }

    // ---- Métier Avancé & Statistiques ----

    @Operation(description = "Calcule le chiffre d'affaires total (somme des devis acceptés) pour un service")
    @GetMapping("/chiffre-affaires/{service-id}")
    public Double calculerChiffreAffaires(@PathVariable("service-id") Long idServicePrestation) {
        return devisService.calculerChiffreAffairesService(idServicePrestation);
    }

    @Operation(description = "Compte le nombre de devis d'un service ayant un statut donné")
    @GetMapping("/count-by-service-and-statut/{service-id}/{statut}")
    public long compterDevisParServiceEtStatut(
            @PathVariable("service-id") Long idServicePrestation,
            @PathVariable StatutDevis statut) {
        return devisService.compterDevisParServiceEtStatut(idServicePrestation, statut);
    }

    // ---- Affectation / Désaffectation (Ch9) ----

    @Operation(description = "Affecte un devis existant à un service prestation")
    @PutMapping("/affecter-a-service/{devis-id}/{service-id}")
    public Devis affecterDevisAService(
            @PathVariable("devis-id") Long idDevis,
            @PathVariable("service-id") Long idServicePrestation) {
        return devisService.affecterDevisAService(idDevis, idServicePrestation);
    }

    @Operation(description = "Désaffecte un devis de son service prestation")
    @PutMapping("/desaffecter/{devis-id}")
    public Devis desaffecterDevisDeService(@PathVariable("devis-id") Long idDevis) {
        return devisService.desaffecterDevisDeService(idDevis);
    }
}
