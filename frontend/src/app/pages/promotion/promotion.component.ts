import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Promotion } from '../../models/promotion.model';
import { PromotionService } from '../../services/promotion.service';

@Component({
  selector: 'app-promotion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './promotion.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class PromotionComponent implements OnInit {
  promotions: Promotion[] = [];
  loading = true;
  error = '';
  isEmpty = false;

  form: Promotion = this.emptyForm();
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(private promotionService: PromotionService) {}

  ngOnInit(): void {
    this.load();
  }

  private emptyForm(): Promotion {
    const now = new Date();
    return {
      titre: '',
      description: '',
      typeReduction: '',
      valeur: 0,
      dateDebut: now,
      dateFin: now,
      statut: ''
    };
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.promotionService.list().subscribe({
      next: (data) => {
        this.promotions = data || [];
        this.isEmpty = this.promotions.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les promotions.';
        this.loading = false;
      }
    });
  }

  edit(p: Promotion): void {
    this.editingId = p.id ?? null;
    this.form = {
      titre: p.titre,
      description: p.description,
      typeReduction: p.typeReduction,
      valeur: p.valeur,
      dateDebut: new Date(p.dateDebut),
      dateFin: new Date(p.dateFin),
      statut: p.statut
    };
    this.formMsg = '';
    this.formMsgType = '';
  }

  resetForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.formMsg = '';
    this.formMsgType = '';
  }

  save(): void {
    if (!this.form.titre.trim()) {
      this.showMsg('Le titre est requis.', 'error');
      return;
    }
    const payload: Promotion = {
      titre: this.form.titre.trim(),
      description: this.form.description.trim(),
      typeReduction: this.form.typeReduction.trim(),
      valeur: Number(this.form.valeur),
      dateDebut: new Date(this.form.dateDebut),
      dateFin: new Date(this.form.dateFin),
      statut: this.form.statut.trim()
    };
    this.saving = true;
    const req = this.editingId != null
        ? this.promotionService.update(this.editingId, payload)
        : this.promotionService.create(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showMsg(this.editingId != null ? 'Promotion modifiée.' : 'Promotion ajoutée.', 'success');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  remove(p: Promotion): void {
    if (p.id == null || !confirm(`Supprimer "${p.titre}" ?`)) return;
    this.promotionService.delete(p.id).subscribe({
      next: () => {
        if (this.editingId === p.id) this.resetForm();
        this.load();
      },
      error: () => alert('Suppression impossible.')
    });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }
}