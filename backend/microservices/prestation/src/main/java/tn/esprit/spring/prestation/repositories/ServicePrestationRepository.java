package tn.esprit.spring.prestation.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.esprit.spring.prestation.entities.ServicePrestation;

import java.util.List;

// Repository JPA pour ServicePrestation : hérite de tous les CRUD de JpaRepository (Ch4)
public interface ServicePrestationRepository extends JpaRepository<ServicePrestation, Long> {

    // Recherche par catégorie (mot-clé Spring Data JPA, Ch11)
    List<ServicePrestation> findByCategorie(String categorie);

    // Recherche des services dont le prix est inférieur ou égal à un montant donné (Ch11)
    List<ServicePrestation> findByPrixLessThanEqual(Double prixMax);

    // Recherche par mot-clé dans le nom ou la description (insensible à la casse, Ch11)
    List<ServicePrestation> findByNomContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String motCleNom, String motCleDesc);

    // Recherche multicritère : catégorie ET prix maximum (Ch11)
    List<ServicePrestation> findByCategorieIgnoreCaseAndPrixLessThanEqual(String categorie, Double prixMax);

    // Tri de tous les services par prix croissant (Ch11 : OrderBy)
    List<ServicePrestation> findAllByOrderByPrixAsc();

    // Tri de tous les services par prix décroissant (Ch11 : OrderBy)
    List<ServicePrestation> findAllByOrderByPrixDesc();

    // Tri des services d'une catégorie par prix croissant (Ch11 : OrderBy)
    List<ServicePrestation> findByCategorieIgnoreCaseOrderByPrixAsc(String categorie);

    // Prestations créées par un prestataire donné
    List<ServicePrestation> findByPrestataireUsername(String prestataireUsername);

    long countByPrestataireUsername(String prestataireUsername);
}

