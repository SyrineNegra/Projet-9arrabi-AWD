package tn.esprit.spring.evenement.service;

import tn.esprit.spring.evenement.dto.ParticipationMessage;
import tn.esprit.spring.evenement.entity.Evenement;
import tn.esprit.spring.evenement.entity.Participation;
import tn.esprit.spring.evenement.entity.StatutParticipation;

import tn.esprit.spring.evenement.messaging.ParticipationProducer;
import tn.esprit.spring.evenement.repository.EvenementRepository;
import tn.esprit.spring.evenement.repository.ParticipationRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Date;
import java.util.List;

@Service
public class ParticipationServiceImpl
        implements IParticipationService {

    private final ParticipationRepository participationRepository;
    private final EvenementRepository evenementRepository;
    private final ParticipationProducer participationProducer;

    public ParticipationServiceImpl(
            ParticipationRepository participationRepository,
            EvenementRepository evenementRepository,
            ParticipationProducer participationProducer) {

        this.participationRepository = participationRepository;
        this.evenementRepository = evenementRepository;
        this.participationProducer = participationProducer;
    }

    @Override
    public Participation ajouterParticipation(
            Long evenementId,
            String userId,
            String username) {

        // 1. L'événement doit exister
        Evenement evenement = evenementRepository.findById(evenementId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Evenement introuvable"
                        ));

        // 2. Un utilisateur ne peut pas participer deux fois au même événement
        //    (une participation annulée ne compte pas : il peut se réinscrire)
        if (participationRepository.existsByEvenement_IdAndUserIdAndStatutNot(
                evenementId, userId, StatutParticipation.ANNULEE)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Vous participez deja a cet evenement"
            );
        }

        // 3. Vérification de la capacité : seules les participations non annulées occupent une place
        long nombreParticipations =
                participationRepository.countByEvenement_IdAndStatutNot(
                        evenementId, StatutParticipation.ANNULEE);

        int capacite = evenement.getCapacite() == null ? 0 : evenement.getCapacite();

        if (nombreParticipations >= capacite) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Capacite maximale atteinte"
            );
        }

        // 4. Création de la participation : toutes les valeurs sont fixées par le serveur
        Participation participation = new Participation();
        participation.setEvenement(evenement);
        participation.setUserId(userId);
        participation.setUsername(username);
        participation.setDateInscription(new Date());
        participation.setStatut(StatutParticipation.EN_ATTENTE);

        Participation enregistree = participationRepository.save(participation);

        // 5. Communication asynchrone : on publie un message dans RabbitMQ
        //    sans attendre que le microservice notification le traite.
        participationProducer.publierParticipationCreee(
                versMessage("PARTICIPATION_CREEE", enregistree));

        return enregistree;
    }

    @Override
    public List<Participation> afficherParticipations() {
        return participationRepository.findAll();
    }

    @Override
    public List<Participation> afficherParticipationsUtilisateur(String userId) {
        return participationRepository.findByUserId(userId);
    }

    @Override
    public Participation afficherParticipation(Long id) {
        return participationRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Participation introuvable"
                        ));
    }

    @Override
    public Participation annulerParticipation(Long id) {

        Participation participation = afficherParticipation(id);

        participation.setStatut(StatutParticipation.ANNULEE);

        Participation annulee = participationRepository.save(participation);

        // Communication asynchrone : notification de l'annulation
        participationProducer.publierParticipationAnnulee(
                versMessage("PARTICIPATION_ANNULEE", annulee));

        return annulee;
    }


    private ParticipationMessage versMessage(String type, Participation participation) {
        Evenement evenement = participation.getEvenement();
        return new ParticipationMessage(
                type,
                participation.getId(),
                evenement != null ? evenement.getId() : null,
                evenement != null ? evenement.getTitre() : null,
                participation.getUserId(),
                participation.getUsername(),
                participation.getStatut() != null ? participation.getStatut().name() : null,
                Instant.now().toString()
        );
    }
}