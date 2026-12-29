import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Devis, PrestataireStatsDTO, ServicePrestation } from '../../models/prestation.model';
import { PrestationService } from '../../services/prestation.service';

export type PrestationTab = 'services' | 'devis';

@Component({
  selector: 'app-prestation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prestation.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class PrestationComponent implements OnInit {
  activeTab: PrestationTab = 'services';

  services: ServicePrestation[] = [];
  devisList: Devis[] = [];
  stats: PrestataireStatsDTO | null = null;

  loading = true;
  error = '';
  isEmpty = false;
  feedback = '';
  feedbackType: 'success' | 'error' | '' = '';

  // Filtres Services
  searchMotCle = '';
  filterCategorie = '';
  filterPrixMax: number | null = null;
  sortPrix: '' | 'asc' | 'desc' = '';
  onlyMesPrestations = false;

  // Filtres Devis
  devisStatut = '';
  devisCategorie = '';
  devisServiceId: number | null = null;
  devisDirection: 'asc' | 'desc' = 'asc';
  devisDateDebut = '';
  devisDateFin = '';

  constructor(
      private prestationService: PrestationService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const tabParam = this.route.snapshot.queryParamMap.get('tab');
    if (tabParam === 'devis') {
      this.activeTab = 'devis';
    }
    this.loadCountsAndActiveTab();
  }

  setTab(tab: PrestationTab): void {
    if (this.activeTab === tab) return;
    this.activeTab = tab;
    this.feedback = '';
    this.load();
  }

  private loadCountsAndActiveTab(): void {
    this.loading = true;
    this.error = '';

    this.prestationService.list().subscribe({
      next: (items) => {
        this.services = items || [];
        if (this.activeTab === 'services') {
          this.isEmpty = this.services.length === 0;
          this.loading = false;
        }
      },
      error: () => {
        if (this.activeTab === 'services') {
          this.error = 'Impossible de charger les prestations.';
          this.loading = false;
        }
      }
    });

    this.prestationService.listDevis().subscribe({
      next: (items) => {
        this.devisList = items || [];
        if (this.activeTab === 'devis') {
          this.isEmpty = this.devisList.length === 0;
          this.loading = false;
        }
      },
      error: () => {
        if (this.activeTab === 'devis') {
          this.error = 'Impossible de charger les devis.';
          this.loading = false;
        }
      }
    });

    this.prestationService.statsPrestataire().subscribe({
      next: (dto) => (this.stats = dto),
      error: () => (this.stats = null)
    });
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.isEmpty = false;

    if (this.activeTab === 'services') {
      this.applyServiceFilters();
    } else {
      this.applyDevisFilters();
    }
  }

  applyServiceFilters(): void {
    this.loading = true;
    this.error = '';
    const cat = this.filterCategorie.trim();
    const kw = this.searchMotCle.trim();

    let req$ = this.onlyMesPrestations
        ? this.prestationService.mesPrestations()
        : this.prestationService.list();

    if (kw) {
      req$ = this.prestationService.search(kw);
    } else if (cat && this.filterPrixMax != null && this.filterPrixMax > 0) {
      req$ = this.prestationService.byCategorieAndPrixMax(cat, this.filterPrixMax);
    } else if (cat && this.sortPrix === 'asc') {
      req$ = this.prestationService.byCategorieSortedByPrix(cat);
    } else if (cat) {
      req$ = this.prestationService.byCategorie(cat);
    } else if (this.filterPrixMax != null && this.filterPrixMax > 0) {
      req$ = this.prestationService.byPrixMax(this.filterPrixMax);
    } else if (this.sortPrix) {
      req$ = this.prestationService.allSortedByPrix(this.sortPrix);
    }

    req$.subscribe({
      next: (items) => {
        this.services = items || [];
        this.isEmpty = this.services.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de filtrer les prestations.';
        this.loading = false;
      }
    });
  }

  resetServiceFilters(): void {
    this.searchMotCle = '';
    this.filterCategorie = '';
    this.filterPrixMax = null;
    this.sortPrix = '';
    this.onlyMesPrestations = false;
    this.applyServiceFilters();
  }

  applyDevisFilters(): void {
    this.loading = true;
    this.error = '';

    let req$ = this.prestationService.listDevis();

    if (this.devisDateDebut && this.devisDateFin) {
      req$ = this.prestationService.devisBetweenDates(this.devisDateDebut, this.devisDateFin);
    } else if (this.devisServiceId && this.devisStatut) {
      req$ = this.prestationService.devisByServiceAndStatut(this.devisServiceId, this.devisStatut);
    } else if (this.devisServiceId) {
      req$ = this.prestationService.devisByServiceSortedByDate(this.devisServiceId);
    } else if (this.devisStatut || this.devisCategorie.trim()) {
      req$ = this.prestationService.searchDevis({
        statut: this.devisStatut || undefined,
        categorie: this.devisCategorie.trim() || undefined,
        direction: this.devisDirection
      });
    }

    req$.subscribe({
      next: (items) => {
        this.devisList = items || [];
        this.isEmpty = this.devisList.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de filtrer les devis.';
        this.loading = false;
      }
    });
  }

  resetDevisFilters(): void {
    this.devisStatut = '';
    this.devisCategorie = '';
    this.devisServiceId = null;
    this.devisDirection = 'asc';
    this.devisDateDebut = '';
    this.devisDateFin = '';
    this.applyDevisFilters();
  }

  goToAdd(): void {
    const path = this.activeTab === 'services' ? 'ajouter' : 'devis/ajouter';
    this.router.navigate([path], { relativeTo: this.route });
  }

  editService(s: ServicePrestation): void {
    if (s.idServicePrestation == null) return;
    this.router.navigate([s.idServicePrestation, 'modifier'], { relativeTo: this.route });
  }

  reserverService(s: ServicePrestation): void {
    if (s.idServicePrestation == null) return;
    this.router.navigate(['/admin/reservation/ajouter'], {
      queryParams: { serviceId: s.idServicePrestation }
    });
  }

  editDevis(d: Devis): void {
    if (d.idDevis == null) return;
    this.router.navigate(['devis', d.idDevis, 'modifier'], { relativeTo: this.route });
  }
  removeService(s: ServicePrestation): void {
    if (s.idServicePrestation == null || !confirm(`Supprimer "${s.nom}" ?`)) return;
    this.prestationService.delete(s.idServicePrestation).subscribe({
      next: () => {
        this.services = this.services.filter((x) => x.idServicePrestation !== s.idServicePrestation);
        this.isEmpty = this.services.length === 0;
        this.setFeedback('Prestation supprimée.', 'success');
      },
      error: () => this.setFeedback('Suppression impossible.', 'error')
    });
  }

  accepterDevis(d: Devis): void {
    if (d.idDevis == null) return;
    this.prestationService.accepterDevis(d.idDevis).subscribe({
      next: () => {
        this.setFeedback(`Devis #${d.idDevis} accepté.`, 'success');
        this.loadCountsAndActiveTab();
      },
      error: () => this.setFeedback('Acceptation impossible.', 'error')
    });
  }

  refuserDevis(d: Devis): void {
    if (d.idDevis == null) return;
    this.prestationService.refuserDevis(d.idDevis).subscribe({
      next: () => {
        this.setFeedback(`Devis #${d.idDevis} refusé.`, 'success');
        this.loadCountsAndActiveTab();
      },
      error: () => this.setFeedback('Refus impossible.', 'error')
    });
  }

  annulerDevis(d: Devis): void {
    if (d.idDevis == null) return;
    this.prestationService.annulerDevis(d.idDevis).subscribe({
      next: () => {
        this.setFeedback(`Devis #${d.idDevis} annulé.`, 'success');
        this.loadCountsAndActiveTab();
      },
      error: () => this.setFeedback('Annulation impossible.', 'error')
    });
  }

  removeDevis(d: Devis): void {
    if (d.idDevis == null || !confirm(`Supprimer le devis #${d.idDevis} ?`)) return;
    this.prestationService.deleteDevis(d.idDevis).subscribe({
      next: () => {
        this.devisList = this.devisList.filter((x) => x.idDevis !== d.idDevis);
        this.isEmpty = this.devisList.length === 0;
        this.setFeedback('Devis supprimé.', 'success');
      },
      error: () => this.setFeedback('Suppression impossible.', 'error')
    });
  }

  private setFeedback(msg: string, type: 'success' | 'error'): void {
    this.feedback = msg;
    this.feedbackType = type;
  }
}