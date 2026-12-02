package tn.esprit.spring.localisation.web.controller.dto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tn.esprit.spring.localisation.service.iLocalisationService;

import java.util.List;

@RestController
@RequestMapping("/api/localisations")
@Tag(name = "Localisation", description = "CRUD des localisations")
public class LocalisationController {

    private final iLocalisationService service;

    public LocalisationController(iLocalisationService service) {
        this.service = service;
    }

    @PostMapping
    @Operation(summary = "Ajouter une localisation")
    @ApiResponse(responseCode = "200", description = "Localisation creee")
    public LocalisationResponse ajouterLocalisation(@Valid @RequestBody LocalisationRequest request) {
        return service.ajouterLocalisation(request);
    }

    @GetMapping
    @Operation(summary = "Lister les localisations")
    public List<LocalisationResponse> listerLocalisations() {
        return service.listerLocalisations();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Recuperer une localisation par ID")
    @ApiResponse(responseCode = "404", description = "Localisation introuvable")
    public LocalisationResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier une localisation")
    public LocalisationResponse modifierLocalisation(@Valid @RequestBody LocalisationRequest request,
                                                     @PathVariable Long id) {
        return service.modifierLocalisation(request, id);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une localisation")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerLocalisation(@PathVariable Long id) {
        service.supprimerLocalisation(id);
    }
}
