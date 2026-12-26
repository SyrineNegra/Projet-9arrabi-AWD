// src/app/components/evenement/evenement.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Evenement, Participation } from '../../models/evenement.model';
import { EvenementService } from '../../services/evenement.service';

export type EvenementTab = 'evenements' | 'participations';

@Component({
  selector: 'app-evenement',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './evenement.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class EvenementComponent implements OnInit {
  activeTab: EvenementTab = 'evenements';

  evenements: Evenement[] = [];
  participations: Participation[] = [];

  loading = true;
  error = '';
  isEmpty = false;

  constructor(
      private evenementService: EvenementService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const tabParam = this.route.snapshot.queryParamMap.get('tab');
    if (tabParam === 'participations') {
      this.activeTab = 'participations';
    }
    this.loadCountsAndActiveTab();
  }

  setTab(tab: EvenementTab): void {
    if (this.activeTab === tab) return;
    this.activeTab = tab;
    this.load();
  }

  private loadCountsAndActiveTab(): void {
    this.loading = true;
    this.error = '';

    this.evenementService.listEvenements().subscribe({
      next: (evs) => {
        this.evenements = evs || [];
        if (this.activeTab === 'evenements') {
          this.isEmpty = this.evenements.length === 0;
          this.loading = false;
        }
      },
      error: () => {
        if (this.activeTab === 'evenements') {
          this.error = 'Impossible de charger les événements.';
          this.loading = false;
        }
      }
    });

    this.evenementService.listParticipations().subscribe({
      next: (parts) => {
        this.participations = parts || [];
        if (this.activeTab === 'participations') {
          this.isEmpty = this.participations.length === 0;
          this.loading = false;
        }
      },
      error: () => {
        if (this.activeTab === 'participations') {
          this.error = 'Impossible de charger les participations.';
          this.loading = false;
        }
      }
    });
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.isEmpty = false;

    if (this.activeTab === 'evenements') {
      this.evenementService.listEvenements().subscribe({
        next: (data) => {
          this.evenements = data || [];
          this.isEmpty = this.evenements.length === 0;
          this.loading = false;
        },
        error: () => {
          this.error = 'Impossible de charger les événements.';
          this.loading = false;
        }
      });
      return;
    }

    this.evenementService.listParticipations().subscribe({
      next: (data) => {
        this.participations = data || [];
        this.isEmpty = this.participations.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les participations.';
        this.loading = false;
      }
    });
  }

  goToAdd(): void {
    const segment = this.activeTab === 'evenements' ? 'ajouter' : 'participations/ajouter';
    this.router.navigate([segment], { relativeTo: this.route });
  }

  editEvenement(ev: Evenement): void {
    if (ev.id == null) return;
    this.router.navigate([ev.id, 'modifier'], { relativeTo: this.route });
  }

  removeEvenement(ev: Evenement): void {
    if (ev.id == null || !confirm(`Supprimer l'événement "${ev.titre}" ?`)) return;
    this.evenementService.deleteEvenement(ev.id).subscribe({
      next: () => {
        this.evenements = this.evenements.filter(item => item.id !== ev.id);
        this.isEmpty = this.evenements.length === 0;
      },
      error: () => alert('Suppression impossible.')
    });
  }

  annulerParticipation(part: Participation): void {
    if (part.id == null || !confirm(`Annuler la participation #${part.id} ?`)) return;
    this.evenementService.annulerParticipation(part.id).subscribe({
      next: (updated) => {
        this.participations = this.participations.map(item =>
            item.id === part.id ? (updated ?? { ...item, statut: 'ANNULEE' }) : item
        );
      },
      error: () => alert('Annulation impossible.')
    });
  }

  getEvenementLabel(part: Participation): string {
    if (part.evenement && 'titre' in part.evenement && part.evenement.titre) {
      return `#${part.evenement.id} — ${part.evenement.titre}`;
    }
    const id = part.evenement?.id ?? part.evenementId;
    if (id == null) return '-';
    const found = this.evenements.find(e => e.id === id);
    return found ? `#${found.id} — ${found.titre}` : `#${id}`;
  }
}