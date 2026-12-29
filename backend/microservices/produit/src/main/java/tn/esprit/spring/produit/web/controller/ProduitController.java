package tn.esprit.spring.produit.web.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import tn.esprit.spring.produit.domain.Commande;
import tn.esprit.spring.produit.domain.Produit;
import tn.esprit.spring.produit.service.ProduitServiceIMPL;
import tn.esprit.spring.produit.web.dto.ProduitResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/api/produits")
@Tag(name = "Produits")
@ApiResponse(responseCode = "401", description = "Non authentifié", content = @Content)
public class ProduitController {

    private final ProduitServiceIMPL produitService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Créer un produit", description = "Ajoute un produit dans la BD")
    @ApiResponse(responseCode = "200", description = "Produit créé")
    @ApiResponse(responseCode = "400", description = "Données invalides", content = @Content)
    @ApiResponse(responseCode = "403", description = "Tâche réservée à l'admin", content = @Content)
    public Produit ajouterProduit(@Valid @RequestBody Produit p) {
        return produitService.ajouterProduit(p);
    }

    @GetMapping
    @Operation(summary = "Lister les produits", description = "Récupère la liste des produits")
    @ApiResponse(responseCode = "200", description = "Liste des produits")
    public List<ProduitResponse> listerProduits() {
        return produitService.listerProduitsResponses();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter un produit", description = "Récupère un produit par son ID")
    @ApiResponse(responseCode = "200", description = "Produit trouvé")
    public Produit listerProduitParId(@PathVariable Long id) {
        return produitService.recupererProduit(id);
    }

    @GetMapping("/{id}/commandes")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Commandes d'un produit", description = "Récupère les commandes d'un produit")
    @ApiResponse(responseCode = "200", description = "Liste des commandes du produit")
    @ApiResponse(responseCode = "403", description = "Tâche réservée à l'admin", content = @Content)
    public List<Commande> commandesParProduit(@PathVariable Long id) {
        return produitService.commandesParProduit(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Modifier un produit", description = "Modifie un produit dans la BD")
    @ApiResponse(responseCode = "200", description = "Produit modifié")
    @ApiResponse(responseCode = "403", description = "Tâche réservée à l'admin", content = @Content)
    public Produit modifierProduit(@RequestBody Produit p, @PathVariable Long id) {
        return produitService.modifierProduit(p, id);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer un produit", description = "Supprime un produit de la BD")
    @ApiResponse(responseCode = "200", description = "Produit supprimé")
    @ApiResponse(responseCode = "403", description = "Tâche réservée à l'admin", content = @Content)
    public void supprimerProduit(@PathVariable Long id) {
        produitService.supprimerProduit(id);
    }
}