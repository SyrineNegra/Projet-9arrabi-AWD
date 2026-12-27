import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {Promotion} from "../../../models/promotion.model";
import {PromotionService} from "../../../services/promotion.service";


@Component({
  selector: 'app-promotion-front',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './promotion-front.component.html'
})
export class PromotionFrontComponent implements OnInit {
  promotions: Promotion[] = [];
  query = '';
  selectedId: number | null = null;
  loading = true;
  error = '';

  constructor(private promotionService: PromotionService) {}

  ngOnInit(): void {
    this.promotionService.list().subscribe({
      next: (data) => {
        const raw = data as unknown as { content?: Promotion[]; data?: Promotion[] };
        this.promotions = Array.isArray(data)
            ? data
            : Array.isArray(raw?.content)
                ? raw.content
                : Array.isArray(raw?.data)
                    ? raw.data
                    : [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible de charger les promotions.';
        this.loading = false;
      }
    });
  }

  select(p: Promotion): void {
    this.selectedId = p.id ?? null;
  }

  private getEndDateValue(p: Promotion): string | Date | undefined {
    const record = p as unknown as Record<string, unknown>;
    return (p.dateFin ?? record['date_fin'] ?? record['endDate']) as string | Date | undefined;
  }

  private parseLocalDate(value: string | Date, endOfDay = false): Date | null {
    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) return null;
      return new Date(
          value.getFullYear(),
          value.getMonth(),
          value.getDate(),
          endOfDay ? 23 : 0,
          endOfDay ? 59 : 0,
          endOfDay ? 59 : 0,
          endOfDay ? 999 : 0
      );
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);
      return new Date(
          year,
          month,
          day,
          endOfDay ? 23 : 0,
          endOfDay ? 59 : 0,
          endOfDay ? 59 : 0,
          endOfDay ? 999 : 0
      );
    }

    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  private isNotExpired(p: Promotion): boolean {
    const rawEnd = this.getEndDateValue(p);
    if (!rawEnd) return true;
    const fin = this.parseLocalDate(rawEnd, true);
    if (!fin) return true;
    return fin >= new Date();
  }

  get filtered(): Promotion[] {
    const list = Array.isArray(this.promotions) ? this.promotions : [];
    const q = (this.query ?? '').trim().toLowerCase();

    return list.filter((p) => {
      if (!this.isNotExpired(p)) return false;
      if (!q) return true;

      return (
          (p.titre ?? '').toLowerCase().includes(q) ||
          (p.description ?? '').toLowerCase().includes(q) ||
          (p.typeReduction ?? '').toLowerCase().includes(q)
      );
    });
  }
}