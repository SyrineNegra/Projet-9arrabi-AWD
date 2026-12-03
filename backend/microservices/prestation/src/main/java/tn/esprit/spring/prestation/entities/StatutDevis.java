package tn.esprit.spring.prestation.entities;

// Enum représentant les états possibles d'un devis (Ch2 : @Enumerated)
public enum StatutDevis {
    EN_ATTENTE,  // devis créé, en attente de réponse
    ACCEPTE,     // devis accepté par le prestataire
    REFUSE,      // devis refusé
    ANNULE       // devis annulé par le client
}
