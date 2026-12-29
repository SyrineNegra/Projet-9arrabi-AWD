package tn.esprit.spring.produit.service;

import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.produit.domain.Commande;
import tn.esprit.spring.produit.domain.Produit;
import tn.esprit.spring.produit.repository.ProduitRepository;
import tn.esprit.spring.produit.web.dto.ProduitResponse;

import java.util.List;

@Service
@AllArgsConstructor
public class ProduitServiceIMPL implements iProduitService {

    private final ProduitRepository produitRepository;

    @Override
    public Produit ajouterProduit(Produit p) {
        return produitRepository.save(p);
    }

    @Override
    public List<Produit> listerProduits() {
        return (List<Produit>) produitRepository.findAll();
    }

    public List<ProduitResponse> listerProduitsResponses() {
        return listerProduits().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public Produit recupererProduit(Long id) {
        return produitRepository.findById(id).orElse(null);
    }

    @Override
    public Produit modifierProduit(Produit p, Long id) {
        Produit produitAModifier = produitRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produit introuvable : " + id));
        produitAModifier.setNom(p.getNom());
        produitAModifier.setDescription(p.getDescription());
        produitAModifier.setPrix(p.getPrix());
        produitAModifier.setStock(p.getStock());
        produitAModifier.setCategorie(p.getCategorie());
        produitAModifier.setLocalisationId(p.getLocalisationId());
        produitAModifier.setLatitude(p.getLatitude());
        produitAModifier.setLongitude(p.getLongitude());
        produitAModifier.setAdresse(p.getAdresse());
        return produitRepository.save(produitAModifier);
    }

    @Override
    public void supprimerProduit(Long id) {
        produitRepository.deleteById(id);
    }

    @Override
    public List<Commande> commandesParProduit(Long id) {
        return produitRepository.findById(id)
                .map(Produit::getCommandes)
                .orElseGet(List::of);
    }

    public List<ProduitResponse> search(Boolean available, String categorie) {
        return listerProduits().stream()
                .filter(p -> available == null || (p.getStock() > 0) == available)
                .filter(p -> categorie == null || categorie.isBlank()
                        || (p.getCategorie() != null && p.getCategorie().equalsIgnoreCase(categorie.trim())))
                .map(this::toResponse)
                .toList();
    }

    private ProduitResponse toResponse(Produit p) {
        return ProduitResponse.fromEntity(p);
    }
}