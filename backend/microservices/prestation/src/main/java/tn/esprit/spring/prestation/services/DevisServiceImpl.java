package tn.esprit.spring.prestation.services;

import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.prestation.entities.Devis;
import tn.esprit.spring.prestation.entities.ServicePrestation;
import tn.esprit.spring.prestation.entities.StatutDevis;
import tn.esprit.spring.prestation.repositories.DevisRepository;
import tn.esprit.spring.prestation.repositories.ServicePrestationRepository;

import java.util.List;

// Implémentation du service métier pour Devis (Ch5)
@Service
@AllArgsConstructor
@Slf4j
public class DevisServiceImpl implements IDevisService {

    // Injection par constructeur via @AllArgsConstructor (Ch5)
    private final DevisRepository devisRepository;
    private final ServicePrestationRepository servicePrestationRepository;

    @Override
    public List<Devis> retrieveAllDevis() {
        return devisRepository.findAll();
    }

    @Override
    public Devis retrieveDevis(Long idDevis) {
        return devisRepository.findById(idDevis)
                .orElseThrow(() -> new IllegalArgumentException("Devis introuvable : " + idDevis));
    }

    @Override
    public Devis addDevis(Devis devis) {
        if (devis.getPrixPropose() == null || devis.getPrixPropose() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le prix proposé doit être supérieur à 0.");
        }
        if (devis.getDureeEstimee() != null && devis.getDureeEstimee().isBefore(java.time.LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La date prévue ne peut pas être dans le passé.");
        }
        // Un devis commence toujours à l'état EN_ATTENTE
        devis.setStatut(StatutDevis.EN_ATTENTE);
        // Si aucune date n'est fournie, on met la date du jour
        if (devis.getDate() == null) {
            devis.setDate(java.time.LocalDate.now());
        }
        // Si un servicePrestation est rattaché par son ID, on le vérifie et on l'associe
        if (devis.getServicePrestation() != null && devis.getServicePrestation().getIdServicePrestation() != null) {
            Long idService = devis.getServicePrestation().getIdServicePrestation();
            ServicePrestation sp = servicePrestationRepository.findById(idService)
                    .orElseThrow(() -> new IllegalArgumentException("ServicePrestation introuvable avec l'id : " + idService));
            if (devis.getClientUsername() != null && devisRepository
                    .existsByServicePrestationIdServicePrestationAndClientUsernameAndStatut(
                            idService, devis.getClientUsername(), StatutDevis.EN_ATTENTE)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Vous avez déjà un devis EN_ATTENTE pour cette prestation.");
            }
            devis.setServicePrestation(sp);
        }
        log.info("Création d'un nouveau devis");
        return devisRepository.save(devis);
    }

    @Override
    public Devis modifyDevis(Devis devis, String currentUsername, boolean isAdmin) {
        log.info("Modification du devis id : {}", devis.getIdDevis());
        if (devis.getIdDevis() == null) {
            throw new IllegalArgumentException("L'identifiant idDevis est obligatoire pour la modification");
        }
        Devis existant = retrieveDevis(devis.getIdDevis());
        if (!isAdmin) {
            if (existant.getStatut() != StatutDevis.EN_ATTENTE) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Impossible de modifier un devis qui n'est plus EN_ATTENTE.");
            }
            if (existant.getClientUsername() == null || !existant.getClientUsername().equals(currentUsername)) {
                throw new AccessDeniedException("Vous ne pouvez modifier que vos propres devis.");
            }
        }
        if (devis.getPrixPropose() != null) {
            if (devis.getPrixPropose() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le prix proposé doit être supérieur à 0.");
            }
            existant.setPrixPropose(devis.getPrixPropose());
        }
        if (devis.getDureeEstimee() != null) {
            if (devis.getDureeEstimee().isBefore(java.time.LocalDate.now())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La date prévue ne peut pas être dans le passé.");
            }
            existant.setDureeEstimee(devis.getDureeEstimee());
        }
        if (devis.getDescription() != null) existant.setDescription(devis.getDescription());
        if (devis.getCondition() != null) existant.setCondition(devis.getCondition());
        if (devis.getClientTelephone() != null) existant.setClientTelephone(devis.getClientTelephone());
        if (isAdmin) {
            if (devis.getDate() != null) existant.setDate(devis.getDate());
            if (devis.getStatut() != null) existant.setStatut(devis.getStatut());
            if (devis.getServicePrestation() != null && devis.getServicePrestation().getIdServicePrestation() != null) {
                Long idService = devis.getServicePrestation().getIdServicePrestation();
                ServicePrestation sp = servicePrestationRepository.findById(idService)
                        .orElseThrow(() -> new IllegalArgumentException("ServicePrestation introuvable avec l'id : " + idService));
                existant.setServicePrestation(sp);
            }
        }
        return devisRepository.save(existant);
    }

