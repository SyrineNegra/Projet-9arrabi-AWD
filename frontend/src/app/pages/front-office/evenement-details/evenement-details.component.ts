import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Evenement, Participation } from '../../../models/evenement.model';
import { Localisation } from '../../../models/localisation.model';
import { EvenementService } from '../../../services/evenement.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-evenement-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './evenement-details.component.html',
  styleUrl: './evenement-details.component.css'
})
export class EvenementDetailsComponent implements OnInit {
  evenement: Evenement | null = null;
  loading = true;
  error = '';

  // Localisation récupérée par le backend via OpenFeign
  localisation: Localisation | null = null;
  localisationMsg = '';

  // Participation active de l'utilisateur connecté à cet événement (s'il y en a une)
  maParticipation: Participation | null = null;

  envoi = false;
  message = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(
      private route: ActivatedRoute,
      private evenementService: EvenementService,
      public auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.loading = false;
      this.error = 'Événement introuvable.';
      return;
    }
    this.chargerEvenement(id);
  }

  private chargerEvenement(id: number): void {
    this.loading = true;
    this.evenementService.getEvenement(id).subscribe({
      next: (ev) => {
        this.evenement = ev;
        this.loading = false;
        this.chargerLocalisation(ev);
        this.chargerMaParticipation(id);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.error = err.status === 404
            ? 'Événement introuvable.'
            : err.status === 401
                ? 'Connectez-vous pour voir cet événement.'
                : "Impossible de charger l'événement.";
      }
    });
  }

  private chargerLocalisation(ev: Evenement): void {
    if (ev.id == null || ev.localisationId == null) {
      this.localisationMsg = 'Lieu non précisé';
      return;
    }
    this.evenementService.getLocalisationEvenement(ev.id).subscribe({
      next: (loc) => (this.localisation = loc),
      error: (err: HttpErrorResponse) => {
        // 503 : le microservice Localisation est arrêté (fallback du circuit breaker)
        this.localisationMsg = err.status === 503
            ? 'Lieu momentanément indisponible'
            : 'Lieu introuvable';
      }
    });
  }

  private chargerMaParticipation(evenementId: number): void {
    if (!this.auth.isLoggedIn) {
      return;
    }
    this.evenementService.mesParticipations().subscribe({
      next: (participations) => {
        this.maParticipation = (participations || []).find(
            (p) => p.evenement?.id === evenementId && p.statut !== 'ANNULEE'
        ) ?? null;
      },
      error: () => (this.maParticipation = null)
    });
  }

  participer(): void {
    if (!this.evenement?.id || this.envoi) return;

    if (!this.auth.isLoggedIn) {
      this.afficherMessage('Vous devez être connecté pour participer.', 'error');
      return;
    }

    this.envoi = true;
    this.message = '';
    this.evenementService.participer(this.evenement.id).subscribe({
      next: (participation) => {
        this.envoi = false;
        this.maParticipation = participation;
        this.afficherMessage(
            'Votre participation a été enregistrée. Elle est en attente de confirmation.',
            'success'
        );
      },
      error: (err: HttpErrorResponse) => {
        this.envoi = false;
        this.afficherMessage(this.messageErreur(err), 'error');
        // Le backend dit que l'utilisateur participe déjà : on met l'affichage à jour
        if (err.status === 409 && this.evenement?.id) {
          this.chargerMaParticipation(this.evenement.id);
        }
      }
    });
  }

  annuler(): void {
    if (!this.maParticipation?.id || this.envoi) return;
    if (!confirm('Voulez-vous vraiment annuler votre participation ?')) return;

    this.envoi = true;
    this.evenementService.annulerParticipation(this.maParticipation.id).subscribe({
      next: () => {
        this.envoi = false;
        this.maParticipation = null;
        this.afficherMessage('Votre participation a été annulée.', 'success');
      },
      error: (err: HttpErrorResponse) => {
        this.envoi = false;
        this.afficherMessage(this.messageErreur(err), 'error');
      }
    });
  }

  // Traduit les codes HTTP renvoyés par le backend en messages pour l'utilisateur
  private messageErreur(err: HttpErrorResponse): string {
    switch (err.status) {
      case 400:
        return 'Désolé, cet événement est complet.';
      case 409:
        return 'Vous participez déjà à cet événement.';
      case 404:
        return "Cet événement n'existe plus.";
      case 401:
        return 'Votre session a expiré. Reconnectez-vous.';
      case 0:
        return 'Serveur injoignable. Vérifiez votre connexion.';
      default:
        return 'Une erreur est survenue. Réessayez plus tard.';
    }
  }

  private afficherMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
  }
}
