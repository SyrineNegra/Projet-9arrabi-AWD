package tn.esprit.spring.evenement.controller;

import tn.esprit.spring.evenement.entity.Participation;
import tn.esprit.spring.evenement.service.IParticipationService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/participations")
public class ParticipationController {

    private final IParticipationService participationService;

    public ParticipationController(
            IParticipationService participationService) {
        this.participationService = participationService;
    }

    // Ajouter une participation a un evenement pour l'utilisateur connecte
    @PostMapping("/evenement/{evenementId}")
    public Participation ajouterParticipation(
            @PathVariable Long evenementId,
            @AuthenticationPrincipal Jwt jwt) {

        return participationService.ajouterParticipation(
                evenementId,
                jwt.getSubject(),
                jwt.getClaimAsString("preferred_username"));
    }

    // Afficher toutes les participations
    @GetMapping
    public List<Participation> afficherParticipations() {
        return participationService.afficherParticipations();
    }

    // Afficher les participations de l'utilisateur connecte
    @GetMapping("/mes-participations")
    public List<Participation> afficherMesParticipations(
            @AuthenticationPrincipal Jwt jwt) {
        return participationService.afficherParticipationsUtilisateur(jwt.getSubject());
    }

    // Afficher une participation par ID
    @GetMapping("/{id}")
    public Participation afficherParticipation(@PathVariable Long id) {
        return participationService.afficherParticipation(id);
    }

    // Annuler une participation
    @PutMapping("/{id}/annuler")
    public Participation annulerParticipation(@PathVariable Long id) {
        return participationService.annulerParticipation(id);
    }
}