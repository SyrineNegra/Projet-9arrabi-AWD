package tn.esprit.spring.promotion.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.promotion.entity.CodePromo;
import tn.esprit.spring.promotion.entity.Promotion;
import tn.esprit.spring.promotion.entity.StatutCodePromo;
import tn.esprit.spring.promotion.entity.StatutPromotion;
import tn.esprit.spring.promotion.entity.TypeReduction;
import tn.esprit.spring.promotion.exception.ResourceNotFoundException;
import tn.esprit.spring.promotion.service.CodePromoService;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/code-promo")
@RequiredArgsConstructor
@Tag(name = "Codes Promo", description = "Gestion des codes promo (génération, validation, consommation de quota et révocation)")
public class CodePromoController {

    private final CodePromoService codePromoService;

    @Operation(summary = "Lister tous les codes promo", description = "Retourne l'ensemble des codes promo enregistrés.")
    @GetMapping
    public ResponseEntity<List<CodePromo>> getAllCodesPromo() {
        return ResponseEntity.ok(codePromoService.getAllCodesPromo());
    }

    @Operation(summary = "Récupérer un code promo par ID", description = "Retourne les détails d'un code promo ou 404 si introuvable.")
    @GetMapping("/{id}")
    public ResponseEntity<CodePromo> getCodePromoById(@PathVariable Long id) {
        CodePromo codePromo = codePromoService.getCodePromoById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Code promo introuvable avec l'id : " + id));
        return ResponseEntity.ok(codePromo);
    }

    @Operation(summary = "Lister les codes d'une promotion", description = "Retourne tous les codes promo associés à une promotion donnée.")
    @GetMapping("/promotion/{promotionId}")
    public ResponseEntity<List<CodePromo>> getCodesByPromotion(@PathVariable Long promotionId) {
        return ResponseEntity.ok(codePromoService.getCodesByPromotion(promotionId));
    }

    @Operation(summary = "Générer un code promo", description = "Crée un code promo lié à une promotion (génère automatiquement PROMO-XXXXXX si le champ code est vide).")
    @PostMapping("/generer/{promotionId}")
    public ResponseEntity<CodePromo> genererCode(@PathVariable Long promotionId,
                                                 @RequestBody(required = false) CodePromo codePromo) {
        CodePromo body = codePromo != null ? codePromo : new CodePromo();
        CodePromo created = codePromoService.genererCode(promotionId, body)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion introuvable avec l'id : " + promotionId));
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @Operation(summary = "Valider un code promo", description = "Vérifie si le code est ACTIF, non expiré, dispose d'un quota > 0 et retourne le détail de réduction.")
    @GetMapping("/valider/{code}")
    public ResponseEntity validerCode(@PathVariable String code) {
        CodePromo codePromo = codePromoService.getAllCodesPromo().stream()
                .filter(c -> code.equals(c.getCode()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Code promo introuvable : " + code));

        boolean valide = codePromoService.validerCode(code).orElse(false);
        Promotion promotion = codePromo.getPromotion();
        TypeReduction typeReduction = promotion != null ? promotion.getTypeReduction() : null;
        Double valeurReduction = promotion != null ? promotion.getValeur() : null;

        LocalDate today = LocalDate.now();
        String message = "Le code promo est valide et utilisable.";
        if (!valide) {
            if (codePromo.getStatus() == StatutCodePromo.REVOQUE) {
                message = "Le code promo est révoqué.";
            } else if (codePromo.getStatus() == StatutCodePromo.EPUISE || (codePromo.getQuota() != null && codePromo.getQuota() <= 0)) {
                message = "Le quota du code promo est épuisé.";
            } else if (codePromo.getDateExpiration() != null && today.isAfter(codePromo.getDateExpiration())) {
                message = "Le code promo est expiré.";
            } else if (promotion != null && promotion.getStatut() != StatutPromotion.ACTIVE) {
                message = "La promotion associée n'est pas active.";
            } else {
                message = "Le code promo est invalide.";
            }
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("code", codePromo.getCode());
        body.put("codePromo", codePromo.getCode());
        body.put("valide", valide);
        body.put("typeReduction", typeReduction != null ? typeReduction.name() : null);
        body.put("valeurReduction", valeurReduction);
        body.put("quotaRestant", codePromo.getQuota());
        body.put("message", message);
        return ResponseEntity.ok(body);
    }

    @Operation(summary = "Révoquer un code promo", description = "Passe le statut du code promo à REVOQUE pour le rendre inutilisable.")
    @PutMapping("/{id}/revoquer")
    public ResponseEntity<CodePromo> revoquerCode(@PathVariable Long id) {
        CodePromo revoked = codePromoService.revoquerCode(id)
                .orElseThrow(() -> new ResourceNotFoundException("Code promo introuvable avec l'id : " + id));
        return ResponseEntity.ok(revoked);
    }

    @Operation(summary = "Vérifier le quota d'un code promo", description = "Indique si le code promo possède encore un quota supérieur à 0.")
    @GetMapping("/{id}/quota")
    public ResponseEntity verifierQuota(@PathVariable Long id) {
        boolean disponible = codePromoService.verifierQuota(id)
                .orElseThrow(() -> new ResourceNotFoundException("Code promo introuvable avec l'id : " + id));
        return ResponseEntity.ok(Map.of(
                "codePromoId", id,
                "quotaDisponible", disponible,
                "message", disponible ? "Le code promo dispose encore de quota." : "Le quota du code promo est épuisé ou non défini."
        ));
    }

    @Operation(summary = "Utiliser (consommer) un code promo", description = "Valide le code, décrémente son quota global de 1 et passe le statut à EPUISE si le quota atteint 0.")
    @PostMapping("/utiliser/{code}")
    public ResponseEntity<CodePromo> utiliserCode(@PathVariable String code) {
        CodePromo used = codePromoService.utiliserCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Code promo introuvable : " + code));
        return ResponseEntity.ok(used);
    }

    @Operation(summary = "Supprimer un code promo", description = "Supprime un code promo par ID et retourne un message de confirmation (404 si introuvable).")
    @DeleteMapping("/{id}")
    public ResponseEntity supprimerCodePromo(@PathVariable Long id) {
        if (!codePromoService.supprimerCodePromo(id)) {
            throw new ResourceNotFoundException("Code promo introuvable avec l'id : " + id);
        }
        return ResponseEntity.ok(Map.of("message", "Code promo supprimé avec succès."));
    }
}