package tn.esprit.spring.produit.web.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import tn.esprit.spring.produit.domain.Commande;
import tn.esprit.spring.produit.service.CommandeServiceIMPL;
import tn.esprit.spring.produit.web.dto.AppliquerCodePromoRequest;
import tn.esprit.spring.produit.web.dto.CommandeResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/api/commandes")
@Tag(name = "Commandes")
@ApiResponse(responseCode = "401", description = "Non authentifié", content = @Content)
public class CommandeController {

    private final CommandeServiceIMPL commandeService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Créer une commande", description = "Ajoute une commande et diminue le stock")
    @ApiResponse(responseCode = "200", description = "Commande créée")
    @ApiResponse(responseCode = "400", description = "Données invalides", content = @Content)
    @ApiResponse(responseCode = "403", description = "Tâche réservée à l'admin", content = @Content)
    @ApiResponse(responseCode = "500", description = "Produit introuvable ou stock insuffisant", content = @Content)
    public Commande ajouterCommande(@Valid @RequestBody Commande s) {
        return commandeService.ajouterCommande(s);
    }

    @PostMapping("/{id}/appliquer-promo")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Appliquer un code promo", description = "Valide le code via OpenFeign, consomme son quota et recalcule le total")
    @ApiResponse(responseCode = "200", description = "Code appliqué")
    @ApiResponse(responseCode = "403", description = "Tâche réservée à l'admin", content = @Content)
    @ApiResponse(responseCode = "404", description = "Code promo introuvable", content = @Content)
    @ApiResponse(responseCode = "500", description = "Commande introuvable ou code invalide", content = @Content)
    @ApiResponse(responseCode = "503", description = "Service promotion indisponible", content = @Content)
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
    @Operation(summary = "Lister les commandes", description = "Récupère la liste des commandes")
    @ApiResponse(responseCode = "200", description = "Liste des commandes")
    public List<Commande> listerCommandes() {
        return commandeService.listerCommandes();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter une commande", description = "Récupère une commande par son ID")
    @ApiResponse(responseCode = "200", description = "Commande trouvée")
    public Commande listerCommandeParId(@PathVariable Long id) {
        return commandeService.recupererCommande(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Modifier une commande", description = "Modifie une commande dans la BD")
    @ApiResponse(responseCode = "200", description = "Commande modifiée")
    @ApiResponse(responseCode = "403", description = "Tâche réservée à l'admin", content = @Content)
    public Commande modifierCommande(@RequestBody Commande s, @PathVariable Long id) {
        return commandeService.modifierCommande(s, id);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer une commande", description = "Supprime une commande de la BD")
    @ApiResponse(responseCode = "200", description = "Commande supprimée")
    @ApiResponse(responseCode = "403", description = "Tâche réservée à l'admin", content = @Content)
    public void supprimerCommande(@PathVariable Long id) {
        commandeService.supprimerCommande(id);
    }
}