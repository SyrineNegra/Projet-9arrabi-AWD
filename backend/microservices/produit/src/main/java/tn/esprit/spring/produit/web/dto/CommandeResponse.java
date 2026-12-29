package tn.esprit.spring.produit.web.dto;

public record CommandeResponse(
        Long id,
        String date,
        String status,
        Double total,
        Double fraisLivraison,
        String codePromo,
        Double montantRemise,
        ProduitResponse produit
) {}