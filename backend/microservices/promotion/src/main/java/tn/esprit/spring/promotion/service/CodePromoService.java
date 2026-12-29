package tn.esprit.spring.promotion.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.spring.promotion.dto.ValidationCodePromoResponse;
import tn.esprit.spring.promotion.entity.*;
import tn.esprit.spring.promotion.repository.CodePromoRepository;
import tn.esprit.spring.promotion.repository.PromotionRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CodePromoService {

    private final CodePromoRepository codePromoRepository;
    private final PromotionRepository promotionRepository;

    public List<CodePromo> getAllCodesPromo() {
        return codePromoRepository.findAll();
    }

    public Optional<CodePromo> getCodePromoById(Long id) {
        return codePromoRepository.findById(id);
    }

    public List<CodePromo> getCodesByPromotion(Long promotionId) {
        return codePromoRepository.findByPromotionId(promotionId);
    }

    public Optional<CodePromo> genererCode(Long promotionId, CodePromo codePromo) {
        Optional<Promotion> promotionOpt = promotionRepository.findById(promotionId);
        if (promotionOpt.isEmpty()) {
            return Optional.empty();
        }
        Promotion promotion = promotionOpt.get();
        codePromo.setId(null);

        if (codePromo.getCode() == null || codePromo.getCode().isBlank()) {
            String generated = "PROMO-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
            codePromo.setCode(generated);
        } else if (codePromoRepository.findByCode(codePromo.getCode()).isPresent()) {
            throw new IllegalArgumentException("Ce code promo existe déjà.");
        }
        if (codePromo.getStatus() == null) {
            codePromo.setStatus(StatutCodePromo.ACTIF);
        }
        if (codePromo.getDateExpiration() == null) {
            codePromo.setDateExpiration(promotion.getDateFin());
        }
        codePromo.setPromotion(promotion);

        return Optional.of(codePromoRepository.save(codePromo));
    }

    public Optional<Boolean> validerCode(String code) {
        return codePromoRepository.findByCode(code).map(codePromo -> {
            if (codePromo.getStatus() != StatutCodePromo.ACTIF) {
                return false;
            }
            if (codePromo.getQuota() != null && codePromo.getQuota() <= 0) {
                return false;
            }
            LocalDate today = LocalDate.now();
            if (codePromo.getDateExpiration() != null && today.isAfter(codePromo.getDateExpiration())) {
                return false;
            }
            Promotion promotion = codePromo.getPromotion();
            if (promotion != null && promotion.getStatut() != StatutPromotion.ACTIVE) {
                return false;
            }
            return true;
        });
    }

    public Optional<CodePromo> revoquerCode(Long id) {
        return codePromoRepository.findById(id).map(codePromo -> {
            codePromo.setStatus(StatutCodePromo.REVOQUE);
            return codePromoRepository.save(codePromo);
        });
    }

    public Optional<Boolean> verifierQuota(Long id) {
        return codePromoRepository.findById(id)
                .map(codePromo -> codePromo.getQuota() != null && codePromo.getQuota() > 0);
    }

    @Transactional
    public Optional<CodePromo> utiliserCode(String code) {
        Optional<CodePromo> codePromoOpt = codePromoRepository.findByCode(code);
        if (codePromoOpt.isEmpty()) {
            return Optional.empty();
        }
        CodePromo codePromo = codePromoOpt.get();

        if (codePromo.getDateExpiration() != null && LocalDate.now().isAfter(codePromo.getDateExpiration())) {
            codePromo.setStatus(StatutCodePromo.EXPIRE);
            codePromoRepository.save(codePromo);
            throw new IllegalStateException("Le code promo est expiré.");
        }
        if (codePromo.getStatus() != StatutCodePromo.ACTIF) {
            throw new IllegalStateException("Le code promo n'est pas actif.");
        }
        Promotion promotion = codePromo.getPromotion();
        if (promotion != null && promotion.getStatut() != StatutPromotion.ACTIVE) {
            throw new IllegalStateException("La promotion associée n'est pas active.");
        }
        if (codePromo.getQuota() != null) {
            if (codePromo.getQuota() <= 0) {
                codePromo.setStatus(StatutCodePromo.EPUISE);
                codePromoRepository.save(codePromo);
                throw new IllegalStateException("Le quota du code promo est épuisé.");
            }
            codePromo.setQuota(codePromo.getQuota() - 1);
            if (codePromo.getQuota() == 0) {
                codePromo.setStatus(StatutCodePromo.EPUISE);
            }
        }
        return Optional.of(codePromoRepository.save(codePromo));
    }

    public boolean supprimerCodePromo(Long id) {
        if (!codePromoRepository.existsById(id)) {
            return false;
        }
        codePromoRepository.deleteById(id);
        return true;
    }

    public ValidationCodePromoResponse validerCodeDetaille(String code) {
        return codePromoRepository.findByCode(code)
                .map(codePromo -> {
                    Promotion promotion = codePromo.getPromotion();
                    TypeReduction type = promotion != null ? promotion.getTypeReduction() : null;
                    Double valeur = promotion != null ? promotion.getValeur() : null;
                    Integer quota = codePromo.getQuota();

                    if (codePromo.getStatus() != StatutCodePromo.ACTIF) {
                        return new ValidationCodePromoResponse(false, code, type, valeur, quota, "Code promo inactif.");
                    }
                    if (quota != null && quota <= 0) {
                        return new ValidationCodePromoResponse(false, code, type, valeur, 0, "Quota épuisé.");
                    }
                    LocalDate today = LocalDate.now();
                    if (codePromo.getDateExpiration() != null && today.isAfter(codePromo.getDateExpiration())) {
                        return new ValidationCodePromoResponse(false, code, type, valeur, quota, "Code promo expiré.");
                    }
                    if (promotion != null && promotion.getStatut() != StatutPromotion.ACTIVE) {
                        return new ValidationCodePromoResponse(false, code, type, valeur, quota, "Promotion inactive.");
                    }
                    return new ValidationCodePromoResponse(true, code, type, valeur, quota, "Code promo valide.");
                })
                .orElseGet(() -> new ValidationCodePromoResponse(false, code, null, null, null, "Code promo introuvable."));
    }
}
