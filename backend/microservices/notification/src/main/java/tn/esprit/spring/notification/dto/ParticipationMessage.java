package tn.esprit.spring.notification.dto;

// Copie locale de la forme du message JSON publié par le microservice evenement.
// Les noms des champs doivent correspondre aux propriétés JSON.
public record ParticipationMessage(
        String type,
        Long participationId,
        Long evenementId,
        String evenementTitre,
        String userId,
        String username,
        String statut,
        String date
) {
}
