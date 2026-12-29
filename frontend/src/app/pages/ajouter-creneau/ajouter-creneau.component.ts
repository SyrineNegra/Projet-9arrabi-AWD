import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Creneau, ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-ajouter-creneau',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-creneau.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterCreneauComponent {
  serviceId: number | null = null;
  date = new Date().toISOString().slice(0, 10);
  heureDebut = '09:00';
  heureFin = '10:00';
  disponible = true;

  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(
      private router: Router,
      private reservationService: ReservationService
  ) {}

  cancel(): void {
    this.router.navigate(['/admin/reservation'], { queryParams: { tab: 'creneaux' } });
  }

  save(): void {
    if (!this.serviceId || this.serviceId <= 0) {
      this.showMsg('Veuillez saisir un ID de service valide.', 'error');
      return;
    }

    const serviceId = Number(this.serviceId);
    const payload: Creneau = {
      date: this.date,
      heureDebut: this.heureDebut,
      heureFin: this.heureFin,
      disponible: Boolean(this.disponible),
      serviceId
    };

    this.saving = true;
    this.reservationService.createCreneau(serviceId, payload).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin/reservation'], {
          queryParams: { tab: 'creneaux', serviceId }
        });
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(
            err?.error?.message || err?.error?.error || 'Erreur lors de la création du créneau.',
            'error'
        );
      }
    });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }
}