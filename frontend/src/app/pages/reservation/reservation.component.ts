import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Reservation } from '../../models/reservation.model';
import { Creneau, ReservationService } from '../../services/reservation.service';

type ReservationTab = 'reservations' | 'creneaux';

@Component({
  selector: 'app-reservation',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reservation.component.html',
  styleUrls: ['../../shared/tablestyle.css', './reservation.component.css']
})
export class ReservationComponent implements OnInit {
  activeTab: ReservationTab = 'reservations';

  serviceFilterId: number | null = null;
  onlyDisponibles = false;

  reservations: Reservation[] = [];
  creneaux: Creneau[] = [];

  loadingReservations = false;
  loadingCreneaux = false;
  message = '';
  messageType: 'success' | 'error' | '' = '';
  selectedReservation: Reservation | null = null;

  get countEnAttente(): number {
    return this.reservations.filter((r) => r.statut === 'EN_ATTENTE').length;
  }

  get countConfirmees(): number {
    return this.reservations.filter((r) => r.statut === 'CONFIRMEE' || r.statut === 'CONFIRMÉE').length;
  }

  get countAnnulees(): number {
    return this.reservations.filter((r) => r.statut === 'ANNULEE' || r.statut === 'ANNULÉE').length;
  }

  get countCreneauxDisponibles(): number {
    return this.creneaux.filter((c) => c.disponible).length;
  }

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab');
      this.activeTab = tab === 'creneaux' ? 'creneaux' : 'reservations';

      const svcParam = params.get('serviceId');
      this.serviceFilterId = svcParam ? Number(svcParam) : null;

      this.loadReservations();
      if (this.serviceFilterId != null && this.serviceFilterId > 0) {
        this.loadCreneaux();
      }
    });
  }

  switchTab(tab: ReservationTab): void {
    if (this.activeTab === tab) return;
    this.activeTab = tab;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        tab,
        serviceId: this.serviceFilterId ?? null
      },
      queryParamsHandling: 'merge'
    });
    this.loadCurrentTab();
  }

  hasCreneauDetails(creneau: Reservation['creneau']): creneau is Creneau {
    return !!creneau && 'heureDebut' in creneau && 'heureFin' in creneau;
  }

  loadCurrentTab(): void {
    if (this.activeTab === 'creneaux') {
      this.loadCreneaux();
    } else {
      this.loadReservations();
    }
  }

  loadReservations(): void {
    this.loadingReservations = true;
    const req$ =
        this.serviceFilterId != null && this.serviceFilterId > 0
            ? this.reservationService.listByService(this.serviceFilterId)
            : this.reservationService.list();

    req$.subscribe({
      next: (items) => {
        this.reservations = items || [];
        this.loadingReservations = false;
      },
      error: () => {
        this.loadingReservations = false;
        this.showMsg('Impossible de charger les réservations.', 'error');
      }
    });
  }

  loadCreneaux(): void {
    if (this.serviceFilterId == null || this.serviceFilterId <= 0) {
      this.creneaux = [];
      return;
    }

    this.loadingCreneaux = true;
    const req$ = this.onlyDisponibles
        ? this.reservationService.listCreneauxDisponibles(this.serviceFilterId)
        : this.reservationService.listCreneauxByService(this.serviceFilterId);

    req$.subscribe({
      next: (items) => {
        this.creneaux = items || [];
        this.loadingCreneaux = false;
      },
      error: () => {
        this.loadingCreneaux = false;
        this.showMsg('Impossible de charger les créneaux.', 'error');
      }
    });
  }

  openReservationDetails(r: Reservation): void {
    this.selectedReservation = r;
  }

  closeReservationDetails(): void {
    this.selectedReservation = null;
  }

  parseReservationInfo(description?: string): { client: string; adresse: string; telephone: string; raw: string } {
    const text = (description || '').trim();
    const clientMatch = text.match(/Client:\s*([^|]+)/i);
    const adresseMatch = text.match(/Adresse:\s*([^|]+)/i);
    const telMatch = text.match(/T[eé]l:\s*([^|]+)/i);
    return {
      client: clientMatch ? clientMatch[1].trim() : '',
      adresse: adresseMatch ? adresseMatch[1].trim() : '',
      telephone: telMatch ? telMatch[1].trim() : '',
      raw: text
    };
  }

  accepterSelected(): void {
    if (!this.selectedReservation) return;
    const target = this.selectedReservation;
    this.closeReservationDetails();
    this.confirmer(target);
  }

  refuserSelected(): void {
    if (!this.selectedReservation) return;
    const target = this.selectedReservation;
    this.closeReservationDetails();
    this.annuler(target);
  }

  confirmer(r: Reservation): void {
    if (!r.id) return;
    this.reservationService.confirmer(Number(r.serviceId), Number(r.id)).subscribe({
      next: () => {
        this.showMsg('Réservation confirmée.', 'success');
        this.loadReservations();
      },
      error: () => this.showMsg('Erreur lors de la confirmation.', 'error')
    });
  }

  annuler(r: Reservation): void {
    if (!r.id) return;
    this.reservationService.annuler(Number(r.serviceId), Number(r.id)).subscribe({
      next: () => {
        this.showMsg('Réservation annulée.', 'success');
        this.loadReservations();
      },
      error: () => this.showMsg("Erreur lors de l'annulation.", 'error')
    });
  }

  supprimerReservation(r: Reservation): void {
    if (!r.id || !confirm(`Supprimer la réservation #${r.id} ?`)) return;
    this.reservationService.delete(Number(r.serviceId), Number(r.id)).subscribe({
      next: () => {
        this.showMsg('Réservation supprimée.', 'success');
        this.loadReservations();
      },
      error: () => this.showMsg('Erreur lors de la suppression.', 'error')
    });
  }

  verifierDisponibilite(c: Creneau): void {
    if (!c.id) return;
    this.reservationService.verifierDisponibiliteCreneau(Number(c.id)).subscribe({
      next: (res) => {
        c.disponible = Boolean(res.disponible);
        this.showMsg(
            `Créneau #${c.id} : ${res.disponible ? 'Disponible' : 'Indisponible'}.`,
            'success'
        );
      },
      error: () => this.showMsg('Vérification impossible.', 'error')
    });
  }

  supprimerCreneau(c: Creneau): void {
    if (!c.id || !confirm(`Supprimer le créneau #${c.id} ?`)) return;
    this.reservationService.deleteCreneau(Number(c.id)).subscribe({
      next: () => {
        this.showMsg('Créneau supprimé.', 'success');
        this.loadCreneaux();
      },
      error: () => this.showMsg('Erreur lors de la suppression du créneau.', 'error')
    });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
  }
}