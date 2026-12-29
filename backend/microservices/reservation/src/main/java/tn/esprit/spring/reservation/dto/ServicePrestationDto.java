package tn.esprit.spring.reservation.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServicePrestationDto {

    private Long idServicePrestation;
    private String nom;
    private String description;
    private Double prix;
    private Double duree;
    private String categorie;
    private String prestataireUsername;
    private String prestataireNom;
    private String prestataireTelephone;
}
