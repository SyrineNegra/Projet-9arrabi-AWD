package tn.esprit.spring.produit.web.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.produit.domain.Commande;
import tn.esprit.spring.produit.domain.Produit;
import tn.esprit.spring.produit.service.ProduitServiceIMPL;
import tn.esprit.spring.produit.web.dto.ProduitResponse;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/api/produits")
public class ProduitController {

    private final ProduitServiceIMPL produitService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(description = "Cette méthode ajoute un produit dans la BD")
    public Produit ajouterProduit(@Valid @RequestBody Produit p) {
        return produitService.ajouterProduit(p);
    }

    @GetMapping
    @Operation(description = "Cette méthode récupère la liste des produits.")
    @ApiResponse(responseCode = "200", description = "Liste des produits")
    public List<ProduitResponse> listerProduits() {
        return produitService.listerProduitsResponses();
    }

    @GetMapping("/{id}")
    @Operation(description = "Cette méthode récupère un produit par son ID")
    @ApiResponse(responseCode = "200", description = "Recuperer un produit")
    public Produit listerProduitParId(@PathVariable Long id) {
        return produitService.recupererProduit(id);
    }

    @GetMapping("/{id}/commandes")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(description = "Cette méthode les commandes par produit")
    @ApiResponse(responseCode = "200", description = "Recuperer la liste des commandes par produit")
    @ApiResponse(responseCode = "403", description = "Tache réservée à l'admin")
    public List<Commande> commandesParProduit(@PathVariable Long id) {
        return produitService.commandesParProduit(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(description = "Cette méthode modifie un produit dans la BD")
    @ApiResponse(responseCode = "403", description = "Tache réservée à l'admin")
    public Produit modifierProduit(@RequestBody Produit p, @PathVariable Long id) {
        return produitService.modifierProduit(p, id);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(description = "Cette méthode efface un produit de la BD")
    @ApiResponse(responseCode = "403", description = "Tache réservée à l'admin")
    public void supprimerProduit(@PathVariable Long id) {
        produitService.supprimerProduit(id);
    }
}