package tn.esprit.spring.localisation.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.spring.localisation.domain.Localisation;

@Repository
public interface LocalisationRepository extends JpaRepository<Localisation, Long> {
}