    @Override
    public Devis modifyDevis(Devis devis) {
        return modifyDevis(devis, null, true);
    }

    @Override
    public void removeDevis(Long idDevis) {
        devisRepository.deleteById(idDevis);
    }

    @Override
    public Devis annulerDevis(Long idDevis, String currentUsername, boolean isAdmin) {
        Devis devis = retrieveDevis(idDevis);
        requireEnAttente(devis);
        if (!isAdmin && devis.getClientUsername() != null && !devis.getClientUsername().equals(currentUsername)) {
            throw new AccessDeniedException("Vous ne pouvez annuler que vos propres devis.");
        }
        devis.setStatut(StatutDevis.ANNULE);
        log.info("Devis {} annulé par {}", idDevis, currentUsername);
        return devisRepository.save(devis);
    }

    @Override
    public Devis annulerDevis(Long idDevis) {
        return annulerDevis(idDevis, null, true);
    }

    @Override
    public Devis accepterDevis(Long idDevis, String currentUsername, boolean isAdmin) {
        Devis devis = retrieveDevis(idDevis);
        requireEnAttente(devis);
        verifyServiceOwner(devis, currentUsername, isAdmin);
        devis.setStatut(StatutDevis.ACCEPTE);
        log.info("Devis {} accepté par {}", idDevis, currentUsername);
        return devisRepository.save(devis);
    }

    @Override
    public Devis accepterDevis(Long idDevis) {
        return accepterDevis(idDevis, null, true);
    }

    @Override
    public Devis refuserDevis(Long idDevis, String currentUsername, boolean isAdmin) {
        Devis devis = retrieveDevis(idDevis);
        requireEnAttente(devis);
        verifyServiceOwner(devis, currentUsername, isAdmin);
        devis.setStatut(StatutDevis.REFUSE);
        log.info("Devis {} refusé par {}", idDevis, currentUsername);
        return devisRepository.save(devis);
    }

    @Override
    public Devis refuserDevis(Long idDevis) {
        return refuserDevis(idDevis, null, true);
    }

    private void requireEnAttente(Devis devis) {
        if (devis.getStatut() != StatutDevis.EN_ATTENTE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Action impossible : le devis est déjà au statut " + devis.getStatut());
        }
    }

    private void verifyServiceOwner(Devis devis, String currentUsername, boolean isAdmin) {
        if (isAdmin) return;
        if (devis.getServicePrestation() == null
                || devis.getServicePrestation().getPrestataireUsername() == null
                || !devis.getServicePrestation().getPrestataireUsername().equals(currentUsername)) {
            throw new AccessDeniedException("Seul le prestataire propriétaire de la prestation peut traiter ce devis.");
        }
    }

    @Override
    public List<Devis> retrieveDevisByService(Long idServicePrestation) {
        return devisRepository.findByServicePrestationIdServicePrestation(idServicePrestation);
    }

    @Override
    public List<Devis> retrieveDevisByStatut(StatutDevis statut) {
        return devisRepository.findByStatut(statut);
    }

    @Override
    public List<Devis> retrieveByDateBetween(java.time.LocalDate dateDebut, java.time.LocalDate dateFin) {
        log.info("Recherche de devis entre {} et {}", dateDebut, dateFin);
        return devisRepository.findByDateBetween(dateDebut, dateFin);
    }

    @Override
    public List<Devis> retrieveByServiceAndStatut(Long idServicePrestation, StatutDevis statut) {
        log.info("Recherche des devis du service {} avec le statut {}", idServicePrestation, statut);
        return devisRepository.findByServicePrestationIdServicePrestationAndStatut(idServicePrestation, statut);
    }

    @Override
    public List<Devis> retrieveByServiceSortedByDate(Long idServicePrestation) {
        log.info("Tri des devis du service {} par date décroissante", idServicePrestation);
        return devisRepository.findByServicePrestationIdServicePrestationOrderByDateDesc(idServicePrestation);
    }

