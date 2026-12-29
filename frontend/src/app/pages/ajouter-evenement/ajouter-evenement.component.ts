// src/app/components/ajouter-evenement/ajouter-evenement.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Evenement } from '../../models/evenement.model';
import { EvenementService } from '../../services/evenement.service';

@Component({
  selector: 'app-ajouter-evenement',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-evenement.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterEvenementComponent implements OnInit {
  form: Evenement = this.emptyForm();
  editingId: number | null = null;
  loading = false;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private evenementService: EvenementService
  ) {}

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    if (rawId != null) {
      const id = Number(rawId);
      if (!Number.isNaN(id)) {
        this.editingId = id;
        this.loadEvenement(id);
      }
    }
  }

  private emptyForm(): Evenement {
    const nowLocal = this.toInputLocal(new Date().toISOString());
    return {
      titre: '',
      description: '',
      dateDebut: nowLocal,
      dateFin: nowLocal,
      capacite: 10,
      typeEvenement: 'CONFERENCE'
    };
  }

  private toInputLocal(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  private loadEvenement(id: number): void {
    this.loading = true;
    this.evenementService.getEvenement(id).subscribe({
      next: (ev) => {
        this.form = {
          id: ev.id,
          titre: ev.titre ?? '',
          description: ev.description ?? '',
          dateDebut: ev.dateDebut ? this.toInputLocal(ev.dateDebut) : '',
          dateFin: ev.dateFin ? this.toInputLocal(ev.dateFin) : '',
          capacite: ev.capacite ?? 0,
          typeEvenement: ev.typeEvenement ?? 'CONFERENCE'
        };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showMsg('Impossible de charger l’événement.', 'error');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/evenement'], { queryParams: { tab: 'evenements' } });
  }

  save(): void {
    if (!this.form.titre.trim()) {
      this.showMsg('Le titre est requis.', 'error');
      return;
    }

    const payload: Evenement = {
      titre: this.form.titre.trim(),
      description: (this.form.description ?? '').trim(),
      dateDebut: new Date(this.form.dateDebut).toISOString(),
      dateFin: new Date(this.form.dateFin).toISOString(),
      capacite: Number(this.form.capacite) || 0,
      typeEvenement: this.form.typeEvenement.trim()
    };

    this.saving = true;
    const req$ = this.editingId != null
        ? this.evenementService.updateEvenement(this.editingId, payload)
        : this.evenementService.createEvenement(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin/evenement'], { queryParams: { tab: 'evenements' } });
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }
}