import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PrestationService } from '../../../services/prestation.service';
import { Creneau, ReservationPayload, ReservationService } from '../../../services/reservation.service';
import { Devis, PrestataireStatsDTO, ServicePrestation, StatutDevis } from '../../../models/prestation.model';
import { AuthService } from '../../../services/auth.service';

export type FrontPrestationTab = 'all' | 'mine' | 'devis-recus' | 'mes-devis';

@Component({
  selector: 'app-prestation-front',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './prestation-front.component.html',
  styleUrl: './prestation-front.component.css'
})
export class PrestationFrontComponent implements OnInit {
  activeTab: FrontPrestationTab = 'all';

  services: ServicePrestation[] = [];
  allCategories: string[] = [];
  myServices: ServicePrestation[] = [];
  devisRecus: Devis[] = [];
  mesDevisList: Devis[] = [];
  stats: PrestataireStatsDTO | null = null;

  devisStatutFilter = '';
  devisSortPrix: '' | 'asc' | 'desc' = '';

  loading = true;
  error = '';
  feedback = '';
  feedbackType: 'success' | 'error' | '' = '';

  query = '';
  categorie = '';
  prixMax: number | null = null;
  sortPrix: '' | 'asc' | 'desc' = '';
  selectedId: number | null = null;

  // Formulaire de demande de devis (Client)
  devisTarget: ServicePrestation | null = null;
  devisForm: Devis = {
    prixPropose: 0,
    dureeEstimee: '',
    description: '',
    condition: '',
    clientTelephone: ''
  };
  devisSaving = false;
  devisFormError = '';

  // Formulaire de réservation (Client)
  reservationTarget: ServicePrestation | null = null;
  availableCreneaux: Creneau[] = [];
  selectedCreneauId: number | null = null;
  reservationForm = {
    nom: '',
    prenom: '',
    tel: '',
    lieu: '',
    date: new Date().toISOString().slice(0, 10)
  };
  reservationSaving = false;
  reservationFormError = '';
  verificationAction: 'confirm' | 'cancel' | null = null;

  constructor(
      private prestationService: PrestationService,
      private reservationService: ReservationService,
      private router: Router,
      public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.load();
    if (this.auth.isLoggedIn && (this.auth.isPrestataire || this.auth.isAdmin)) {
      this.loadPrestataireData();
    } else if (this.auth.isLoggedIn) {
      this.loadMesDevis();
    }
  }

  setTab(tab: FrontPrestationTab): void {
    this.activeTab = tab;
    this.feedback = '';
    this.error = '';

    if (tab === 'all') {
      this.load();
    } else if (tab === 'mine') {
      this.loadMyServices();
    } else if (tab === 'devis-recus') {
      this.loadPrestataireData();
    } else if (tab === 'mes-devis') {
      this.loadMesDevis();
    }
  }

