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
      next: (items) => (this.services = items || [])
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.editingId = Number(idParam);
      this.prestationService.getDevis(this.editingId).subscribe({
        next: (d) => {
          this.serviceId = d.servicePrestation?.idServicePrestation ?? null;
          this.form = {
            idDevis: d.idDevis,
            prixPropose: d.prixPropose,
            dureeEstimee: d.dureeEstimee ?? '',
            description: d.description ?? '',
            condition: d.condition ?? '',
            clientTelephone: d.clientTelephone ?? ''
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
    this.saving = true;
    this.formMsg = '';
    this.formMsgType = '';

    const selectedService =
        this.serviceId != null
            ? this.services.find((s) => s.idServicePrestation === this.serviceId) ?? null
            : null;

    const payload: Devis = {
      prixPropose: Number(this.form.prixPropose),
      description: (this.form.description || '').trim(),
      condition: (this.form.condition || '').trim(),
      clientTelephone: (this.form.clientTelephone || '').trim() || null,
      clientNom: (this.form.clientNom || '').trim() || null
    };

    const dureeEstimee = (this.form.dureeEstimee || '').trim();
    if (dureeEstimee) {
      payload.dureeEstimee = dureeEstimee;
    }

    if (this.editingId != null) {
      payload.idDevis = this.editingId;
      if (selectedService) {
        payload.servicePrestation = selectedService;
      }
      if (this.form.statut) {
        payload.statut = this.form.statut;
      }
    } else if (selectedService) {
      payload.servicePrestation = selectedService;
    }

    const req$ =
        this.editingId != null
            ? this.prestationService.updateDevis(payload)
            : this.prestationService.createDevis(payload, this.serviceId ?? undefined);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['../..'], { relativeTo: this.route, queryParams: { tab: 'devis' } });
      },
      error: (err) => {
        this.saving = false;
        this.formMsg = err?.error?.message || "Erreur lors de l'enregistrement du devis.";
        this.formMsgType = 'error';
      }
    });
  }

  cancel(): void {
    this.router.navigate(['../..'], { relativeTo: this.route, queryParams: { tab: 'devis' } });
  }
}