    @Override
    public Double calculerChiffreAffairesService(Long idServicePrestation) {
        log.info("Calcul du chiffre d'affaires (devis acceptés) pour le service {}", idServicePrestation);
        servicePrestationRepository.findById(idServicePrestation)
                .orElseThrow(() -> new IllegalArgumentException("ServicePrestation introuvable avec l'id : " + idServicePrestation));
        return devisRepository.sumPrixProposeByServiceAndStatut(idServicePrestation, StatutDevis.ACCEPTE);
    }

    @Override
    public long compterDevisParServiceEtStatut(Long idServicePrestation, StatutDevis statut) {
        log.info("Comptage des devis pour le service {} et statut {}", idServicePrestation, statut);
        return devisRepository.countByServicePrestationIdServicePrestationAndStatut(idServicePrestation, statut);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public Devis affecterDevisAService(Long idDevis, Long idServicePrestation) {
        log.info("Affectation du devis {} au service {}", idDevis, idServicePrestation);
        Devis devis = retrieveDevis(idDevis);
        ServicePrestation sp = servicePrestationRepository.findById(idServicePrestation)
                .orElseThrow(() -> new IllegalArgumentException("ServicePrestation introuvable avec l'id : " + idServicePrestation));
        devis.setServicePrestation(sp);
        return devisRepository.save(devis);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public Devis desaffecterDevisDeService(Long idDevis) {
        log.info("Désaffectation du devis {}", idDevis);
        Devis devis = retrieveDevis(idDevis);
        devis.setServicePrestation(null);
        return devisRepository.save(devis);
    }

    @Override
    public List<Devis> searchDevis(StatutDevis statut, String categorie, String direction) {
        log.info("Recherche de devis - statut: {}, categorie: {}, direction: {}", statut, categorie, direction);
        if ("desc".equalsIgnoreCase(direction)) {
            return devisRepository.searchDevisOrderByPrixDesc(statut, categorie);
        }
        return devisRepository.searchDevisOrderByPrixAsc(statut, categorie);
    }

    @Override
    public List<Devis> searchMesDevis(String clientUsername, StatutDevis statut, String categorie, String direction) {
        log.info("Recherche des devis de {} - statut: {}, categorie: {}, direction: {}", clientUsername, statut, categorie, direction);
        if ("desc".equalsIgnoreCase(direction)) {
            return devisRepository.searchMesDevisOrderByPrixDesc(clientUsername, statut, categorie);
        }
        return devisRepository.searchMesDevisOrderByPrixAsc(clientUsername, statut, categorie);
    }

    @Override
    public List<Devis> searchDevisPrestataire(String prestataireUsername, StatutDevis statut, String categorie, String direction) {
        log.info("Recherche des devis reçus par prestataire {} - statut: {}, categorie: {}, direction: {}", prestataireUsername, statut, categorie, direction);
        if ("desc".equalsIgnoreCase(direction)) {
            return devisRepository.searchDevisPrestataireOrderByPrixDesc(prestataireUsername, statut, categorie);
        }
        return devisRepository.searchDevisPrestataireOrderByPrixAsc(prestataireUsername, statut, categorie);
    }

    @Override
    public PrestataireStatsDTO getStatsPrestataire(String prestataireUsername) {
        long nbPrestations = servicePrestationRepository.countByPrestataireUsername(prestataireUsername);
        Double ca = devisRepository.sumChiffreAffairesByPrestataire(prestataireUsername);
        long enAttente = devisRepository.countByServicePrestationPrestataireUsernameAndStatut(prestataireUsername, StatutDevis.EN_ATTENTE);
        long acceptes = devisRepository.countByServicePrestationPrestataireUsernameAndStatut(prestataireUsername, StatutDevis.ACCEPTE);
        long refuses = devisRepository.countByServicePrestationPrestataireUsernameAndStatut(prestataireUsername, StatutDevis.REFUSE);
        long annules = devisRepository.countByServicePrestationPrestataireUsernameAndStatut(prestataireUsername, StatutDevis.ANNULE);
        long traites = acceptes + refuses;
        double taux = traites > 0 ? Math.round((acceptes * 1000.0 / traites)) / 10.0 : 0.0;
        return new PrestataireStatsDTO(nbPrestations, ca != null ? ca : 0.0, enAttente, acceptes, refuses, annules, taux);
    }
}
