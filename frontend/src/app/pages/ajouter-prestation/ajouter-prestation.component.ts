import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ServicePrestation } from '../../models/prestation.model';
import { PrestationService } from '../../services/prestation.service';
import { AuthService } from '../../services/auth.service';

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
      private route: ActivatedRoute,
      private auth: AuthService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam && this.auth.currentUser?.name && !this.form.prestataireNom) {
      this.form.prestataireNom = this.auth.currentUser.name;
    }
    if (idParam) {
      this.editingId = Number(idParam);
      this.prestationService.get(this.editingId).subscribe({
        next: (s) => {
          this.form = {
            idServicePrestation: s.idServicePrestation ?? this.editingId ?? undefined,
            nom: s.nom ?? '',
            description: s.description ?? '',
            prix: s.prix ?? 0,
            duree: s.duree ?? 1,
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
    this.formMsg = '';
    this.formMsgType = '';

    const nom = (this.form.nom || '').trim();
    if (!nom) {
      this.formMsg = 'Le nom de la prestation est obligatoire.';
      this.formMsgType = 'error';
      return;
    }

    const prix = Number(this.form.prix);
    if (!Number.isFinite(prix) || prix < 0) {
      this.formMsg = 'Le prix doit être supérieur ou égal à 0.';
      this.formMsgType = 'error';
      return;
    }

    const duree = Number(this.form.duree);
    if (!Number.isFinite(duree) || duree <= 0) {
      this.formMsg = 'La durée doit être supérieure à 0.';
      this.formMsgType = 'error';
      return;
    }

    this.saving = true;

    const payload: ServicePrestation = {
      ...(this.editingId != null ? { idServicePrestation: this.editingId } : {}),
      nom,
      description: (this.form.description || '').trim(),
      prix,
      duree,
      categorie: (this.form.categorie || '').trim(),
      prestataireNom: (this.form.prestataireNom || '').trim(),
      prestataireTelephone: (this.form.prestataireTelephone || '').trim()
    };

    const req$ =
        this.editingId != null
            ? this.prestationService.update(this.editingId, payload)
            : this.prestationService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.navigateBack();
      },
      error: (err) => {
        this.saving = false;
        this.formMsg =
            err?.error?.message ||
            err?.error?.error ||
            "Erreur lors de l'enregistrement.";
        this.formMsgType = 'error';
      }
    });
  }

  cancel(): void {
    this.navigateBack();
  }

  private navigateBack(): void {
    if (this.router.url.startsWith('/admin')) {
      this.router.navigate(['/admin/prestation'], { queryParams: { tab: 'services' } });
    } else {
      this.router.navigate(['/prestation']);
    }
  }
}