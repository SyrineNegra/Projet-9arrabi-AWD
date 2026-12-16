package tn.esprit.spring.prestation.services;

import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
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
            devis.setServicePrestation(sp);
        }
        log.info("Création d'un nouveau devis");
        return devisRepository.save(devis);
    }

    @Override
    public Devis modifyDevis(Devis devis) {
        log.info("Modification du devis id : {}", devis.getIdDevis());
        if (devis.getIdDevis() == null) {
            throw new IllegalArgumentException("L'identifiant idDevis est obligatoire pour la modification");
        }
        Devis existant = retrieveDevis(devis.getIdDevis());
        if (devis.getDescription() != null) existant.setDescription(devis.getDescription());
        if (devis.getPrixPropose() != null) existant.setPrixPropose(devis.getPrixPropose());
        if (devis.getCondition() != null) existant.setCondition(devis.getCondition());
        if (devis.getDate() != null) existant.setDate(devis.getDate());
        if (devis.getDureeEstimee() != null) existant.setDureeEstimee(devis.getDureeEstimee());
        if (devis.getStatut() != null) existant.setStatut(devis.getStatut());
        if (devis.getServicePrestation() != null && devis.getServicePrestation().getIdServicePrestation() != null) {
            Long idService = devis.getServicePrestation().getIdServicePrestation();
            ServicePrestation sp = servicePrestationRepository.findById(idService)
                    .orElseThrow(() -> new IllegalArgumentException("ServicePrestation introuvable avec l'id : " + idService));
            existant.setServicePrestation(sp);
        }
        return devisRepository.save(existant);
    }

    @Override
    public void removeDevis(Long idDevis) {
        devisRepository.deleteById(idDevis);
    }

    @Override
    public Devis annulerDevis(Long idDevis) {
        // Récupère le devis et change son statut à ANNULE (logique métier, Ch5)
        Devis devis = retrieveDevis(idDevis);
        devis.setStatut(StatutDevis.ANNULE);
        log.info("Devis {} annulé", idDevis);
        return devisRepository.save(devis);
    }

    @Override
    public Devis accepterDevis(Long idDevis) {
        Devis devis = retrieveDevis(idDevis);
        devis.setStatut(StatutDevis.ACCEPTE);
        log.info("Devis {} accepté", idDevis);
        return devisRepository.save(devis);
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
}
