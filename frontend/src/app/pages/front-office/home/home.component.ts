import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  modules = [
    { name: 'Localisation', icon: 'bi-geo-alt-fill', desc: 'Consultez les adresses et les lieux référencés.', route: '/locations', live: true },
    { name: 'Prestation', icon: 'bi-briefcase-fill', desc: 'Découvrez les services proposés près de chez vous.', route: '/prestation', live: false },
    { name: 'Produit', icon: 'bi-box-seam-fill', desc: 'Parcourez les produits locaux et passez commande.', route: '/produit', live: false },
    { name: 'Promotion', icon: 'bi-percent', desc: 'Profitez des offres et codes promo des commerçants.', route: '/promotion', live: false },
    { name: 'Événement', icon: 'bi-calendar-event-fill', desc: 'Participez aux événements de votre quartier.', route: '/evenement', live: false },
    { name: 'Réservation', icon: 'bi-bookmark-check-fill', desc: 'Réservez un créneau auprès des prestataires.', route: '/reservation', live: false },
    { name: 'Forum', icon: 'bi-chat-dots-fill', desc: 'Échangez avec la communauté 9arrabi.', route: '/forum', live: false }
  ];
}
