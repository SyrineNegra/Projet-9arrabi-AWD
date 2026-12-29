package tn.esprit.spring.localisation.web.controller.dto;

public record LocalisationResponse(
        Long id,
        String adresse,
        Double latitude,
        Double longitude
) {
}
