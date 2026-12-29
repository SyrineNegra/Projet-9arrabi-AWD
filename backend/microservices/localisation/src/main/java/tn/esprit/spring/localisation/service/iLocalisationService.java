package tn.esprit.spring.localisation.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tn.esprit.spring.localisation.web.controller.dto.LocalisationRequest;
import tn.esprit.spring.localisation.web.controller.dto.LocalisationResponse;

import java.util.List;

public interface iLocalisationService {

    LocalisationResponse ajouterLocalisation(LocalisationRequest request);

    Page<LocalisationResponse> listerLocalisations(String q, Pageable pageable);

    LocalisationResponse findById(Long id);

    LocalisationResponse modifierLocalisation(LocalisationRequest request, Long id);

    void supprimerLocalisation(Long id);
}
