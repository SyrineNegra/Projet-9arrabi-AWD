package tn.esprit.spring.produit.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.servers.Server;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.util.Date;

@Entity
@Table(name = "commande")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Commande
{
    @Id
    @GeneratedValue(strategy= GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private LocalDate date;
    @Column(nullable = false, length = 20)
    private String status;
    @Column(nullable = false)
    private float total;
    @Column(nullable = false)
    private float fraisLivraison;

    @ManyToOne
    @JoinColumn(name="produit_id")
    Produit produit;

    @Transient
    Long produitId;

    @Transient
    Integer quantite;
}
