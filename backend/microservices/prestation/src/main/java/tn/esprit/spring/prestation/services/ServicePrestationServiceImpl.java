package tn.esprit.spring.prestation.services;

import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import tn.esprit.spring.prestation.entities.ServicePrestation;
import tn.esprit.spring.prestation.repositories.ServicePrestationRepository;

import java.util.List;

// Implémentation du service métier (Ch5 : @Service + injection par constructeur via @AllArgsConstructor)
@Service
@AllArgsConstructor
@Slf4j
public class ServicePrestationServiceImpl implements IServicePrestationService {

    // Injection par constructeur (Lombok génère le constructeur, Ch5)
    private final ServicePrestationRepository servicePrestationRepository;

    @Override
    public List<ServicePrestation> retrieveAllServicePrestations() {
        log.info("Récupération de tous les services prestation");
        return servicePrestationRepository.findAll();
    }

    @Override
    public ServicePrestation retrieveServicePrestation(Long idServicePrestation) {
        // orElseThrow évite le NullPointerException silencieux de .get() (Ch5)
        return servicePrestationRepository.findById(idServicePrestation)
                .orElseThrow(() -> new IllegalArgumentException("ServicePrestation introuvable : " + idServicePrestation));
    }

    @Override
    public ServicePrestation addServicePrestation(ServicePrestation servicePrestation) {
        log.info("Ajout d'un nouveau service : {}", servicePrestation.getNom());
        return servicePrestationRepository.save(servicePrestation);
    }

    @Override
    public ServicePrestation modifyServicePrestation(ServicePrestation servicePrestation, String currentUsername, boolean isAdmin) {
        log.info("Modification du service id : {}", servicePrestation.getIdServicePrestation());
        if (servicePrestation.getIdServicePrestation() == null) {
            throw new IllegalArgumentException("L'identifiant idServicePrestation est obligatoire pour la modification");
        }
        // On récupère le service existant en base pour conserver ses relations (les devis existants)
        ServicePrestation existant = retrieveServicePrestation(servicePrestation.getIdServicePrestation());
        verifyOwner(existant, currentUsername, isAdmin, "modifier");
        if (servicePrestation.getNom() != null) existant.setNom(servicePrestation.getNom());
        if (servicePrestation.getDescription() != null) existant.setDescription(servicePrestation.getDescription());
        if (servicePrestation.getPrix() != null) existant.setPrix(servicePrestation.getPrix());
        if (servicePrestation.getDuree() != null) existant.setDuree(servicePrestation.getDuree());
        if (servicePrestation.getCategorie() != null) existant.setCategorie(servicePrestation.getCategorie());
        if (servicePrestation.getPrestataireNom() != null) existant.setPrestataireNom(servicePrestation.getPrestataireNom());
        if (servicePrestation.getPrestataireTelephone() != null) existant.setPrestataireTelephone(servicePrestation.getPrestataireTelephone());
        return servicePrestationRepository.save(existant);
    }

    @Override
    public ServicePrestation modifyServicePrestation(ServicePrestation servicePrestation) {
        return modifyServicePrestation(servicePrestation, null, true);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void removeServicePrestation(Long idServicePrestation, String currentUsername, boolean isAdmin) {
        log.info("Suppression du service id : {}", idServicePrestation);
        ServicePrestation sp = retrieveServicePrestation(idServicePrestation);
        verifyOwner(sp, currentUsername, isAdmin, "supprimer");
        servicePrestationRepository.delete(sp);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void removeServicePrestation(Long idServicePrestation) {
        removeServicePrestation(idServicePrestation, null, true);
    }

    private void verifyOwner(ServicePrestation sp, String currentUsername, boolean isAdmin, String action) {
        if (isAdmin) return;
        if (sp.getPrestataireUsername() == null || !sp.getPrestataireUsername().equals(currentUsername)) {
            throw new AccessDeniedException("Vous ne pouvez " + action + " que vos propres prestations.");
        }
    }

    @Override
    public List<ServicePrestation> retrieveByCategorie(String categorie) {
        return servicePrestationRepository.findByCategorie(categorie);
    }

    @Override
    public List<ServicePrestation> retrieveByPrixMax(Double prixMax) {
        return servicePrestationRepository.findByPrixLessThanEqual(prixMax);
    }

    @Override
    public List<ServicePrestation> searchByMotCle(String motCle) {
        log.info("Recherche de services par mot-clé : {}", motCle);
        return servicePrestationRepository.findByNomContainingIgnoreCaseOrDescriptionContainingIgnoreCase(motCle, motCle);
    }

    @Override
    public List<ServicePrestation> retrieveByCategorieAndPrixMax(String categorie, Double prixMax) {
        log.info("Recherche par catégorie : {} et prix max : {}", categorie, prixMax);
        return servicePrestationRepository.findByCategorieIgnoreCaseAndPrixLessThanEqual(categorie, prixMax);
    }

    @Override
    public List<ServicePrestation> retrieveAllSortedByPrix(String direction) {
        log.info("Tri de tous les services par prix ({})", direction);
        if ("desc".equalsIgnoreCase(direction)) {
            return servicePrestationRepository.findAllByOrderByPrixDesc();
        }
        return servicePrestationRepository.findAllByOrderByPrixAsc();
    }

    @Override
    public List<ServicePrestation> retrieveByCategorieSortedByPrix(String categorie) {
        log.info("Tri des services par prix croissant pour la catégorie : {}", categorie);
        return servicePrestationRepository.findByCategorieIgnoreCaseOrderByPrixAsc(categorie);
    }

    @Override
    public List<ServicePrestation> retrieveMesPrestations(String prestataireUsername) {
        log.info("Récupération des prestations du prestataire : {}", prestataireUsername);
        return servicePrestationRepository.findByPrestataireUsername(prestataireUsername);
    }
}
