import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { PrestationService } from './services/prestation.service';
import { ServicePrestation } from './models/service-prestation.model';
import { Devis, StatutDevis } from './models/devis.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  title = '9arrabi - Prestation';

  // Onglet principal sélectionné (comme dans la navbar de l'image)
  activeNav: 'services' | 'mes-prestations' | 'proposer' | 'devis' | 'dashboard' = 'services';

  // Données
  services: ServicePrestation[] = [];
  devisList: Devis[] = [];
  loading = false;
  isSubmitting = false;

  // Filtres Catalogue
  searchKeyword = '';
  filterCategorie = '';
  filterPrixMax: number | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';

  // Filtre Devis (Tous, EN_ATTENTE, ACCEPTE, REFUSE, ANNULE)
  selectedDevisStatut = 'TOUS';
  selectedServiceFilter: ServicePrestation | null = null;

  // Modale Demande de Devis (Client)
  showDevisModal = false;
  selectedServiceForDevis: ServicePrestation | null = null;
  newDevis: Devis = {
    description: '',
    prixPropose: 30,
    condition: '',
    date: new Date().toISOString().substring(0, 10),
    dureeEstimee: ''
  };

  // Formulaire Proposer / Modifier un Service
  isEditMode = false;
  newService: ServicePrestation = {
    nom: '',
    description: '',
    prix: 50,
    duree: 2,
    categorie: ''
  };

  // Statistiques & Chiffre d'Affaires
  selectedServiceForStats: number | null = null;
  chiffreAffaires: number | null = null;
  countEnAttente = 0;
  countAccepte = 0;
  countAnnule = 0;

  // Notifications
  toastMessage: string | null = null;
  toastType: 'success' | 'danger' = 'success';

  categories: string[] = ['Plomberie', 'Peinture', 'Bricolage', 'Électricité', 'Jardinage', 'Ménage', 'Cours'];

  constructor(
    private prestationService: PrestationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAllServices();
    this.loadAllDevis();
  }

  // ==================== Services ====================

  loadAllServices(): void {
    this.loading = true;
    this.prestationService.getAllServices().subscribe({
      next: (data) => {
        this.services = data;
        this.loading = false;
        if (this.services.length > 0 && !this.selectedServiceForStats) {
          this.selectedServiceForStats = this.services[0].idServicePrestation ?? null;
          this.loadStats();
        }
      },
      error: () => {
        this.showToast('Erreur lors du chargement des services', 'danger');
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    if (!this.searchKeyword.trim()) {
      this.loadAllServices();
      return;
    }
    this.loading = true;
    this.prestationService.searchServices(this.searchKeyword.trim()).subscribe({
      next: (data) => {
        this.services = data;
        this.loading = false;
      },
      error: () => {
        this.showToast('Erreur de recherche', 'danger');
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    if (this.filterCategorie && this.filterPrixMax) {
      this.loading = true;
      this.prestationService.filterServices(this.filterCategorie, this.filterPrixMax).subscribe({
        next: (data) => {
          this.services = data;
          this.loading = false;
        },
        error: () => {
          this.showToast('Erreur de filtre', 'danger');
          this.loading = false;
        }
      });
    } else if (this.filterCategorie) {
      this.loading = true;
      this.prestationService.getServicesByCategorie(this.filterCategorie).subscribe({
        next: (data) => {
          this.services = data;
          this.loading = false;
        },
        error: () => {
          this.showToast('Erreur de filtre par catégorie', 'danger');
          this.loading = false;
        }
      });
    } else if (this.filterPrixMax) {
      this.loading = true;
      this.prestationService.getServicesByPrixMax(this.filterPrixMax).subscribe({
        next: (data) => {
          this.services = data;
          this.loading = false;
        },
        error: () => {
          this.showToast('Erreur de filtre par prix', 'danger');
          this.loading = false;
        }
      });
    } else {
      this.loadAllServices();
    }
  }

  toggleSort(): void {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.loading = true;
    this.prestationService.getServicesSortedByPrix(this.sortDirection).subscribe({
      next: (data) => {
        this.services = data;
        this.loading = false;
      },
      error: () => {
        this.showToast('Erreur lors du tri', 'danger');
        this.loading = false;
      }
    });
  }

  resetFilters(): void {
    this.searchKeyword = '';
    this.filterCategorie = '';
    this.filterPrixMax = null;
    this.loadAllServices();
  }

  // Ouvrir en mode création (formulaire vide)
  openNewService(): void {
    this.isEditMode = false;
    this.newService = {
      nom: '',
      description: '',
      prix: 50,
      duree: 2,
      categorie: ''
    };
    this.activeNav = 'proposer';
  }

  // Ouvrir en mode modification (récupère et pré-remplit les informations)
  editService(service: ServicePrestation): void {
    this.isEditMode = true;
    this.newService = { ...service };
    this.activeNav = 'proposer';
  }

  // Création ou Modification Service
  saveService(): void {
    if (this.isSubmitting) return;
    if (!this.newService.nom || !this.newService.categorie || !this.newService.description) {
      this.showToast('Veuillez remplir tous les champs obligatoires (*)', 'danger');
      return;
    }

    this.isSubmitting = true;

    if (this.isEditMode && this.newService.idServicePrestation) {
      // Modification (PUT /service-prestation/modify-service-prestation)
      this.prestationService
        .modifyService(this.newService)
        .pipe(
          finalize(() => {
            this.isSubmitting = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: () => {
            this.showToast('Prestation mise à jour avec succès !', 'success');
            this.isEditMode = false;
            this.newService = { nom: '', description: '', prix: 50, duree: 2, categorie: '' };
            this.loadAllServices();
            this.activeNav = 'mes-prestations';
            this.cdr.detectChanges();
          },
          error: () => {
            this.showToast('Erreur lors de la modification du service', 'danger');
            this.cdr.detectChanges();
          }
        });
    } else {
      // Création (POST /service-prestation/add-service-prestation)
      this.prestationService
        .addService(this.newService)
        .pipe(
          finalize(() => {
            this.isSubmitting = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: () => {
            this.showToast('Prestation publiée avec succès !', 'success');
            this.newService = { nom: '', description: '', prix: 50, duree: 2, categorie: '' };
            this.loadAllServices();
            this.activeNav = 'mes-prestations';
            this.cdr.detectChanges();
          },
          error: () => {
            this.showToast('Erreur lors de la création du service', 'danger');
            this.cdr.detectChanges();
          }
        });
    }
  }

  deleteService(id: number | undefined): void {
    if (!id) return;
    if (confirm('Voulez-vous vraiment supprimer cette prestation ?')) {
      this.prestationService.deleteService(id).subscribe({
        next: () => {
          this.showToast('Prestation supprimée', 'success');
          this.loadAllServices();
          this.loadAllDevis();
        },
        error: () => this.showToast('Impossible de supprimer ce service', 'danger')
      });
    }
  }

  // ==================== Devis ====================

  loadAllDevis(): void {
    this.prestationService.getAllDevis().subscribe({
      next: (data) => {
        this.devisList = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.showToast('Erreur lors du chargement des devis', 'danger');
        this.cdr.detectChanges();
      }
    });
  }

  openAllDevis(): void {
    this.selectedServiceFilter = null;
    this.selectedDevisStatut = 'TOUS';
    this.loadAllDevis();
    this.activeNav = 'devis';
  }

  viewDevisForService(service: ServicePrestation): void {
    if (!service.idServicePrestation) return;
    this.selectedServiceFilter = service;
    this.selectedDevisStatut = 'TOUS';
    this.prestationService.getDevisByService(service.idServicePrestation).subscribe({
      next: (data) => {
        this.devisList = data;
        this.activeNav = 'devis';
      },
      error: () => this.showToast('Erreur lors du chargement des devis de cette prestation', 'danger')
    });
  }

  filterDevisByStatut(statut: string): void {
    this.selectedDevisStatut = statut;
    if (this.selectedServiceFilter?.idServicePrestation) {
      const serviceId = this.selectedServiceFilter.idServicePrestation;
      if (statut === 'TOUS') {
        this.viewDevisForService(this.selectedServiceFilter);
      } else {
        this.prestationService.getDevisByServiceAndStatut(serviceId, statut as StatutDevis).subscribe({
          next: (data) => (this.devisList = data),
          error: () => this.showToast('Erreur de filtre devis', 'danger')
        });
      }
      return;
    }

    if (statut === 'TOUS') {
      this.loadAllDevis();
    } else {
      this.prestationService.getDevisByStatut(statut as StatutDevis).subscribe({
        next: (data) => (this.devisList = data),
        error: () => this.showToast('Erreur de filtre devis', 'danger')
      });
    }
  }

  openNewDevisModal(service: ServicePrestation): void {
    this.selectedServiceForDevis = service;
    this.newDevis = {
      description: `Demande pour ${service.nom}`,
      prixPropose: service.prix,
      condition: '',
      date: new Date().toISOString().substring(0, 10),
      dureeEstimee: ''
    };
    this.showDevisModal = true;
  }

  saveDevis(): void {
    if (this.isSubmitting) return;
    if (!this.selectedServiceForDevis?.idServicePrestation) return;
    if (!this.newDevis.description) {
      this.showToast('Veuillez décrire votre problème', 'danger');
      return;
    }

    this.isSubmitting = true;
    const payload: Devis = {
      description: this.newDevis.description,
      prixPropose: this.newDevis.prixPropose,
      condition: this.newDevis.condition || undefined,
      date: this.newDevis.date || undefined
    };

    this.prestationService
      .addDevisToService(this.selectedServiceForDevis.idServicePrestation, payload)
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.showToast('Votre demande de devis a été envoyée !', 'success');
          this.showDevisModal = false;
          this.selectedServiceFilter = null;
          this.selectedDevisStatut = 'TOUS';
          this.loadAllDevis();
          this.loadStats();
          this.activeNav = 'devis';
          this.cdr.detectChanges();
        },
        error: () => {
          this.showToast('Erreur lors de la création du devis', 'danger');
          this.cdr.detectChanges();
        }
      });
  }

  accepterDevis(id: number | undefined): void {
    if (!id) return;
    this.prestationService.accepterDevis(id).subscribe({
      next: () => {
        this.showToast('Devis accepté !', 'success');
        this.filterDevisByStatut(this.selectedDevisStatut);
        this.loadStats();
      },
      error: () => this.showToast("Erreur lors de l'acceptation", 'danger')
    });
  }

  annulerDevis(id: number | undefined): void {
    if (!id) return;
    this.prestationService.annulerDevis(id).subscribe({
      next: () => {
        this.showToast('Devis annulé / refusé', 'success');
        this.filterDevisByStatut(this.selectedDevisStatut);
        this.loadStats();
      },
      error: () => this.showToast("Erreur lors de l'annulation", 'danger')
    });
  }

  deleteDevis(id: number | undefined): void {
    if (!id) return;
    if (confirm('Voulez-vous supprimer ce devis ?')) {
      this.prestationService.deleteDevis(id).subscribe({
        next: () => {
          this.showToast('Devis supprimé', 'success');
          this.filterDevisByStatut(this.selectedDevisStatut);
          this.loadStats();
        },
        error: () => this.showToast('Erreur de suppression', 'danger')
      });
    }
  }

  // ==================== Statistiques ====================

  onSelectStatsService(): void {
    this.loadStats();
  }

  loadStats(): void {
    if (!this.selectedServiceForStats) return;
    const id = this.selectedServiceForStats;

    this.prestationService.getChiffreAffaires(id).subscribe({
      next: (ca) => (this.chiffreAffaires = ca ?? 0),
      error: () => (this.chiffreAffaires = 0)
    });

    this.prestationService.countDevisByStatut(id, 'EN_ATTENTE').subscribe({
      next: (count) => (this.countEnAttente = count)
    });

    this.prestationService.countDevisByStatut(id, 'ACCEPTE').subscribe({
      next: (count) => (this.countAccepte = count)
    });

    this.prestationService.countDevisByStatut(id, 'ANNULE').subscribe({
      next: (count) => (this.countAnnule = count)
    });
  }

  getTotalRevenue(): number {
    return this.devisList
      .filter((d) => d.statut === 'ACCEPTE')
      .reduce((sum, d) => sum + (d.prixPropose || 0), 0);
  }

  getAcceptedDevisCount(): number {
    return this.devisList.filter((d) => d.statut === 'ACCEPTE').length;
  }

  getPendingDevisCount(): number {
    return this.devisList.filter((d) => d.statut === 'EN_ATTENTE').length;
  }

  showToast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.toastMessage = null;
      this.cdr.detectChanges();
    }, 4000);
  }
}
