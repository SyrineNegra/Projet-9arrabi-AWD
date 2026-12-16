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

  constructor(route: ActivatedRoute) {
    const data = route.snapshot.data;
    this.name = data['name'] || this.name;
    this.icon = data['icon'] || this.icon;
    this.description = data['description'] || this.description;
  }
}
