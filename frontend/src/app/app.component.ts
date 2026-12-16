import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs/operators';
import { ApiConfigService } from './services/api-config.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  apiBaseInput = '';
  pageTitle = 'Dashboard';

  private titles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/localisation': 'Localisation',
    '/prestation': 'Prestation',
    '/produit': 'Produit',
    '/promotion': 'Promotion',
    '/evenement': 'Événement',
    '/reservation': 'Réservation',
    '/forum': 'Forum'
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
