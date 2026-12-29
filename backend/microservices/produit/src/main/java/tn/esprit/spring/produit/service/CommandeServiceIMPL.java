package tn.esprit.spring.produit.service;

import feign.FeignException;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.spring.produit.client.CodePromoClient;
import tn.esprit.spring.produit.client.CodePromoException;
import tn.esprit.spring.produit.domain.Commande;
import tn.esprit.spring.produit.domain.Produit;
import tn.esprit.spring.produit.repository.CommandeRepository;
import tn.esprit.spring.produit.repository.ProduitRepository;
import tn.esprit.spring.produit.web.dto.AppliquerCodePromoResponse;
import tn.esprit.spring.produit.web.dto.CommandeResponse;
import tn.esprit.spring.produit.web.dto.ProduitResponse;

import java.util.List;

@Service
@AllArgsConstructor
public class CommandeServiceIMPL implements iCommandeService {

    private static final float FRAIS_LIVRAISON_FIXES = 7.5f;

    private final CommandeRepository commandeRepository;
    private final ProduitRepository produitRepository;
    private final CodePromoClient codePromoClient;

    @Override
    @Transactional
    public Commande ajouterCommande(Commande s) {
        s.setFraisLivraison(FRAIS_LIVRAISON_FIXES);

        int quantite = (s.getQuantite() == null || s.getQuantite() <= 0) ? 1 : s.getQuantite();

        Long idProduit = (s.getProduit() != null && s.getProduit().getId() != null)
                ? s.getProduit().getId()
                : s.getProduitId();

        if (idProduit != null) {
            Produit dbProduit = produitRepository.findById(idProduit)
                    .orElseThrow(() -> new IllegalArgumentException("Produit introuvable : " + idProduit));

            if (dbProduit.getStock() < quantite) {
                throw new IllegalStateException(
                        "Stock insuffisant (disponible : " + dbProduit.getStock() + ", demandé : " + quantite + ")."
                );
            }

            dbProduit.setStock(dbProduit.getStock() - quantite);
            produitRepository.save(dbProduit);
            s.setProduit(dbProduit);

            if (s.getTotal() <= 0f) {
                s.setTotal((float) (dbProduit.getPrix() * quantite + FRAIS_LIVRAISON_FIXES));
            }
        } else if (s.getTotal() <= 0f) {
            s.setTotal(FRAIS_LIVRAISON_FIXES);
        }

        return commandeRepository.save(s);
    }

    @Override
    public List<Commande> listerCommandes() {
        return (List<Commande>) commandeRepository.findAll();
    }

    @Override
    public Commande recupererCommande(Long id) {
        return commandeRepository.findById(id).orElse(null);
    }

    @Override
    @Transactional
    public Commande modifierCommande(Commande p, Long id) {
        Commande commandeamodifier = commandeRepository.findById(id).orElse(null);
        if (commandeamodifier == null) {
            return null;
        }
        commandeamodifier.setDate(p.getDate());
        commandeamodifier.setStatus(p.getStatus());
        commandeamodifier.setTotal(p.getTotal());
        commandeamodifier.setFraisLivraison(
                p.getFraisLivraison() > 0f ? p.getFraisLivraison() : FRAIS_LIVRAISON_FIXES
        );
        return commandeRepository.save(commandeamodifier);
    }

    @Override
    @Transactional
    public void supprimerCommande(Long id) {
        commandeRepository.deleteById(id);
    }

    @Transactional
    public CommandeResponse appliquerCodePromo(Long commandeId, String codePromo) {
        Commande commande = commandeRepository.findById(commandeId)
                .orElseThrow(() -> new IllegalArgumentException("Commande introuvable : " + commandeId));

        String code = codePromo == null ? "" : codePromo.trim();
        if (code.isEmpty()) {
            throw new IllegalArgumentException("Code promo requis.");
        }

        AppliquerCodePromoResponse validation;
        try {
            validation = codePromoClient.valider(code);
        } catch (FeignException ex) {
            throw erreurPromo("validation", ex);
        }
        if (validation == null || !validation.valide()) {
            String motif = (validation != null && validation.message() != null && !validation.message().isBlank())
                    ? validation.message()
                    : "Code promo invalide ou expiré.";
            throw new IllegalStateException(motif);
        }

        float frais = commande.getFraisLivraison() > 0f ? commande.getFraisLivraison() : FRAIS_LIVRAISON_FIXES;
        double totalActuel = Math.max(0.0, commande.getTotal());
        double sousTotalProduits = Math.max(0.0, totalActuel - frais);

        double remise = calculerRemise(sousTotalProduits, validation);
        double sousTotalApresRemise = Math.max(0.0, sousTotalProduits - remise);
        double nouveauTotal = sousTotalApresRemise + frais;

        try {
            codePromoClient.utiliser(code);
        } catch (FeignException ex) {
            throw erreurPromo("utilisation", ex);
        }

        commande.setFraisLivraison(frais);
        commande.setTotal((float) nouveauTotal);
        Commande saved = commandeRepository.save(commande);

        return new CommandeResponse(
                saved.getId(),
                saved.getDate() != null ? saved.getDate().toString() : null,
                saved.getStatus(),
                (double) saved.getTotal(),
                (double) saved.getFraisLivraison(),
                code,
                remise,
                ProduitResponse.fromEntity(saved.getProduit())
        );
    }

    private double calculerRemise(double montantProduits, AppliquerCodePromoResponse promo) {
        if (promo.montantRemise() != null && promo.montantRemise() > 0) {
            return Math.min(montantProduits, promo.montantRemise());
        }
        if (promo.valeurReduction() == null) {
            return 0.0;
        }
        String type = promo.typeReduction() == null ? "" : promo.typeReduction().trim().toUpperCase();
        if ("POURCENTAGE".equals(type) || "PERCENTAGE".equals(type)) {
            double pct = Math.max(0.0, Math.min(100.0, promo.valeurReduction()));
            return montantProduits * (pct / 100.0);
        }
        return Math.min(montantProduits, Math.max(0.0, promo.valeurReduction()));
    }

    private CodePromoException erreurPromo(String etape, FeignException ex) {
        HttpStatus statut = ex.status() == 404 ? HttpStatus.NOT_FOUND : HttpStatus.SERVICE_UNAVAILABLE;
        return new CodePromoException(statut, "Echec " + etape + " du code promo (statut " + ex.status() + ")", ex);
    }
}