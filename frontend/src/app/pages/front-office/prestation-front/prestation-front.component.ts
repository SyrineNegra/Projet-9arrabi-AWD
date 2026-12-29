import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrestationService } from '../../../services/prestation.service';
import { ServicePrestation } from '../../../models/prestation.model';
import { ReservationPayload, ReservationService } from '../../../services/reservation.service';

@Component({
  selector: 'app-prestation-front',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prestation-front.component.html',
  styleUrl: './prestation-front.component.css'
})
export class PrestationFrontComponent implements OnInit {
  services: ServicePrestation[] = [];
  loading = true;
  error = '';

  query = '';
  categorie = '';
  prixMax: number | null = null;
  sortPrix: '' | 'asc' | 'desc' = '';
  selectedId: number | null = null;

  // Modal Réservation
  showReserveModal = false;
  selectedServiceToReserve: ServicePrestation | null = null;
  reserveSaving = false;
  reserveError = '';
  reserveForm = {
    nom: '',
    prenom: '',
    adresse: '',
    telephone: ''
  };

  // Petite fenêtre de notification
  showNotifModal = false;
  notifTitle = '';
  notifMessage = '';
  notifType: 'success' | 'warning' | 'danger' = 'success';

  constructor(
      private prestationService: PrestationService,
      private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get categories(): string[] {
    const set = new Set(
        this.services
            .map((s) => (s.categorie || '').trim())
            .filter((c) => c.length > 0)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }

  get filtered(): ServicePrestation[] {
    const q = this.query.trim().toLowerCase();
    const cat = this.categorie.trim().toLowerCase();
    const max = this.prixMax != null && this.prixMax > 0 ? this.prixMax : null;

    const list = this.services.filter((s) => {
      const matchQuery =
          !q ||
          (s.nom || '').toLowerCase().includes(q) ||
          (s.description || '').toLowerCase().includes(q) ||
          (s.categorie || '').toLowerCase().includes(q) ||
          (s.prestataireNom || '').toLowerCase().includes(q);

      const matchCat = !cat || (s.categorie || '').toLowerCase() === cat;
      const matchPrix = max == null || Number(s.prix) <= max;
      return matchQuery && matchCat && matchPrix;
    });

    if (this.sortPrix === 'asc') {
      return [...list].sort((a, b) => Number(a.prix) - Number(b.prix));
    }
    if (this.sortPrix === 'desc') {
      return [...list].sort((a, b) => Number(b.prix) - Number(a.prix));
    }
    return list;
  }

  load(): void {
    this.loading = true;
    this.error = '';

    this.prestationService.list().subscribe({
      next: (data) => {
        this.services = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les prestations.';
        this.loading = false;
      }
    });
  }

  applyServerFilters(): void {
    this.loading = true;
    this.error = '';

    const q = this.query.trim();
    const cat = this.categorie.trim();
    const max = this.prixMax != null && this.prixMax > 0 ? this.prixMax : null;

    let req$ = this.prestationService.list();

    if (q) {
      req$ = this.prestationService.search(q);
    } else if (cat && max != null) {
      req$ = this.prestationService.byCategorieAndPrixMax(cat, max);
    } else if (cat && this.sortPrix === 'asc') {
      req$ = this.prestationService.byCategorieSortedByPrix(cat);
    } else if (cat) {
      req$ = this.prestationService.byCategorie(cat);
    } else if (max != null) {
      req$ = this.prestationService.byPrixMax(max);
    } else if (this.sortPrix) {
      req$ = this.prestationService.allSortedByPrix(this.sortPrix);
    }

    req$.subscribe({
      next: (data) => {
        this.services = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de filtrer les prestations.';
        this.loading = false;
      }
    });
  }

  resetFilters(): void {
    this.query = '';
    this.categorie = '';
    this.prixMax = null;
    this.sortPrix = '';
    this.selectedId = null;
    this.load();
  }

  select(s: ServicePrestation): void {
    this.selectedId = s.idServicePrestation ?? null;
  }

  getInitials(name?: string | null): string {
    const clean = (name || '').trim();
    if (!clean) return 'P';
    const parts = clean.split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'P';
  }

  reserveService(s: ServicePrestation, event?: Event): void {
    event?.stopPropagation();
    if (s.idServicePrestation == null) return;
    this.selectedServiceToReserve = s;
    this.reserveForm = { nom: '', prenom: '', adresse: '', telephone: '' };
    this.reserveError = '';
    this.reserveSaving = false;
    this.showReserveModal = true;
  }

  cancelReserve(): void {
    this.showReserveModal = false;
    this.selectedServiceToReserve = null;
    this.reserveError = '';
    this.openNotif('Annulation', 'Réservation annulée.', 'warning');
  }

  confirmReserve(): void {
    if (!this.selectedServiceToReserve?.idServicePrestation) return;

    const nom = this.reserveForm.nom.trim();
    const prenom = this.reserveForm.prenom.trim();
    const adresse = this.reserveForm.adresse.trim();
    const telephone = this.reserveForm.telephone.trim();

    if (!nom || !prenom || !adresse || !telephone) {
      this.reserveError = 'Veuillez remplir tous les champs (nom, prénom, adresse, téléphone).';
      return;
    }

    const serviceId = this.selectedServiceToReserve.idServicePrestation;
    const serviceNom = this.selectedServiceToReserve.nom;
    const payload: ReservationPayload = {
      date: new Date().toISOString().slice(0, 10),
      statut: 'EN_ATTENTE',
      description: `Client: ${prenom} ${nom} | Adresse: ${adresse} | Tél: ${telephone}`,
      serviceId,
      userId: 0
    };

    this.reserveSaving = true;
    this.reserveError = '';
    this.reservationService.create(serviceId, payload).subscribe({
      next: () => {
        this.reserveSaving = false;
        this.showReserveModal = false;
        this.selectedServiceToReserve = null;
        this.openNotif('Confirmation', `Réservation confirmée pour "${serviceNom}" !`, 'success');
      },
      error: (err) => {
        this.reserveSaving = false;
        const msg =
            err?.error?.message || err?.error?.error || 'Erreur lors de la confirmation de la réservation.';
        this.reserveError = msg;
        this.openNotif('Erreur', msg, 'danger');
      }
    });
  }

  openNotif(title: string, message: string, type: 'success' | 'warning' | 'danger' = 'success'): void {
    this.notifTitle = title;
    this.notifMessage = message;
    this.notifType = type;
    this.showNotifModal = true;
  }

  closeNotif(): void {
    this.showNotifModal = false;
    this.notifTitle = '';
    this.notifMessage = '';
  }
}