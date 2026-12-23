import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Evenement } from '../../../models/evenement.model';
import { EvenementService } from '../../../services/evenement.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-evenement-front',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './evenement-front.component.html',
  styleUrl: './evenement-front.component.css'
})
export class EvenementFrontComponent implements OnInit {
  evenements: Evenement[] = [];
  loading = true;
  error = '';
  isEmpty = false;

  form: Evenement = this.emptyForm();
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(private evenementService: EvenementService) {}

  ngOnInit(): void {
    this.load();
  }

  private emptyForm(): Evenement {
    return {
      titre: '',
      description: '',
      capacite: 0,
      typeEvenement: '',
      dateDebut: new Date(),
      dateFin: new Date()
    };
  }

  private toDate(value: Date | string | null | undefined): Date {
    const parsed = value ? new Date(value) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.evenementService.list().subscribe({
      next: (data) => {
        this.evenements = data || [];
        this.isEmpty = this.evenements.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les événements.';
        this.loading = false;
      }
    });
  }

  edit(e: Evenement): void {
    this.editingId = e.id ?? null;
    this.form = {
      titre: e.titre ?? '',
      description: e.description ?? '',
      capacite: e.capacite ?? 0,
      typeEvenement: e.typeEvenement ?? '',
      dateDebut: this.toDate(e.dateDebut),
      dateFin: this.toDate(e.dateFin)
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
    if (!this.form.titre?.trim()) {
      this.showMsg('Le titre est requis.', 'error');
      return;
    }

    const dateDebut = this.toDate(this.form.dateDebut);
    const dateFin = this.toDate(this.form.dateFin);
    if (dateFin < dateDebut) {
      this.showMsg('La date de fin doit être postérieure ou égale à la date de début.', 'error');
      return;
    }

    const payload: Evenement = {
      titre: this.form.titre.trim(),
      description: (this.form.description ?? '').trim(),
      capacite: Number(this.form.capacite) || 0,
      typeEvenement: (this.form.typeEvenement ?? '').trim(),
      dateDebut,
      dateFin
    };

    this.saving = true;
    const req = this.editingId != null
        ? this.evenementService.update(this.editingId, payload)
        : this.evenementService.create(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showMsg(
            this.editingId != null ? 'Événement modifié.' : 'Événement ajouté.',
            'success'
        );
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  remove(e: Evenement): void {
    if (e.id == null || !confirm(`Supprimer "${e.titre}" ?`)) return;
    this.evenementService.delete(e.id).subscribe({
      next: () => {
        if (this.editingId === e.id) this.resetForm();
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