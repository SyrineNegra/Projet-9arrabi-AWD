package tn.esprit.spring.prestation.services;

import tn.esprit.spring.prestation.entities.ServicePrestation;

import java.util.List;

// Interface du service métier pour ServicePrestation (Ch5 : séparation interface / implémentation)
public interface IServicePrestationService {

    List<ServicePrestation> retrieveAllServicePrestations();

    ServicePrestation retrieveServicePrestation(Long idServicePrestation);

    ServicePrestation addServicePrestation(ServicePrestation servicePrestation);

    ServicePrestation modifyServicePrestation(ServicePrestation servicePrestation);

    ServicePrestation modifyServicePrestation(ServicePrestation servicePrestation, String currentUsername, boolean isAdmin);

    void removeServicePrestation(Long idServicePrestation);

    void removeServicePrestation(Long idServicePrestation, String currentUsername, boolean isAdmin);

    // Recherches métier (Ch11)
    List<ServicePrestation> retrieveByCategorie(String categorie);

    List<ServicePrestation> retrieveByPrixMax(Double prixMax);

    List<ServicePrestation> searchByMotCle(String motCle);

    List<ServicePrestation> retrieveByCategorieAndPrixMax(String categorie, Double prixMax);

    // Tris (Ch11)
    List<ServicePrestation> retrieveAllSortedByPrix(String direction);

    List<ServicePrestation> retrieveByCategorieSortedByPrix(String categorie);

    List<ServicePrestation> retrieveMesPrestations(String prestataireUsername);
}
