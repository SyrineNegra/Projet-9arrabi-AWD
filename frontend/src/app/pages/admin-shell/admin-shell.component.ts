import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs/operators';
import { ApiConfigService } from '../../services/api-config.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.css'
})
export class AdminShellComponent {
  apiBaseInput = '';
  pageTitle = 'Dashboard';

  private titles: Record<string, string> = {
    '/admin/dashboard': 'Dashboard',
    '/admin/utilisateurs': 'Utilisateurs',
    '/admin/localisation': 'Localisation',
    '/admin/prestation': 'Prestation',
    '/admin/produit': 'Produit',
    '/admin/promotion': 'Promotion',
    '/admin/evenement': 'Événement',
    '/admin/reservation': 'Réservation',
    '/admin/forum': 'Forum'
  };

  constructor(public api: ApiConfigService, private router: Router) {
    this.apiBaseInput = this.api.apiBaseUrl;
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      const url = e.urlAfterRedirects || e.url;
      this.pageTitle = this.titles[url] || 'Dashboard';
    });
  }

  saveApiBase(): void {
    const v = this.apiBaseInput.trim();
    if (!v) return;
    this.api.apiBaseUrl = v;
    this.apiBaseInput = this.api.apiBaseUrl;
    window.location.reload();
  }
}
