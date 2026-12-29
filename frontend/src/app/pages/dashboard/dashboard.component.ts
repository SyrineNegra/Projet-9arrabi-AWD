import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { LocalisationService, LocalisationPage } from '../../services/localisation.service';
import { Localisation } from '../../models/localisation.model';

interface ModuleStat {
  name: string;
  icon: string;
  route: string;
  count: number | null;
  loading: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  localisations: Localisation[] = [];
  loading = true;
  error = '';

  stats: ModuleStat[] = [
    { name: 'Localisations', icon: 'bi-geo-alt-fill', route: '/admin/localisation', count: null, loading: true },
    { name: 'Prestations', icon: 'bi-briefcase-fill', route: '/admin/prestation', count: null, loading: true },
    { name: 'Produits', icon: 'bi-box-seam-fill', route: '/admin/produit', count: null, loading: true },
    { name: 'Promotions', icon: 'bi-percent', route: '/admin/promotion', count: null, loading: true },
    { name: 'Événements', icon: 'bi-calendar-event-fill', route: '/admin/evenement', count: null, loading: true },
    { name: 'Réservations', icon: 'bi-bookmark-check-fill', route: '/admin/reservation', count: null, loading: true },
    { name: 'Forum', icon: 'bi-chat-dots-fill', route: '/admin/forum', count: null, loading: true },
    { name: 'Utilisateurs', icon: 'bi-people-fill', route: '/admin/utilisateurs', count: null, loading: true }
  ];

  constructor(private locService: LocalisationService, private http: HttpClient) {}

  ngOnInit(): void {
    this.loadLocalisations();
    this.loadCount('/api/services', 'Prestations');
    this.loadCount('/api/produits', 'Produits');
    this.loadCount('/api/promotions', 'Promotions');
    this.loadCount('/evenement', 'Événements');
    this.loadCount('/auth/users', 'Utilisateurs');
    this.loadReservationCount();
    this.markUnavailable('Forum');
  }

  loadLocalisations(): void {
    this.locService.list().subscribe({
      next: (data) => {
        this.localisations = (data as LocalisationPage)?.content || [];
        this.loading = false;
        this.setCount('Localisations', this.localisations.length);
      },
      error: () => {
        this.error = 'Impossible de charger les localisations.';
        this.loading = false;
        this.setCount('Localisations', null);
      }
    });
  }

  loadCount(url: string, name: string): void {
    this.http.get<any[]>(url).subscribe({
      next: (data) => this.setCount(name, Array.isArray(data) ? data.length : 0),
      error: () => this.setCount(name, null)
    });
  }

  loadReservationCount(): void {
    // no global list endpoint; mark as unavailable
    this.setCount('Réservations', null);
  }

  markUnavailable(name: string): void {
    this.setCount(name, null);
  }

  setCount(name: string, value: number | null): void {
    const s = this.stats.find(x => x.name === name);
    if (s) { s.count = value; s.loading = false; }
  }

  get recent(): Localisation[] {
    return [...this.localisations].reverse().slice(0, 5);
  }
}
