package tn.esprit.spring.localisation.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.localisation.domain.Localisation;
import tn.esprit.spring.localisation.repository.LocalisationRepository;
import tn.esprit.spring.localisation.web.controller.dto.LocalisationRequest;
import tn.esprit.spring.localisation.web.controller.dto.LocalisationResponse;

import java.util.List;

@Service
public class LocalisationServiceIMPL implements iLocalisationService {

    private final LocalisationRepository repository;

    public LocalisationServiceIMPL(LocalisationRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public LocalisationResponse ajouterLocalisation(LocalisationRequest request) {
        return toResponse(repository.save(toEntity(request)));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<LocalisationResponse> listerLocalisations(String q, Pageable pageable) {
        return repository.findByAdresseContainingIgnoreCase(q, pageable).map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public LocalisationResponse findById(Long id) {
        return toResponse(repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Localisation introuvable")));
    }

    @Override
    @Transactional
    public LocalisationResponse modifierLocalisation(LocalisationRequest request, Long id) {
        Localisation entity = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Localisation introuvable"));
        entity.setAdresse(request.adresse());
        entity.setLatitude(request.latitude());
        entity.setLongitude(request.longitude());
        return toResponse(repository.save(entity));
    }

    @Override
    @Transactional
    public void supprimerLocalisation(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Localisation introuvable");
        }
        repository.deleteById(id);
    }

    private Localisation toEntity(LocalisationRequest request) {
        return new Localisation(null, request.adresse(), request.latitude(), request.longitude());
    }

    private LocalisationResponse toResponse(Localisation entity) {
        return new LocalisationResponse(entity.getId(), entity.getAdresse(), entity.getLatitude(), entity.getLongitude());
    }
}
