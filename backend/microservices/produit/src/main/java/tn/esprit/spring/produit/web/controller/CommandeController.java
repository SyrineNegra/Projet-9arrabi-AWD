package tn.esprit.spring.produit.web.controller;

import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.produit.domain.Commande;
import tn.esprit.spring.produit.service.CommandeServiceIMPL;
import tn.esprit.spring.produit.web.dto.AppliquerCodePromoRequest;
import tn.esprit.spring.produit.web.dto.CommandeResponse;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/api/commandes")
public class CommandeController {

    private final CommandeServiceIMPL commandeService;

    @PostMapping
    @Operation(description = "Cette méthode ajoute une commande dans la BD")
    public Commande ajouterCommande(@Valid @RequestBody Commande s) {
        return commandeService.ajouterCommande(s);
    }

    @PostMapping("/{id}/appliquer-promo")
    @Operation(description = "Valide un code promo via OpenFeign, décrémente son quota et recalcule le total de la commande")
    public ResponseEntity<CommandeResponse> appliquerCodePromo(
            @PathVariable Long id,
            @RequestParam(required = false) String code,
            @RequestBody(required = false) AppliquerCodePromoRequest request
    ) {
        String codePromo = (code != null && !code.isBlank())
                ? code
                : (request != null ? request.codePromo() : null);
        return ResponseEntity.ok(commandeService.appliquerCodePromo(id, codePromo));
    }

    @GetMapping
    @Operation(description = "Cette méthode récupère la liste des Commandes.")
    public List<Commande> listerCommandes() {
        return commandeService.listerCommandes();
    }

    @GetMapping("/{id}")
    @Operation(description = "Cette méthode récupère une commande par son ID.")
    public Commande listerCommandeParId(@PathVariable Long id) {
        return commandeService.recupererCommande(id);
    }

    @PutMapping("/{id}")
    @Operation(description = "Cette méthode modifie une Commande dans la BD")
    public Commande modifierCommande(@RequestBody Commande s, @PathVariable Long id) {
        return commandeService.modifierCommande(s, id);
    }

    @DeleteMapping("/{id}")
    @Operation(description = "Cette méthode efface une Commande de la BD")
    public void supprimerCommande(@PathVariable Long id) {
        commandeService.supprimerCommande(id);
    }
}