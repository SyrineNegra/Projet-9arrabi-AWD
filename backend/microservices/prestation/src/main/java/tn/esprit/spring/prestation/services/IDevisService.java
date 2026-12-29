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

    Devis modifyDevis(Devis devis, String currentUsername, boolean isAdmin);

    void removeDevis(Long idDevis);

    // Annuler un devis : change son statut à ANNULE (fonctionnalité métier)
    Devis annulerDevis(Long idDevis);

    Devis annulerDevis(Long idDevis, String currentUsername, boolean isAdmin);

    // Accepter un devis
    Devis accepterDevis(Long idDevis);

    Devis accepterDevis(Long idDevis, String currentUsername, boolean isAdmin);

    // Refuser un devis
    Devis refuserDevis(Long idDevis);

    Devis refuserDevis(Long idDevis, String currentUsername, boolean isAdmin);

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

    // Recherche par statut et catégorie avec tri par prix
    List<Devis> searchDevis(StatutDevis statut, String categorie, String direction);

    // Mes devis proposés par un client connecté
    List<Devis> searchMesDevis(String clientUsername, StatutDevis statut, String categorie, String direction);

    // Devis reçus sur les prestations d'un prestataire connecté
    List<Devis> searchDevisPrestataire(String prestataireUsername, StatutDevis statut, String categorie, String direction);

    // Tableau de bord statistiques pour le prestataire connecté
    record PrestataireStatsDTO(
            long nbPrestations,
            double chiffreAffairesTotal,
            long nbEnAttente,
            long nbAcceptes,
            long nbRefuses,
            long nbAnnules,
            double tauxAcceptation
    ) {}

    PrestataireStatsDTO getStatsPrestataire(String prestataireUsername);
}
