import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PromotionService } from '../../../services/promotion.service';
import { Promotion } from '../../../models/promotion.model';

@Component({
  selector: 'app-promotion-front',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './promotion-front.component.html',
  styleUrl: './promotion-front.component.css'
})
export class PromotionFrontComponent implements OnInit {
  promotions: Promotion[] = [];
  loading = true;
  error = '';
  query = '';
  selectedId: number | null = null;

  constructor(private promotionService: PromotionService) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): Promotion[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.promotions;
    return this.promotions.filter(p =>
        (p.titre || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.typeReduction || '').toLowerCase().includes(q) ||
        (p.statut || '').toLowerCase().includes(q)
    );
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.promotionService.list().subscribe({
      next: (data) => {
        this.promotions = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les promotions.';
        this.loading = false;
      }
    });
  }

  select(p: Promotion): void {
    this.selectedId = p.id ?? null;
  }
}