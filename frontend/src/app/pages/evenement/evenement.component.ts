import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EvenementService } from '../../services/evenement.service';
import { Evenement } from '../../models/evenement.model';

@Component({
  selector: 'app-evenement',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './evenement.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class EvenementComponent implements OnInit {
  evenements: Evenement[] = [];
  loading = true;
  error = '';
  query = '';
  selectedId: number | null = null;

  constructor(private evenementService: EvenementService) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): Evenement[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.evenements;
    return this.evenements.filter(e =>
        (e.titre || '').toLowerCase().includes(q) ||
        (e.description || '').toLowerCase().includes(q) ||
        (e.typeEvenement || '').toLowerCase().includes(q)
    );
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.evenementService.list().subscribe({
      next: (data) => {
        this.evenements = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les événements.';
        this.loading = false;
      }
    });
  }

  select(e: Evenement): void {
    this.selectedId = e.id ?? null;
  }
}