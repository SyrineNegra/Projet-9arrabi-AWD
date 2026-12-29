package tn.esprit.spring.prestation.dto;

import java.util.List;

public record KeycloakUserDTO(
        String id,
        String username,
        String nom,
        String prenom,
        String telephone,
        String email,
        List<String> roles,
        boolean enabled
) {}