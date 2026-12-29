package tn.esprit.spring.evenement.service;

import tn.esprit.spring.evenement.entity.Participation;
import java.util.List;

public interface IParticipationService {

    Participation ajouterParticipation(
            Long evenementId,
            String userId,
            String username
    );

    List<Participation> afficherParticipations();

    List<Participation> afficherParticipationsUtilisateur(String userId);

    Participation afficherParticipation(Long id);

    Participation annulerParticipation(Long id);
}