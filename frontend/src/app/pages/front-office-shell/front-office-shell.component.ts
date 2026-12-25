import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { AuthSession } from '../../models/auth.model';

@Component({
  selector: 'app-front-office-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './front-office-shell.component.html',
  styleUrl: './front-office-shell.component.css'
})
export class FrontOfficeShellComponent {
  mobileOpen = false;
  year = new Date().getFullYear();
  user: AuthSession | null = null;


  moduleLinks = [
    { label: 'Prestation', route: '/prestation', icon: 'bi-briefcase-fill' },
    { label: 'Produit', route: '/produit', icon: 'bi-box-seam-fill' },
    { label: 'Promotion', route: '/promotion', icon: 'bi-percent' },
    { label: 'Événement', route: '/evenement', icon: 'bi-calendar-event-fill' },
    { label: 'Réservation', route: '/reservation', icon: 'bi-bookmark-check-fill' },
    { label: 'Forum', route: '/forum', icon: 'bi-chat-dots-fill' }
  ];

  constructor(private router: Router, public auth: AuthService) {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.mobileOpen = false);
    this.auth.session$.subscribe(u => this.user = u);

  }

  toggleMobile(): void {
    this.mobileOpen = !this.mobileOpen;
  }

  closeMenus(): void {
    this.mobileOpen = false;
  }

  logout(): void {
    this.auth.logout();
    this.closeMenus();
    this.router.navigate(['/']);
  }

}