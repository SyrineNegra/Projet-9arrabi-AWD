package tn.esprit.spring.evenement.dto;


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