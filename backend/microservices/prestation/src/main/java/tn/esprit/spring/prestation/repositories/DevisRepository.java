package tn.esprit.spring.prestation.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.esprit.spring.prestation.entities.Devis;
import tn.esprit.spring.prestation.entities.StatutDevis;

import java.time.LocalDate;
import java.util.List;

// Repository JPA pour Devis (Ch4)
public interface DevisRepository extends JpaRepository<Devis, Long> {

    // Recherche tous les devis d'un service donné (Ch11 : mot-clé By)
    List<Devis> findByServicePrestationIdServicePrestation(Long idServicePrestation);

    // Recherche par statut (Ch11)
    List<Devis> findByStatut(StatutDevis statut);

    // Recherche par intervalle de dates (Ch11 : Between)
    List<Devis> findByDateBetween(LocalDate dateDebut, LocalDate dateFin);

    // Recherche des devis d'un service filtrés par statut (Ch11 : And)
    List<Devis> findByServicePrestationIdServicePrestationAndStatut(Long idServicePrestation, StatutDevis statut);

    // Tri des devis d'un service du plus récent au plus ancien (Ch11 : OrderBy)
    List<Devis> findByServicePrestationIdServicePrestationOrderByDateDesc(Long idServicePrestation);

    // Compter les devis par service et statut (Ch11 : countBy)
    long countByServicePrestationIdServicePrestationAndStatut(Long idServicePrestation, StatutDevis statut);

    // Calcul du montant total des devis acceptés pour un service (JPQL @Query)
    @Query("SELECT COALESCE(SUM(d.prixPropose), 0.0) FROM Devis d WHERE d.servicePrestation.idServicePrestation = :idService AND d.statut = :statut")
    Double sumPrixProposeByServiceAndStatut(@Param("idService") Long idService, @Param("statut") StatutDevis statut);
}

