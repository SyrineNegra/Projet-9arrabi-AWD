package tn.esprit.spring.reservation.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReservationResponseDto {

    private Long id;
    private LocalDate date;
    private String statut;
    private String description;
    private Long serviceId;
    private Long userId;
    @JsonIgnore
    private CreneauDto creneau;
    private ServicePrestationDto service;
}
