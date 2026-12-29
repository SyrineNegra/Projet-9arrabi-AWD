package tn.esprit.spring.evenement.repository;

import tn.esprit.spring.evenement.entity.Participation;
import tn.esprit.spring.evenement.entity.StatutParticipation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ParticipationRepository
        extends JpaRepository<Participation, Long> {

    long countByEvenement_Id(Long evenementId);

    long countByEvenement_IdAndStatutNot(Long evenementId, StatutParticipation statut);

    boolean existsByEvenement_IdAndUserIdAndStatutNot(
            Long evenementId, String userId, StatutParticipation statut);


    List<Participation> findByUserId(String userId);
}