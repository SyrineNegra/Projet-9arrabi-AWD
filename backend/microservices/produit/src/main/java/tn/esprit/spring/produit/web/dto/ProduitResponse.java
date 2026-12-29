package tn.esprit.spring.produit.web.dto;

import tn.esprit.spring.produit.domain.Produit;

public record ProduitResponse(
        Long id,
        String nom,
        String description,
        double prix,
        int stock,
        String categorie,
        Double latitude,
        Double longitude,
        String adresse
) {
    public static ProduitResponse fromEntity(Produit p) {
        if (p == null) return null;
        return new ProduitResponse(
                p.getId(),
                p.getNom(),
                p.getDescription(),
                p.getPrix(),
                p.getStock(),
                p.getCategorie(),
                p.getLatitude(),
                p.getLongitude(),
                p.getAdresse()
        );
    }

    public Produit toEntity() {
        Produit p = new Produit();
        p.setId(this.id);
        p.setNom(this.nom);
        p.setDescription(this.description);
        p.setPrix(this.prix);
        p.setStock(this.stock);
        p.setCategorie(this.categorie);
        p.setLatitude(this.latitude);
        p.setLongitude(this.longitude);
        p.setAdresse(this.adresse);
        return p;
    }
}
