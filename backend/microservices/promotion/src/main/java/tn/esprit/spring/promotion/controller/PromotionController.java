package tn.esprit.spring.promotion.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.promotion.client.ProduitClient;
import tn.esprit.spring.promotion.dto.ProduitDTO;
import tn.esprit.spring.promotion.entity.Promotion;
import tn.esprit.spring.promotion.exception.ResourceNotFoundException;
import tn.esprit.spring.promotion.service.PromotionService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/promotions")
@RequiredArgsConstructor
@Tag(name = "Promotions", description = "Gestion des promotions (CRUD, activation/désactivation et vérification de validité)")
public class PromotionController {

    private final PromotionService promotionService;
    private final ProduitClient produitClient;


    @Operation(summary = "Lister toutes les promotions", description = "Retourne la liste complète des promotions enregistrées.")
    @GetMapping
    public ResponseEntity<List<Promotion>> getAllPromotions() {
        return ResponseEntity.ok(promotionService.getAllPromotions());
    }

    @Operation(summary = "Récupérer une promotion par ID", description = "Retourne les détails d'une promotion existante ou 404 si introuvable.")
    @GetMapping("/{id}")
    public ResponseEntity<Promotion> getPromotionById(@PathVariable Long id) {
        Promotion promotion = promotionService.getPromotionById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion introuvable avec l'id : " + id));
        return ResponseEntity.ok(promotion);
    }

    @Operation(summary = "Créer une promotion", description = "Crée une nouvelle promotion après validation du titre, des dates et de la valeur de réduction.")
    @PostMapping
    public ResponseEntity<Promotion> creerPromotion(@RequestBody Promotion promotion) {
        Promotion created = promotionService.creerPromotion(promotion);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @Operation(summary = "Modifier une promotion", description = "Met à jour une promotion existante avec validation des champs.")
    @PutMapping("/{id}")
    public ResponseEntity<Promotion> modifierPromotion(@PathVariable Long id, @RequestBody Promotion promotion) {
        Promotion updated = promotionService.modifierPromotion(id, promotion)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion introuvable avec l'id : " + id));
        return ResponseEntity.ok(updated);
    }

    @Operation(summary = "Supprimer une promotion", description = "Supprime une promotion par ID et retourne un message de confirmation (404 si introuvable).")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> supprimerPromotion(@PathVariable Long id) {
        if (!promotionService.supprimerPromotion(id)) {
            throw new ResourceNotFoundException("Promotion introuvable avec l'id : " + id);
        }
        return ResponseEntity.ok(Map.of("message", "Promotion supprimée avec succès."));
    }

    @Operation(summary = "Activer une promotion", description = "Passe le statut de la promotion à ACTIVE.")
    @PutMapping("/{id}/activer")
    public ResponseEntity<Promotion> activerPromotion(@PathVariable Long id) {
        Promotion activated = promotionService.activerPromotion(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion introuvable avec l'id : " + id));
        return ResponseEntity.ok(activated);
    }

    @Operation(summary = "Désactiver une promotion", description = "Passe le statut de la promotion à INACTIVE.")
    @PutMapping("/{id}/desactiver")
    public ResponseEntity<Promotion> desactiverPromotion(@PathVariable Long id) {
        Promotion deactivated = promotionService.desactiverPromotion(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion introuvable avec l'id : " + id));
        return ResponseEntity.ok(deactivated);
    }

    @Operation(summary = "Vérifier la validité d'une promotion", description = "Vérifie si la promotion est ACTIVE et dans sa plage de dates (dateDebut <= aujourd'hui <= dateFin).")
    @GetMapping("/{id}/valider")
    public ResponseEntity<Map<String, Object>> verifierValidite(@PathVariable Long id) {
        boolean valide = promotionService.verifierValidite(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion introuvable avec l'id : " + id));
        return ResponseEntity.ok(Map.of(
                "promotionId", id,
                "valide", valide,
                "message", valide ? "La promotion est valide." : "La promotion n'est pas valide ou est expirée."
        ));
    }

    @GetMapping("/produits")
    public List<ProduitDTO> getProduits() {
        return produitClient.findAll();
    }

    @GetMapping("/produits/{id}")
    public ProduitDTO getProduitById(@PathVariable Long id) {
        return produitClient.findById(id);
    }
}
