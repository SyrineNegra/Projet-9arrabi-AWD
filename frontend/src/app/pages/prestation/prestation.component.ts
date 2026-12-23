import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Service } from '../../models/service.model';
import { PrestationService } from '../../services/prestation.service';

@Component({
  selector: 'app-service',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prestation.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class PrestationComponent implements OnInit {
  services: Service[] = [];
  loading = true;
  error = '';
  isEmpty = false;

  form: Service = this.emptyForm();
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(private PrestationService: PrestationService) {}

  ngOnInit(): void {
    this.load();
  }

  private emptyForm(): Service {
    return { nom: '', description: '', prix: 0, duree: 0, categorie: '' };
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.PrestationService.list().subscribe({
      next: (data) => {
        this.services = data || [];
        this.isEmpty = this.services.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les prestations.';
        this.loading = false;
      }
    });
  }

  edit(s: Service): void {
    this.editingId = s.idServicePrestation ?? null;
    this.form = {
      nom: s.nom,
      description: s.description,
      prix: s.prix,
      duree: s.duree,
      categorie: s.categorie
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
    if (!this.form.nom.trim()) {
      this.showMsg('Le nom est requis.', 'error');
      return;
    }
    const payload: Service = {
      nom: this.form.nom.trim(),
      description: this.form.description.trim(),
      prix: Number(this.form.prix),
      duree: Number(this.form.duree),
      categorie: this.form.categorie.trim()
    };
    this.saving = true;
    const req = this.editingId != null
        ? this.PrestationService.update(this.editingId, payload)
        : this.PrestationService.create(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showMsg(this.editingId != null ? 'Prestation modifiée.' : 'Prestation ajoutée.', 'success');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  remove(s: Service): void {
    const id = s.idServicePrestation;
    if (id == null || !confirm(`Supprimer "${s.nom}" ?`)) return;
    this.PrestationService.delete(id).subscribe({
      next: () => {
        if (this.editingId === id) this.resetForm();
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