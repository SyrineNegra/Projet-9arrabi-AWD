package tn.esprit.spring.promotion.dto;

import tn.esprit.spring.promotion.entity.TypeReduction;

public record ValidationCodePromoResponse(
        boolean valide,
        String codePromo,
        TypeReduction typeReduction,
        Double valeurReduction,
        Integer quotaRestant,
        String message
) {}