package tn.esprit.spring.localisation.web.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record LocalisationRequest(
        @NotBlank String adresse,
        @NotNull Double latitude,
        @NotNull Double longitude
) {
}
