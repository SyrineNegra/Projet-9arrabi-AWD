package tn.esprit.spring.produit.web.dto;

public record AppliquerCodePromoResponse(
        boolean valide,
        String codePromo,
        String typeReduction,      // ex: POURCENTAGE, MONTANT_FIXE
        Double valeurReduction,
        Double montantRemise,
        Double totalAvantRemise,
        Double totalApresRemise,
        String message
) {}