  get categories(): string[] {
    if (this.allCategories.length > 0 && this.activeTab === 'all') {
      return this.allCategories;
    }
    const source = this.activeTab === 'mine' ? this.myServices : this.services;
    const set = new Set(
        source
            .map((s) => (s.categorie || '').trim())
            .filter((c) => c.length > 0)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }

  get filteredDevisRecus(): Devis[] {
    const statut = this.devisStatutFilter.trim().toUpperCase();
    const list = this.devisRecus.filter(
        (d) => !statut || (d.statut || '').toUpperCase() === statut
    );
    if (this.devisSortPrix === 'asc') {
      return [...list].sort((a, b) => Number(a.prixPropose) - Number(b.prixPropose));
    }
    if (this.devisSortPrix === 'desc') {
      return [...list].sort((a, b) => Number(b.prixPropose) - Number(a.prixPropose));
    }
    return list;
  }

  get filtered(): ServicePrestation[] {
    const source = this.activeTab === 'mine' ? this.myServices : this.services;
    const q = this.query.trim().toLowerCase();
    const cat = this.categorie.trim().toLowerCase();
    const max = this.prixMax != null && this.prixMax > 0 ? this.prixMax : null;

    const list = source.filter((s) => {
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

  isOwner(s: ServicePrestation): boolean {
    if (!this.auth.isLoggedIn) return false;
    if (this.auth.isAdmin) return true;
    const owner = (s.prestataireUsername || '').trim().toLowerCase();
    if (!owner) return false;
    const currentUsername = (this.auth.username || '').trim().toLowerCase();
    const currentEmail = (this.auth.currentUser?.email || '').trim().toLowerCase();
    const currentId = (this.auth.currentUser?.id || '').trim().toLowerCase();
    return owner === currentUsername || owner === currentEmail || owner === currentId;
  }

  load(): void {
    this.loading = true;
    this.error = '';

    this.prestationService.list().subscribe({
      next: (data) => {
        this.services = data || [];
        const set = new Set(
            this.services
                .map((s) => (s.categorie || '').trim())
                .filter((c) => c.length > 0)
        );
        this.allCategories = Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les prestations.';
        this.loading = false;
      }
    });
  }

  loadMyServices(): void {
    this.loading = true;
    this.error = '';

    this.prestationService.mesPrestations().subscribe({
      next: (data) => {
        this.myServices = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger vos prestations.';
        this.loading = false;
      }
    });
  }

  loadPrestataireData(): void {
    this.loading = true;
    this.error = '';

    this.prestationService.mesDevisPrestataire().subscribe({
      next: (data) => {
        this.devisRecus = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les devis reçus.';
        this.loading = false;
      }
    });

    this.prestationService.statsPrestataire().subscribe({
      next: (dto) => (this.stats = dto),
      error: () => (this.stats = null)
    });
  }

  loadMesDevis(): void {
    this.loading = true;
    this.error = '';

    this.prestationService.mesDevis().subscribe({
      next: (data) => {
        this.mesDevisList = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger vos devis.';
        this.loading = false;
      }
    });
  }

  applyServerFilters(): void {
    if (this.activeTab === 'mine') {
      this.loadMyServices();
      return;
    }

    this.loading = true;
    this.error = '';

    const q = this.query.trim();
    const cat = this.categorie.trim();
    const max = this.prixMax != null && this.prixMax >= 0 ? this.prixMax : null;

    let req$ = this.prestationService.list();

    if (!q) {
      if (cat && max != null) {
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
    if (this.activeTab === 'mine') {
      this.loadMyServices();
    } else {
      this.load();
    }
  }

  select(s: ServicePrestation): void {
    this.selectedId = s.idServicePrestation ?? null;
  }

  deleteService(s: ServicePrestation, event: Event): void {
    event.stopPropagation();
    const id = s.idServicePrestation;
    if (id == null) return;
    if (!confirm(`Supprimer la prestation "${s.nom}" ?`)) return;

    this.prestationService.delete(id).subscribe({
      next: () => {
        this.showFeedback(`Prestation "${s.nom}" supprimée.`, 'success');
        this.load();
        if (this.auth.isPrestataire || this.auth.isAdmin) {
          this.loadMyServices();
          this.loadPrestataireData();
        }
      },
      error: (err) => {
        this.showFeedback(err?.error?.message || 'Erreur lors de la suppression.', 'error');
      }
    });
  }

  // --- Client : postuler un devis sur une prestation ---
  openDevisForm(s: ServicePrestation, event: Event): void {
    event.stopPropagation();
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/login']);
      return;
    }
    this.reservationTarget = null;
    this.reservationFormError = '';
    this.devisTarget = s;
    this.devisFormError = '';
    this.devisForm = {
      prixPropose: s.prix ?? 0,
      dureeEstimee: '',
      description: '',
      condition: '',
      clientTelephone: ''
    };
  }

  closeDevisForm(): void {
    this.devisTarget = null;
    this.devisFormError = '';
  }

  // --- Client : réserver une prestation ---
  openReservationForm(s: ServicePrestation, event: Event): void {
    event.stopPropagation();
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/login']);
      return;
    }
    const serviceId = s.idServicePrestation;
    if (serviceId == null) return;

    this.devisTarget = null;
    this.devisFormError = '';
    this.reservationTarget = s;
    this.reservationFormError = '';
    this.verificationAction = null;
    this.selectedCreneauId = null;
    this.availableCreneaux = [];

    const fullName = (this.auth.currentUser?.name || '').trim();
    const parts = fullName ? fullName.split(/\s+/) : [];
    this.reservationForm = {
      nom: parts.length > 1 ? parts.slice(1).join(' ') : '',
      prenom: parts.length > 0 ? parts[0] : '',
      tel: '',
      lieu: '',
      date: new Date().toISOString().slice(0, 10)
    };

    this.reservationService.listCreneauxDisponibles(serviceId).subscribe({
      next: (list) => {
        this.availableCreneaux = list || [];
        if (this.availableCreneaux.length > 0 && this.availableCreneaux[0].id != null) {
          this.selectedCreneauId = Number(this.availableCreneaux[0].id);
          this.reservationForm.date = this.availableCreneaux[0].date || this.reservationForm.date;
        }
      },
      error: () => {
        this.availableCreneaux = [];
      }
    });
  }

  closeReservationForm(): void {
    this.reservationTarget = null;
    this.reservationFormError = '';
    this.verificationAction = null;
    this.availableCreneaux = [];
    this.selectedCreneauId = null;
  }

  requestVerification(action: 'confirm' | 'cancel'): void {
    this.reservationFormError = '';
    if (action === 'confirm') {
      const nom = this.reservationForm.nom.trim();
      const prenom = this.reservationForm.prenom.trim();
      const tel = this.reservationForm.tel.trim();
      const lieu = this.reservationForm.lieu.trim();
      if (!nom || !prenom || !tel || !lieu) {
        this.reservationFormError = 'Veuillez remplir tous les champs (Nom, Prénom, Téléphone, Lieu).';
        return;
      }
    }
    this.verificationAction = action;
  }

  closeVerification(): void {
    if (this.reservationSaving) return;
    this.verificationAction = null;
  }

  confirmVerification(): void {
    if (this.verificationAction === 'cancel') {
      this.closeReservationForm();
      return;
    }
    if (this.verificationAction === 'confirm') {
      this.submitReservation();
    }
  }

  submitReservation(): void {
    const serviceId = this.reservationTarget?.idServicePrestation;
    if (serviceId == null) return;
    this.reservationFormError = '';

    const nom = this.reservationForm.nom.trim();
    const prenom = this.reservationForm.prenom.trim();
    const tel = this.reservationForm.tel.trim();
    const lieu = this.reservationForm.lieu.trim();

    const selectedCreneau =
        this.selectedCreneauId != null
            ? this.availableCreneaux.find((c) => Number(c.id) === Number(this.selectedCreneauId)) ?? null
            : null;

    const date = selectedCreneau?.date || this.reservationForm.date || new Date().toISOString().slice(0, 10);
    const description = `Client: ${prenom} ${nom} | Adresse: ${lieu} | Tél: ${tel}`;

    const payload: ReservationPayload = {
      date,
      statut: 'EN_ATTENTE',
      description,
      serviceId: Number(serviceId),
      userId: 0,
      ...(selectedCreneau?.id != null ? { creneauId: Number(selectedCreneau.id) } : {})
    };

    this.reservationSaving = true;
    this.reservationService.create(Number(serviceId), payload, selectedCreneau).subscribe({
      next: () => {
        const serviceNom = this.reservationTarget?.nom || 'la prestation';
        this.reservationSaving = false;
        this.closeReservationForm();
        this.showFeedback(`Votre réservation pour "${serviceNom}" a été enregistrée avec succès.`, 'success');
      },
      error: (err) => {
        this.reservationSaving = false;
        this.verificationAction = null;
        this.reservationFormError =
            err?.error?.message || err?.error?.error || 'Erreur lors de la création de la réservation.';
      }
    });
  }

  submitDevis(): void {
    if (!this.devisTarget?.idServicePrestation) return;
    this.devisFormError = '';

    const prix = Number(this.devisForm.prixPropose);
    if (!Number.isFinite(prix) || prix <= 0) {
      this.devisFormError = 'Veuillez saisir un prix proposé supérieur à 0.';
      return;
    }

    this.devisSaving = true;
    const payload: Devis = {
      prixPropose: prix,
      dureeEstimee: (this.devisForm.dureeEstimee || '').trim(),
      description: (this.devisForm.description || '').trim(),
      condition: (this.devisForm.condition || '').trim(),
      clientNom: this.auth.currentUser?.name || '',
      clientTelephone: (this.devisForm.clientTelephone || '').trim()
    };

    this.prestationService.createDevis(payload, this.devisTarget.idServicePrestation).subscribe({
      next: () => {
        const nom = this.devisTarget?.nom || 'la prestation';
        this.devisSaving = false;
        this.devisTarget = null;
        this.showFeedback(`Votre devis pour "${nom}" a été envoyé avec succès.`, 'success');
        this.loadMesDevis();
      },
      error: (err) => {
        this.devisSaving = false;
        this.devisFormError = err?.error?.message || "Erreur lors de l'envoi du devis.";
      }
    });
  }

  // --- Prestataire : accepter / refuser un devis ---
  accepterDevis(d: Devis): void {
    if (!d.idDevis) return;
    this.prestationService.accepterDevis(d.idDevis).subscribe({
      next: () => {
        this.showFeedback(`Devis #${d.idDevis} accepté.`, 'success');
        this.loadPrestataireData();
      },
      error: (err) => {
        this.showFeedback(err?.error?.message || "Impossible d'accepter ce devis.", 'error');
      }
    });
  }

  refuserDevis(d: Devis): void {
    if (!d.idDevis) return;
    this.prestationService.refuserDevis(d.idDevis).subscribe({
      next: () => {
        this.showFeedback(`Devis #${d.idDevis} refusé.`, 'success');
        this.loadPrestataireData();
      },
      error: (err) => {
        this.showFeedback(err?.error?.message || 'Impossible de refuser ce devis.', 'error');
      }
    });
  }

  annulerDevis(d: Devis): void {
    if (!d.idDevis) return;
    this.prestationService.annulerDevis(d.idDevis).subscribe({
      next: () => {
        this.showFeedback(`Devis #${d.idDevis} annulé.`, 'success');
        this.loadMesDevis();
      },
      error: (err) => {
        this.showFeedback(err?.error?.message || "Impossible d'annuler ce devis.", 'error');
      }
    });
  }

  statutBadgeClass(statut?: StatutDevis): string {
    switch ((statut || '').toUpperCase()) {
      case 'ACCEPTE':
        return 'text-bg-success';
      case 'REFUSE':
        return 'text-bg-danger';
      case 'ANNULE':
        return 'text-bg-secondary';
      default:
        return 'text-bg-warning';
    }
  }

  private showFeedback(message: string, type: 'success' | 'error'): void {
    this.feedback = message;
    this.feedbackType = type;
  }
}