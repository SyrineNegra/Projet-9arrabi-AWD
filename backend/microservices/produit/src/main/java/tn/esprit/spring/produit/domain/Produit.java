package tn.esprit.spring.produit.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.springframework.cloud.openfeign.EnableFeignClients;

import java.util.List;

@Entity
@Getter
@Table(name = "produit")
@Setter
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Produit {

    @Id
    @GeneratedValue(strategy= GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false, unique=true, length=30)
    @NotBlank private String nom;
    @Column(nullable=true, length=200)
    private String description;
    @Positive
    @Column(nullable = false)
    private double prix;

    @PositiveOrZero
    @Column(nullable = false)
    private int stock;
    @Column(nullable=false, length=30)
    @NotBlank
    private String categorie;

    // Référence vers une localisation (one-to-one logique)
    private Long localisationId;

    // Coordonnées dénormalisées pour affichage direct sans appel inter-service
    private Double latitude;
    private Double longitude;
    private String adresse;

    @OneToMany(mappedBy="produit")
    @JsonIgnore
    List<Commande> commandes;
}
