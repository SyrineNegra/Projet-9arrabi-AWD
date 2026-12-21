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

    // Recherche par statut et catégorie, triée par prix croissant
    @Query("SELECT d FROM Devis d LEFT JOIN d.servicePrestation s " +
            "WHERE (:statut IS NULL OR d.statut = :statut) " +
            "AND (:categorie IS NULL OR :categorie = '' OR LOWER(s.categorie) LIKE LOWER(CONCAT('%', :categorie, '%'))) " +
            "ORDER BY d.prixPropose ASC")
    List<Devis> searchDevisOrderByPrixAsc(@Param("statut") StatutDevis statut, @Param("categorie") String categorie);

    // Recherche par statut et catégorie, triée par prix décroissant
    @Query("SELECT d FROM Devis d LEFT JOIN d.servicePrestation s " +
            "WHERE (:statut IS NULL OR d.statut = :statut) " +
            "AND (:categorie IS NULL OR :categorie = '' OR LOWER(s.categorie) LIKE LOWER(CONCAT('%', :categorie, '%'))) " +
            "ORDER BY d.prixPropose DESC")
    List<Devis> searchDevisOrderByPrixDesc(@Param("statut") StatutDevis statut, @Param("categorie") String categorie);

    // Mes devis (filtrés par clientUsername, statut et catégorie), triés par prix croissant
    @Query("SELECT d FROM Devis d LEFT JOIN d.servicePrestation s " +
            "WHERE d.clientUsername = :clientUsername " +
            "AND (:statut IS NULL OR d.statut = :statut) " +
            "AND (:categorie IS NULL OR :categorie = '' OR LOWER(s.categorie) LIKE LOWER(CONCAT('%', :categorie, '%'))) " +
            "ORDER BY d.prixPropose ASC")
    List<Devis> searchMesDevisOrderByPrixAsc(@Param("clientUsername") String clientUsername, @Param("statut") StatutDevis statut, @Param("categorie") String categorie);

    // Mes devis (filtrés par clientUsername, statut et catégorie), triés par prix décroissant
    @Query("SELECT d FROM Devis d LEFT JOIN d.servicePrestation s " +
            "WHERE d.clientUsername = :clientUsername " +
            "AND (:statut IS NULL OR d.statut = :statut) " +
            "AND (:categorie IS NULL OR :categorie = '' OR LOWER(s.categorie) LIKE LOWER(CONCAT('%', :categorie, '%'))) " +
            "ORDER BY d.prixPropose DESC")
    List<Devis> searchMesDevisOrderByPrixDesc(@Param("clientUsername") String clientUsername, @Param("statut") StatutDevis statut, @Param("categorie") String categorie);

    // Devis reçus sur les prestations d'un prestataire donné, triés par prix croissant
    @Query("SELECT d FROM Devis d JOIN d.servicePrestation s " +
            "WHERE s.prestataireUsername = :prestataireUsername " +
            "AND (:statut IS NULL OR d.statut = :statut) " +
            "AND (:categorie IS NULL OR :categorie = '' OR LOWER(s.categorie) LIKE LOWER(CONCAT('%', :categorie, '%'))) " +
            "ORDER BY d.prixPropose ASC")
    List<Devis> searchDevisPrestataireOrderByPrixAsc(@Param("prestataireUsername") String prestataireUsername, @Param("statut") StatutDevis statut, @Param("categorie") String categorie);

    // Devis reçus sur les prestations d'un prestataire donné, triés par prix décroissant
    @Query("SELECT d FROM Devis d JOIN d.servicePrestation s " +
            "WHERE s.prestataireUsername = :prestataireUsername " +
            "AND (:statut IS NULL OR d.statut = :statut) " +
            "AND (:categorie IS NULL OR :categorie = '' OR LOWER(s.categorie) LIKE LOWER(CONCAT('%', :categorie, '%'))) " +
            "ORDER BY d.prixPropose DESC")
    List<Devis> searchDevisPrestataireOrderByPrixDesc(@Param("prestataireUsername") String prestataireUsername, @Param("statut") StatutDevis statut, @Param("categorie") String categorie);

    // Anti-spam : vérifie si le client a déjà un devis EN_ATTENTE sur cette prestation
    boolean existsByServicePrestationIdServicePrestationAndClientUsernameAndStatut(
            Long idServicePrestation, String clientUsername, StatutDevis statut);

    // Statistiques globales d'un prestataire
    long countByServicePrestationPrestataireUsernameAndStatut(String prestataireUsername, StatutDevis statut);

    @Query("SELECT COALESCE(SUM(d.prixPropose), 0.0) FROM Devis d " +
            "WHERE d.servicePrestation.prestataireUsername = :prestataireUsername " +
            "AND d.statut = tn.esprit.spring.prestation.entities.StatutDevis.ACCEPTE")
    Double sumChiffreAffairesByPrestataire(@Param("prestataireUsername") String prestataireUsername);
}

