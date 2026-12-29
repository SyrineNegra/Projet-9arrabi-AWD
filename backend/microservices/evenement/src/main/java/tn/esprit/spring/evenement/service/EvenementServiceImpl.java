package tn.esprit.spring.evenement.service;

import tn.esprit.spring.evenement.client.LocalisationClient;
import tn.esprit.spring.evenement.dto.LocalisationDTO;
import tn.esprit.spring.evenement.entity.Evenement;
import tn.esprit.spring.evenement.repository.EvenementRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EvenementServiceImpl implements IEvenementService {

    private final EvenementRepository evenementRepository;
    private final LocalisationClient localisationClient;

    public EvenementServiceImpl(EvenementRepository evenementRepository,
                                LocalisationClient localisationClient) {
        this.evenementRepository = evenementRepository;
        this.localisationClient = localisationClient;
    }

    @Override
    public Evenement creerEvenement(Evenement evenement) {
        verifierLocalisation(evenement.getLocalisationId());
        return evenementRepository.save(evenement);
    }

    @Override
    public Evenement modifierEvenement(Long id, Evenement evenement) {

        Evenement ancien = afficherEvenement(id);

        verifierLocalisation(evenement.getLocalisationId());

        ancien.setTitre(evenement.getTitre());
        ancien.setDescription(evenement.getDescription());
        ancien.setCapacite(evenement.getCapacite());
        ancien.setTypeEvenement(evenement.getTypeEvenement());
        ancien.setDateDebut(evenement.getDateDebut());
        ancien.setDateFin(evenement.getDateFin());
        ancien.setLocalisationId(evenement.getLocalisationId());

        return evenementRepository.save(ancien);
    }

    @Override
    public List<Evenement> afficherEvenements() {
        return evenementRepository.findAll();
    }

    @Override
    public Evenement afficherEvenement(Long id) {
        return evenementRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Evenement introuvable"
                        ));
    }

    @Override
    public void annulerEvenement(Long id) {
        Evenement evenement = afficherEvenement(id);
        evenementRepository.delete(evenement);
    }

    // Récupère, via OpenFeign, la localisation de l'événement auprès du microservice Localisation
    @Override
    public LocalisationDTO afficherLocalisationEvenement(Long id) {
        Evenement evenement = afficherEvenement(id);

        if (evenement.getLocalisationId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Aucune localisation associee a cet evenement"
            );
        }

        return localisationClient.findById(evenement.getLocalisationId(), tokenCourant());
    }

    // Appel synchrone:on attend la réponse de Localisation avant d'enregistrer l'événement.

    private void verifierLocalisation(Long localisationId) {
        if (localisationId != null) {
            localisationClient.findById(localisationId, tokenCourant());
        }
    }

    // Récupère le token JWT de la requête en cours

    private String tokenCourant() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication instanceof JwtAuthenticationToken jwtAuth) {
            return "Bearer " + jwtAuth.getToken().getTokenValue();
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token manquant");
    }
}