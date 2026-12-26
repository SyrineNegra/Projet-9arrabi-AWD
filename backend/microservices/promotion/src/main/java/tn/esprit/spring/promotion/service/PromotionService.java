package tn.esprit.spring.promotion.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import tn.esprit.spring.promotion.client.ProduitClient;
import tn.esprit.spring.promotion.dto.ProduitDTO;
import tn.esprit.spring.promotion.entity.CodePromo;
import tn.esprit.spring.promotion.entity.Promotion;
import tn.esprit.spring.promotion.entity.StatutPromotion;
import tn.esprit.spring.promotion.entity.TypeReduction;
import tn.esprit.spring.promotion.repository.PromotionRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepository promotionRepository;

    public List<Promotion> getAllPromotions() {
        return promotionRepository.findAll();
    }

    public Optional<Promotion> getPromotionById(Long id) {
        return promotionRepository.findById(id);
    }

    public Promotion creerPromotion(Promotion promotion) {
        validerPromotion(promotion);
        promotion.setId(null);
        if (promotion.getStatut() == null) {
            promotion.setStatut(StatutPromotion.ACTIVE);
        }
        if (promotion.getCodesPromo() != null) {
            for (CodePromo codePromo : promotion.getCodesPromo()) {
                codePromo.setId(null);
                codePromo.setPromotion(promotion);
            }
        }
        return promotionRepository.save(promotion);
    }

    public Optional<Promotion> modifierPromotion(Long id, Promotion promotionDetails) {
        validerPromotion(promotionDetails);
        return promotionRepository.findById(id).map(existing -> {
            existing.setTitre(promotionDetails.getTitre());
            existing.setDescription(promotionDetails.getDescription());
            existing.setTypeReduction(promotionDetails.getTypeReduction());
            existing.setValeur(promotionDetails.getValeur());
            existing.setDateDebut(promotionDetails.getDateDebut());
            existing.setDateFin(promotionDetails.getDateFin());
            if (promotionDetails.getStatut() != null) {
                existing.setStatut(promotionDetails.getStatut());
            }
            return promotionRepository.save(existing);
        });
    }

    private void validerPromotion(Promotion promotion) {
        if (promotion.getTitre() == null || promotion.getTitre().isBlank()) {
            throw new IllegalArgumentException("Le titre de la promotion est obligatoire.");
        }
        if (promotion.getDateDebut() != null && promotion.getDateFin() != null
                && promotion.getDateFin().isBefore(promotion.getDateDebut())) {
            throw new IllegalArgumentException("La date de fin doit être après la date de début.");
        }
        if (promotion.getValeur() != null) {
            if (promotion.getValeur() <= 0) {
                throw new IllegalArgumentException("La valeur de réduction doit être positive.");
            }
            if (promotion.getTypeReduction() == TypeReduction.POURCENTAGE && promotion.getValeur() > 100) {
                throw new IllegalArgumentException("Le pourcentage de réduction ne peut pas dépasser 100.");
            }
        }
    }

    public boolean supprimerPromotion(Long id) {
        if (!promotionRepository.existsById(id)) {
            return false;
        }
        promotionRepository.deleteById(id);
        return true;
    }

    public Optional<Promotion> activerPromotion(Long id) {
        return promotionRepository.findById(id).map(promotion -> {
            promotion.setStatut(StatutPromotion.ACTIVE);
            return promotionRepository.save(promotion);
        });
    }

    public Optional<Promotion> desactiverPromotion(Long id) {
        return promotionRepository.findById(id).map(promotion -> {
            promotion.setStatut(StatutPromotion.INACTIVE);
            return promotionRepository.save(promotion);
        });
    }

    public Optional<Boolean> verifierValidite(Long id) {
        return promotionRepository.findById(id).map(promotion -> {
            if (promotion.getStatut() != StatutPromotion.ACTIVE) {
                return false;
            }
            LocalDate today = LocalDate.now();
            boolean apresDebut = promotion.getDateDebut() == null || !today.isBefore(promotion.getDateDebut());
            boolean avantFin = promotion.getDateFin() == null || !today.isAfter(promotion.getDateFin());
            return apresDebut && avantFin;
        });
    }
    private ProduitClient produitClient;

    public List<ProduitDTO> listerProduits() {
        return produitClient.findAll();
    }

    public ProduitDTO recupererProduit(Long id) {
        return produitClient.findById(id);
    }

}
