package tn.esprit.spring.prestation.entities;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

// Entité JPA représentant un devis lié à un service (Ch2 + Ch3)
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Devis {

    // Clé primaire auto-incrémentée (Ch2)
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idDevis;

    private String description;

    // Statut du devis stocké sous forme de texte dans la base (Ch2 : @Enumerated)
    @Enumerated(EnumType.STRING)
    private StatutDevis statut;

    private Double prixPropose;
    // "condition" est un mot réservé MySQL → on renomme la colonne
    @Column(name = "condition_devis")
    private String condition;

    // "date" est un mot réservé MySQL → on renomme la colonne
    @Column(name = "date_creation")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;

    // Durée estimée pour réaliser la prestation (en jours)
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate dureeEstimee;

    // Nom d'utilisateur Keycloak du client ayant proposé le devis
    private String clientUsername;
    private String clientNom;
    private String clientTelephone;

    // Côté propriétaire de la relation : c'est Devis qui porte la clé étrangère (Ch3 : ManyToOne)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "idServicePrestation")
    @JsonIgnoreProperties({"devis", "hibernateLazyInitializer", "handler"})
    private ServicePrestation servicePrestation;
}
