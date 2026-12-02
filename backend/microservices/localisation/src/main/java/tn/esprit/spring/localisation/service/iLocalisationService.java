package tn.esprit.spring.localisation.service;

import tn.esprit.spring.localisation.web.controller.dto.LocalisationRequest;
import tn.esprit.spring.localisation.web.controller.dto.LocalisationResponse;

import java.util.List;

public interface iLocalisationService {

    LocalisationResponse ajouterLocalisation(LocalisationRequest request);

    List<LocalisationResponse> listerLocalisations();

    LocalisationResponse findById(Long id);

    LocalisationResponse modifierLocalisation(LocalisationRequest request, Long id);

    void supprimerLocalisation(Long id);
}
