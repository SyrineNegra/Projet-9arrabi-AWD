package tn.esprit.spring.evenement.dto;

public record LocalisationDTO(
        Long id,
        String adresse,
        Double latitude,
        Double longitude
) {
}