import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './placeholder.component.html',
  styleUrl: './placeholder.component.css'
})
export class PlaceholderComponent {
  name = 'Module';
  icon = 'bi-grid';
  description = 'Cette page sera bientôt disponible.';
  backRoute = '/';
  backLabel = "Retour à l'accueil";

  constructor(route: ActivatedRoute) {
    const data = route.snapshot.data;
    this.name = data['name'] || this.name;
    this.icon = data['icon'] || this.icon;
    this.description = data['description'] || this.description;
    this.backRoute = data['backRoute'] || this.backRoute;
    this.backLabel = data['backLabel'] || this.backLabel;
  }
}
