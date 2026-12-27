// src/app/components/prestation/ajouter-prestation.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ServicePrestation } from '../../models/prestation.model';
import { PrestationService } from '../../services/prestation.service';

@Component({
  selector: 'app-ajouter-prestation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-prestation.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterPrestationComponent implements OnInit {
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  form: ServicePrestation = {
    nom: '',
    description: '',
    prix: 0,
    duree: 1,
    categorie: '',
    prestataireNom: '',
    prestataireTelephone: ''
  };

  constructor(
      private prestationService: PrestationService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.editingId = Number(idParam);
      this.prestationService.get(this.editingId).subscribe({
        next: (s) => {
          this.form = {
            nom: s.nom ?? '',
            description: s.description ?? '',
            prix: s.prix ?? 0,
            duree: s.duree ?? 0,
            categorie: s.categorie ?? '',
            prestataireNom: s.prestataireNom ?? '',
            prestataireTelephone: s.prestataireTelephone ?? ''
          };
        },
        error: () => {
          this.formMsg = 'Impossible de charger la prestation.';
          this.formMsgType = 'error';
        }
      });
    }
  }

  save(): void {
    if (!this.form.nom.trim()) return;
    this.saving = true;
    this.formMsg = '';
    this.formMsgType = '';

    const req$ =
        this.editingId != null
            ? this.prestationService.update(this.editingId, this.form)
            : this.prestationService.create(this.form);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['..'], { relativeTo: this.route });
      },
      error: () => {
        this.saving = false;
        this.formMsg = "Erreur lors de l'enregistrement.";
        this.formMsgType = 'error';
      }
    });
  }

  cancel(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }
}