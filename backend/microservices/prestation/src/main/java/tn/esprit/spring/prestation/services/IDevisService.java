package tn.esprit.spring.prestation.services;

import tn.esprit.spring.prestation.entities.Devis;
import tn.esprit.spring.prestation.entities.StatutDevis;

import java.util.List;

// Interface du service métier pour Devis (Ch5)
public interface IDevisService {

    List<Devis> retrieveAllDevis();

    Devis retrieveDevis(Long idDevis);

    Devis addDevis(Devis devis);

    Devis modifyDevis(Devis devis);

    void removeDevis(Long idDevis);

    // Annuler un devis : change son statut à ANNULE (fonctionnalité métier)
    Devis annulerDevis(Long idDevis);

    // Accepter un devis
    Devis accepterDevis(Long idDevis);

    // Récupérer les devis d'un service donné
    List<Devis> retrieveDevisByService(Long idServicePrestation);

    // Filtrer par statut
    List<Devis> retrieveDevisByStatut(StatutDevis statut);

    // Recherches et tris (Ch11)
    List<Devis> retrieveByDateBetween(java.time.LocalDate dateDebut, java.time.LocalDate dateFin);

    List<Devis> retrieveByServiceAndStatut(Long idServicePrestation, StatutDevis statut);

    List<Devis> retrieveByServiceSortedByDate(Long idServicePrestation);

    // Métier avancé & statistiques
    Double calculerChiffreAffairesService(Long idServicePrestation);

    long compterDevisParServiceEtStatut(Long idServicePrestation, StatutDevis statut);

    // Affectation / Désaffectation (Ch9)
    Devis affecterDevisAService(Long idDevis, Long idServicePrestation);

    Devis desaffecterDevisDeService(Long idDevis);
}
