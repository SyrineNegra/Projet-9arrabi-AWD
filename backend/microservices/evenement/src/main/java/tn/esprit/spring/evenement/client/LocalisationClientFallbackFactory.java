package tn.esprit.spring.evenement.client;

import feign.FeignException;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.evenement.dto.LocalisationDTO;

//Appelé à la place du vrai client si appel crashe

@Component
public class LocalisationClientFallbackFactory implements FallbackFactory<LocalisationClient> {

    @Override
    public LocalisationClient create(Throwable cause) {
        return (id, authorization) -> {
            throw traduireErreur(cause);
        };
    }

    private ResponseStatusException traduireErreur(Throwable cause) {
        //La localisation n'existe pas -> 404
        if (cause instanceof FeignException.NotFound) {
            return new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Localisation introuvable", cause);
        }
        // Le service a répondu avec une erreur serveur (5xx) -> 502 Bad Gateway
        if (cause instanceof FeignException fe && fe.status() >= 500) {
            return new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Erreur du service localisation", cause);
        }
        // Service arrêté, aucune instance dans Eureka, timeout, circuit ouvert... -> 503
        return new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE, "Service localisation indisponible", cause);
    }
}