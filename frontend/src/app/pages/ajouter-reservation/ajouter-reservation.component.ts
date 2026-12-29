import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Creneau, ReservationPayload, ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-ajouter-reservation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-reservation.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterReservationComponent implements OnInit {
  serviceId: number | null = null;
  userId: number | null = null;
  date = new Date().toISOString().slice(0, 10);
  statut = 'EN_ATTENTE';
  description = '';

  creneaux: Creneau[] = [];
  selectedCreneauId: number | null = null;
  loadingCreneaux = false;

  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(
      private router: Router,
      private route: ActivatedRoute,
      private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    const serviceIdParam = this.route.snapshot.queryParamMap.get('serviceId');
    if (serviceIdParam) {
      const parsed = Number(serviceIdParam);
      if (!Number.isNaN(parsed) && parsed > 0) {
        this.serviceId = parsed;
        this.onServiceChange();
      }
    }
  }

  onServiceChange(): void {
    this.selectedCreneauId = null;
    this.creneaux = [];
    if (!this.serviceId || this.serviceId <= 0) return;

    this.loadingCreneaux = true;
    this.reservationService.listCreneauxDisponibles(Number(this.serviceId)).subscribe({
      next: (list) => {
        this.creneaux = list || [];
        this.loadingCreneaux = false;
      },
      error: () => {
        this.loadingCreneaux = false;
        this.showMsg('Impossible de charger les créneaux disponibles.', 'error');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/reservation'], { queryParams: { tab: 'reservations' } });
  }

  save(): void {
    if (!this.serviceId || this.serviceId <= 0) {
      this.showMsg('Veuillez saisir un ID de service valide.', 'error');
      return;
    }
    if (!this.selectedCreneauId) {
      this.showMsg('Veuillez sélectionner un créneau.', 'error');
      return;
    }

    const serviceId = Number(this.serviceId);
    const creneauId = Number(this.selectedCreneauId);
    const selectedCreneau =
        this.creneaux.find((c) => Number(c.id) === creneauId) ?? null;

    const payload: ReservationPayload = {
      date: selectedCreneau?.date || this.date,
      statut: this.statut,
      description: this.description.trim(),
      serviceId,
      userId: Number(this.userId ?? 0),
      creneauId
    };

    this.saving = true;
    this.reservationService.create(serviceId, payload, selectedCreneau).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin/reservation'], {
          queryParams: { tab: 'reservations', serviceId }
        });
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(
            err?.error?.message || err?.error?.error || 'Erreur lors de la création.',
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