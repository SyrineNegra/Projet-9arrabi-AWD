package tn.esprit.spring.prestation.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

// Entité JPA représentant un service proposé par un prestataire (Ch2)
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
// @Data est interdit sur les entités avec relations (boucles infinies)
public class ServicePrestation {

    // Clé primaire auto-incrémentée (Ch2)
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idServicePrestation;

    private String nom;
    private String description;
    private Double prix;

    // Durée exprimée en heures (ex: 2.5 pour 2h30)
    private Double duree;

    // Catégorie du service : ex. "bricolage", "peinture", "cours"
    private String categorie;

    // Nom d'utilisateur Keycloak du prestataire créateur
    private String prestataireUsername;
    private String prestataireNom;
    private String prestataireTelephone;

    // Un service peut avoir plusieurs devis (Ch3 : OneToMany)
    // JsonIgnore évite la boucle infinie de sérialisation JSON Jackson
    @JsonIgnore
    @OneToMany(mappedBy = "servicePrestation", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<Devis> devis;
}
