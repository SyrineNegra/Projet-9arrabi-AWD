import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Devis, ServicePrestation } from '../../models/prestation.model';
import { PrestationService } from '../../services/prestation.service';

@Component({
  selector: 'app-ajouter-devis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-devis.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterDevisComponent implements OnInit {
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';
  readonly todayIso = new Date().toISOString().slice(0, 10);

  services: ServicePrestation[] = [];
  serviceId: number | null = null;

  form: Devis = {
    prixPropose: 0,
    dureeEstimee: '',
    description: '',
    condition: '',
    clientNom: '',
    clientTelephone: ''
  };

  constructor(
      private prestationService: PrestationService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.prestationService.list().subscribe({
      next: (items) => (this.services = items || []),
      error: () => {
        this.formMsg = 'Impossible de charger la liste des prestations.';
        this.formMsgType = 'error';
      }
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.editingId = Number(idParam);
      this.prestationService.getDevis(this.editingId).subscribe({
        next: (d) => {
          this.serviceId = d.servicePrestation?.idServicePrestation ?? null;
          this.form = {
            idDevis: d.idDevis,
            prixPropose: d.prixPropose ?? 0,
            dureeEstimee: d.dureeEstimee ? String(d.dureeEstimee).slice(0, 10) : '',
            description: d.description ?? '',
            condition: d.condition ?? '',
            clientNom: d.clientNom ?? '',
            clientTelephone: d.clientTelephone ?? '',
            statut: d.statut
          };
        },
        error: () => {
          this.formMsg = 'Impossible de charger le devis.';
          this.formMsgType = 'error';
        }
      });
    }
  }

  save(): void {
    this.formMsg = '';
    this.formMsgType = '';

    const prix = Number(this.form.prixPropose);
    if (!Number.isFinite(prix) || prix <= 0) {
      this.formMsg = 'Le prix proposé doit être supérieur à 0.';
      this.formMsgType = 'error';
      return;
    }

    if (this.editingId == null && this.serviceId == null) {
      this.formMsg = 'Veuillez sélectionner une prestation.';
      this.formMsgType = 'error';
      return;
    }

    const dureeStr = (this.form.dureeEstimee || '').trim();
    if (dureeStr && dureeStr < this.todayIso) {
      this.formMsg = 'La date prévue ne peut pas être dans le passé.';
      this.formMsgType = 'error';
      return;
    }

    this.saving = true;

    const payload: Devis = {
      ...(this.editingId != null ? { idDevis: this.editingId } : {}),
      prixPropose: prix,
      description: (this.form.description || '').trim(),
      condition: (this.form.condition || '').trim(),
      clientNom: (this.form.clientNom || '').trim() || null,
      clientTelephone: (this.form.clientTelephone || '').trim() || null,
      dureeEstimee: dureeStr || undefined,
      ...(this.editingId != null && this.form.statut ? { statut: this.form.statut } : {}),
      ...(this.serviceId != null
          ? { servicePrestation: { idServicePrestation: this.serviceId } as ServicePrestation }
          : {})
    };

    const req$ =
        this.editingId != null
            ? this.prestationService.updateDevis(payload)
            : this.prestationService.createDevis(payload, this.serviceId ?? undefined);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['../..'], {
          relativeTo: this.route,
          queryParams: { tab: 'devis' }
        });
      },
      error: (err) => {
        this.saving = false;
        this.formMsg =
            err?.error?.message ||
            err?.error?.error ||
            "Erreur lors de l'enregistrement du devis.";
        this.formMsgType = 'error';
      }
    });
  }

  cancel(): void {
    this.router.navigate(['../..'], {
      relativeTo: this.route,
      queryParams: { tab: 'devis' }
    });
  }
}