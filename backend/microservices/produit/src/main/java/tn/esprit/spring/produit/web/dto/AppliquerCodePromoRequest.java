package tn.esprit.spring.produit.web.dto;

public record AppliquerCodePromoRequest(
        Long commandeId,
        String codePromo,
        Double sousTotal,
        Double fraisLivraison
) {}