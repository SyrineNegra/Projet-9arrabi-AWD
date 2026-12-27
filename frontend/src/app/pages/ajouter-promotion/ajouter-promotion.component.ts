import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Promotion } from '../../models/promotion.model';
import { PromotionService } from '../../services/promotion.service';

@Component({
  selector: 'app-ajouter-promotion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-promotion.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterPromotionComponent implements OnInit {
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  form: Promotion = {
    titre: '',
    description: '',
    typeReduction: 'POURCENTAGE',
    valeur: 10,
    dateDebut: '',
    dateFin: '',
    statut: 'ACTIVE'
  };

  constructor(
      private promotionService: PromotionService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.editingId = Number(idParam);
      this.promotionService.get(this.editingId).subscribe({
        next: (promo) => {
          this.form = {
            titre: promo.titre ?? '',
            description: promo.description ?? '',
            typeReduction: promo.typeReduction ?? 'POURCENTAGE',
            valeur: promo.valeur ?? 0,
            dateDebut: promo.dateDebut ?? '',
            dateFin: promo.dateFin ?? '',
            statut: promo.statut ?? 'ACTIVE'
          };
        },
        error: () => {
          this.formMsg = 'Impossible de charger la promotion.';
          this.formMsgType = 'error';
        }
      });
    }
  }

  save(): void {
    if (!this.form.titre.trim()) return;
    this.saving = true;
    this.formMsg = '';
    this.formMsgType = '';

    const req$ =
        this.editingId != null
            ? this.promotionService.update(this.editingId, this.form)
            : this.promotionService.create(this.form);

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