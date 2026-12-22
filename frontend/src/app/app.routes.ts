import { Routes } from '@angular/router';
import { FrontOfficeShellComponent } from './pages/front-office-shell/front-office-shell.component';
import { AdminShellComponent } from './pages/admin-shell/admin-shell.component';
import { HomeComponent } from './pages/front-office/home/home.component';
import { AboutComponent } from './pages/front-office/about/about.component';
import { ClientLocationsComponent } from './pages/front-office/client-locations/client-locations.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { LocalisationComponent } from './pages/localisation/localisation.component';
import { PlaceholderComponent } from './pages/placeholder/placeholder.component';

const moduleData = [
  { path: 'prestation', name: 'Prestation', icon: 'bi-briefcase-fill', description: 'Gestion des services et des devis. Cette page sera bientôt disponible.', title: '9arrabi - Prestation' },
  { path: 'produit', name: 'Produit', icon: 'bi-box-seam-fill', description: 'Catalogue produits et commandes. Cette page sera bientôt disponible.', title: '9arrabi - Produit' },
  { path: 'promotion', name: 'Promotion', icon: 'bi-percent', description: 'Offres et codes promo. Cette page sera bientôt disponible.', title: '9arrabi - Promotion' },
  { path: 'evenement', name: 'Événement', icon: 'bi-calendar-event-fill', description: 'Publication et participation aux événements. Cette page sera bientôt disponible.', title: '9arrabi - Événement' },
  { path: 'reservation', name: 'Réservation', icon: 'bi-bookmark-check-fill', description: 'Créneaux et réservations des services. Cette page sera bientôt disponible.', title: '9arrabi - Réservation' },
  { path: 'forum', name: 'Forum', icon: 'bi-chat-dots-fill', description: 'Espace d\'échange pour les utilisateurs. Cette page sera bientôt disponible.', title: '9arrabi - Forum' }
];

export const routes: Routes = [
  {
    path: '',
    component: FrontOfficeShellComponent,
    children: [
      { path: '', pathMatch: 'full', component: HomeComponent, title: '9arrabi - Accueil' },
      { path: 'about', component: AboutComponent, title: '9arrabi - À propos' },
      { path: 'locations', component: ClientLocationsComponent, title: '9arrabi - Localisations' },
      ...moduleData.map(m => ({
        path: m.path,
        component: PlaceholderComponent,
        data: { name: m.name, icon: m.icon, description: m.description, backRoute: '/', backLabel: "Retour à l'accueil" },
        title: m.title
      }))
    ]
  },
  {
    path: 'admin',
    component: AdminShellComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent, title: '9arrabi - Dashboard' },
      { path: 'localisation', component: LocalisationComponent, title: '9arrabi - Localisation' },
      ...moduleData.map(m => ({
        path: m.path,
        component: PlaceholderComponent,
        data: { name: m.name, icon: m.icon, description: m.description, backRoute: '/admin/dashboard', backLabel: 'Retour au dashboard' },
        title: m.title
      }))
    ]
  },
  { path: 'dashboard', redirectTo: 'admin/dashboard' },
  { path: 'localisation', redirectTo: 'admin/localisation' },
  { path: '**', redirectTo: '' }
];
