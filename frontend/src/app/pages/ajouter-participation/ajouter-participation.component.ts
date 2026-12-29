import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Evenement } from '../../models/evenement.model';
import { EvenementService } from '../../services/evenement.service';

@Component({
  selector: 'app-ajouter-participation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-participation.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterParticipationComponent implements OnInit {
  evenements: Evenement[] = [];
  evenementId: number | null = null;
  statut = 'EN_ATTENTE';
  dateInscription = new Date().toISOString();

  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(
      private router: Router,
      private evenementService: EvenementService
  ) {}

  ngOnInit(): void {
    this.evenementService.listEvenements().subscribe({
      next: (evs) => (this.evenements = evs || []),
      error: () => this.showMsg('Impossible de charger les événements.', 'error')
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/evenement'], { queryParams: { tab: 'participations' } });
  }

  save(): void {
    if (this.evenementId == null) {
      this.showMsg('Veuillez sélectionner un événement.', 'error');
      return;
    }

    const evenementId = Number(this.evenementId);
    const selectedEvenement =
        this.evenements.find((e) => Number(e.id) === evenementId) ?? null;

    this.saving = true;
    const payload = {
      dateInscription: this.dateInscription || new Date().toISOString(),
      statut: this.statut
    };

    this.evenementService
        .createParticipation(evenementId, payload, selectedEvenement)
        .subscribe({
          next: () => {
            this.saving = false;
            this.router.navigate(['/admin/evenement'], { queryParams: { tab: 'participations' } });
          },
          error: (err) => {
            this.saving = false;
            this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
          }
        });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }
}