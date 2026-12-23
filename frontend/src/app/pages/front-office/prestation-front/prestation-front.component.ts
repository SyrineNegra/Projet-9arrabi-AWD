import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrestationService } from '../../../services/prestation.service';
import { Service } from '../../../models/service.model';

@Component({
  selector: 'app-prestation-front',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prestation-front.component.html',
  styleUrl: './prestation-front.component.css'
})
export class PrestationFrontComponent implements OnInit {
  services: Service[] = [];
  loading = true;
  error = '';
  query = '';
  selectedId: number | null = null;

  constructor(private PrestationService: PrestationService) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): Service[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.services;
    return this.services.filter(s =>
        (s.nom || '').toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        (s.categorie || '').toLowerCase().includes(q)
    );
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.PrestationService.list().subscribe({
      next: (data) => {
        this.services = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les prestations.';
        this.loading = false;
      }
    });
  }

  select(s: Service): void {
    this.selectedId = s.idServicePrestation ?? null;
  }
}