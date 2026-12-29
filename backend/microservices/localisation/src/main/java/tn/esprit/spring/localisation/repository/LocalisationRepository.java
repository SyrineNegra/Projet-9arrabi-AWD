package tn.esprit.spring.localisation.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.esprit.spring.localisation.domain.Localisation;

public interface LocalisationRepository extends JpaRepository<Localisation, Long> {

    @Query("SELECT l FROM Localisation l WHERE (:q IS NULL OR l.adresse ILIKE %:q%)")
    Page<Localisation> findByAdresseContainingIgnoreCase(@Param("q") String q, Pageable pageable);

    Page<Localisation> findAll(Pageable pageable);
}
