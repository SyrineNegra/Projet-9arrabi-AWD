import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Publication } from '../../models/publication.model';
import { PublicationService } from '../../services/publication.service';

@Component({
  selector: 'app-publication',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './publication.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class PublicationComponent implements OnInit {
  publications: Publication[] = [];
  loading = true;
  error = '';
  isEmpty = false;

  form: Publication = this.emptyForm();
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(private publicationService: PublicationService) {}

  ngOnInit(): void {
    this.load();
  }

  private emptyForm(): Publication {
    return { titre: '', description: '', imageP: '', valeur: 0, categorie: '' };
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.publicationService.list().subscribe({
      next: (data) => {
        this.publications = data || [];
        this.isEmpty = this.publications.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les publications.';
        this.loading = false;
      }
    });
  }

  edit(pub: Publication): void {
    this.editingId = pub.id ?? null;
    this.form = {
      titre: pub.titre,
      description: pub.description,
      imageP: pub.imageP,
      valeur: pub.valeur,
      categorie: pub.categorie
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
    const payload: Publication = {
      titre: this.form.titre.trim(),
      description: this.form.description.trim(),
      imageP: this.form.imageP.trim(),
      valeur: Number(this.form.valeur),
      categorie: this.form.categorie.trim()
    };
    this.saving = true;
    const req = this.editingId != null
        ? this.publicationService.update(this.editingId, payload)
        : this.publicationService.create(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showMsg(this.editingId != null ? 'Publication modifiée.' : 'Publication ajoutée.', 'success');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  remove(pub: Publication): void {
    if (pub.id == null || !confirm(`Supprimer "${pub.titre}" ?`)) return;
    this.publicationService.delete(pub.id).subscribe({
      next: () => {
        if (this.editingId === pub.id) this.resetForm();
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