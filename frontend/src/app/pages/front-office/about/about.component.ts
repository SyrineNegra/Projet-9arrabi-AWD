import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css'
})
export class AboutComponent {
  values = [
    { icon: 'bi-house-door', title: 'Proximité', text: 'Mettre en relation les habitants avec les commerces et prestataires de leur quartier.' },
    { icon: 'bi-lightning-charge', title: 'Simplicité', text: 'Une interface claire pour découvrir les offres locales en toute facilité.' },
    { icon: 'bi-people', title: 'Communauté', text: 'Un espace partagé où habitants et acteurs locaux construisent ensemble la plateforme.' },
    { icon: 'bi-patch-check', title: 'Fiabilité', text: 'Une architecture en microservices modulaire, fiable et évolutive.' }
  ];

  team = [
    { name: 'Localisation', member: 'Ahmed', icon: 'bi-geo-alt-fill' },
    { name: 'Prestation', member: 'Mariem', icon: 'bi-briefcase-fill' },
    { name: 'Produit', member: 'Syrine', icon: 'bi-box-seam-fill' },
    { name: 'Promotion', member: 'Mahdi', icon: 'bi-percent' },
    { name: 'Événement', member: 'Nesrine', icon: 'bi-calendar-event-fill' },
    { name: 'Réservation', member: 'Eya', icon: 'bi-bookmark-check-fill' },
    { name: 'Forum', member: 'Équipe', icon: 'bi-chat-dots-fill' }
  ];
}
