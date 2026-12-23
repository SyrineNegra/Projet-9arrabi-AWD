import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Reservation } from '../../models/reservation.model';
import { ReservationService } from '../../services/reservation.service';

interface ReservationForm {
  date: Date;
  statut: string;
  description: string;
  serviceId: number;
  userId: string | number;
}

@Component({
  selector: 'app-reservation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reservation.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class ReservationComponent implements OnInit {
  reservations: Reservation[] = [];
  loading = true;
  error = '';
  isEmpty = false;

  form: ReservationForm = this.emptyForm();
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(private reservationService: ReservationService) {}

  ngOnInit(): void {
    this.load();
  }

  private emptyForm(): ReservationForm {
    return {
      date: new Date(),
      statut: '',
      description: '',
      serviceId: 0,
      userId: ''
    };
  }

  load(serviceId?: number): void {
    this.loading = true;
    this.error = '';
    const req$ = serviceId != null
        ? this.reservationService.listByService(serviceId)
        : this.reservationService.list();

    req$.subscribe({
      next: (data) => {
        this.reservations = data || [];
        this.isEmpty = this.reservations.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les réservations.';
        this.loading = false;
      }
    });
  }

  edit(r: Reservation): void {
    this.editingId = r.id;
    this.form = {
      date: new Date(r.date),
      statut: String(r.statut ?? ''),
      description: r.description,
      serviceId: r.serviceId,
      userId: r.userId
    };
    this.formMsg = '';
    this.formMsgType = '';
  }

  resetForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.formMsg = '';
    this.formMsgType = '';
  }

  save(): void {
    if (!this.form.statut.trim()) {
      this.showMsg('Le statut est requis.', 'error');
      return;
    }

    const serviceId = Number(this.form.serviceId);
    if (!serviceId) {
      this.showMsg('Le service est requis.', 'error');
      return;
    }

    const payload: Omit<Reservation, 'id'> = {
      date: new Date(this.form.date),
      statut: this.form.statut.trim(),
      description: this.form.description.trim(),
      serviceId,
      userId: typeof this.form.userId === 'number' ? this.form.userId : this.form.userId.trim()
    };

    this.saving = true;
    const req$ = this.editingId != null
        ? this.reservationService.update(serviceId, this.editingId, payload as Reservation)
        : this.reservationService.create(serviceId, payload as Reservation);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.showMsg(this.editingId != null ? 'Réservation modifiée.' : 'Réservation ajoutée.', 'success');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  confirmReservation(r: Reservation): void {
    this.reservationService.confirmer(r.serviceId, r.id).subscribe({
      next: () => this.load(),
      error: () => alert('Confirmation impossible.')
    });
  }

  cancelReservation(r: Reservation): void {
    this.reservationService.annuler(r.serviceId, r.id).subscribe({
      next: () => this.load(),
      error: () => alert('Annulation impossible.')
    });
  }

  remove(r: Reservation): void {
    if (!confirm(`Supprimer la réservation #${r.id} ?`)) return;
    this.reservationService.delete(r.serviceId, r.id).subscribe({
      next: () => {
        if (this.editingId === r.id) this.resetForm();
        this.load();
      },
      error: () => alert('Suppression impossible.')
    });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }
}