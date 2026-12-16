import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { LocalisationComponent } from './pages/localisation/localisation.component';
import { PlaceholderComponent } from './pages/placeholder/placeholder.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent, title: '9arrabi - Dashboard' },
  { path: 'localisation', component: LocalisationComponent, title: '9arrabi - Localisation' },
  { path: 'prestation', component: PlaceholderComponent, data: { name: 'Prestation', icon: 'bi-briefcase-fill', description: 'Gestion des services et des devis. Cette page sera bientôt disponible.' }, title: '9arrabi - Prestation' },
  { path: 'produit', component: PlaceholderComponent, data: { name: 'Produit', icon: 'bi-box-seam-fill', description: 'Catalogue produits et commandes. Cette page sera bientôt disponible.' }, title: '9arrabi - Produit' },
  { path: 'promotion', component: PlaceholderComponent, data: { name: 'Promotion', icon: 'bi-percent', description: 'Offres et codes promo. Cette page sera bientôt disponible.' }, title: '9arrabi - Promotion' },
  { path: 'evenement', component: PlaceholderComponent, data: { name: 'Événement', icon: 'bi-calendar-event-fill', description: 'Publication et participation aux événements. Cette page sera bientôt disponible.' }, title: '9arrabi - Événement' },
  { path: 'reservation', component: PlaceholderComponent, data: { name: 'Réservation', icon: 'bi-bookmark-check-fill', description: 'Créneaux et réservations des services. Cette page sera bientôt disponible.' }, title: '9arrabi - Réservation' },
  { path: 'forum', component: PlaceholderComponent, data: { name: 'Forum', icon: 'bi-chat-dots-fill', description: 'Espace d\'échange pour les utilisateurs. Cette page sera bientôt disponible.' }, title: '9arrabi - Forum' },
  { path: '**', redirectTo: 'dashboard' }
];
