import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CodePromo, Promotion } from '../../models/promotion.model';
import { PromotionService } from '../../services/promotion.service';

export type PromotionTab = 'promotions' | 'codes';

@Component({
  selector: 'app-promotion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './promotion.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class PromotionComponent implements OnInit {
  activeTab: PromotionTab = 'promotions';

  promotions: Promotion[] = [];
  codesPromo: CodePromo[] = [];

  loading = true;
  error = '';
  isEmpty = false;
  feedback = '';
  feedbackType: 'success' | 'error' | '' = '';
  generatingPromoId: number | null = null;

  constructor(
      private promotionService: PromotionService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const tabParam = this.route.snapshot.queryParamMap.get('tab');
    if (tabParam === 'codes') {
      this.activeTab = 'codes';
    }
    this.loadCountsAndActiveTab();
  }

  setTab(tab: PromotionTab): void {
    if (this.activeTab === tab) return;
    this.activeTab = tab;
    this.feedback = '';
    this.load();
  }

  private loadCountsAndActiveTab(): void {
    this.loading = true;
    this.error = '';

    this.promotionService.list().subscribe({
      next: (promos) => {
        this.promotions = promos || [];
        if (this.activeTab === 'promotions') {
          this.isEmpty = this.promotions.length === 0;
          this.loading = false;
        }
      },
      error: () => {
        if (this.activeTab === 'promotions') {
          this.error = 'Impossible de charger les promotions.';
          this.loading = false;
        }
      }
    });

    this.promotionService.listCodesPromo().subscribe({
      next: (codes) => {
        this.codesPromo = codes || [];
        if (this.activeTab === 'codes') {
          this.isEmpty = this.codesPromo.length === 0;
          this.loading = false;
        }
      },
      error: () => {
        if (this.activeTab === 'codes') {
          this.error = 'Impossible de charger les codes promo.';
          this.loading = false;
        }
      }
    });
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.isEmpty = false;

    if (this.activeTab === 'promotions') {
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
      return;
    }

    this.promotionService.listCodesPromo().subscribe({
      next: (data) => {
        this.codesPromo = data || [];
        this.isEmpty = this.codesPromo.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les codes promo.';
        this.loading = false;
      }
    });
  }

  goToAdd(): void {
    this.router.navigate(['ajouter'], { relativeTo: this.route });
  }

  edit(p: Promotion): void {
    if (p.id == null) return;
    this.router.navigate([p.id, 'modifier'], { relativeTo: this.route });
  }

  remove(p: Promotion): void {
    if (p.id == null || !confirm(`Supprimer "${p.titre}" ?`)) return;
    this.promotionService.delete(p.id).subscribe({
      next: () => {
        this.promotions = this.promotions.filter((item) => item.id !== p.id);
        this.isEmpty = this.promotions.length === 0;
        this.setFeedback('Promotion supprimée.', 'success');
      },
      error: () => this.setFeedback('Suppression impossible.', 'error')
    });
  }

  toggleStatut(p: Promotion): void {
    if (p.id == null) return;
    const req$ =
        p.statut === 'ACTIVE'
            ? this.promotionService.desactiver(p.id)
            : this.promotionService.activer(p.id);

    req$.subscribe({
      next: () => {
        this.setFeedback(
            p.statut === 'ACTIVE' ? 'Promotion désactivée.' : 'Promotion activée.',
            'success'
        );
        this.loadCountsAndActiveTab();
      },
      error: () => this.setFeedback('Mise à jour du statut impossible.', 'error')
    });
  }

  genererCode(p: Promotion): void {
    if (p.id == null) return;
    this.generatingPromoId = p.id;
    this.promotionService.genererCodePromo(p.id).subscribe({
      next: (created) => {
        this.generatingPromoId = null;
        this.setFeedback(`Code promo généré : ${created.code}`, 'success');
        this.loadCountsAndActiveTab();
      },
      error: () => {
        this.generatingPromoId = null;
        this.setFeedback('Génération du code promo impossible.', 'error');
      }
    });
  }

  revoquerCode(c: CodePromo): void {
    if (c.id == null || !confirm(`Révoquer le code "${c.code}" ?`)) return;
    this.promotionService.revoquerCodePromo(c.id).subscribe({
      next: () => {
        this.setFeedback(`Code "${c.code}" révoqué.`, 'success');
        this.loadCountsAndActiveTab();
      },
      error: () => this.setFeedback('Révocation impossible.', 'error')
    });
  }

  utiliserCode(c: CodePromo): void {
    if (!c.code) return;
    this.promotionService.utiliserCodePromo(c.code).subscribe({
      next: () => {
        this.setFeedback(`Quota consommé pour "${c.code}".`, 'success');
        this.loadCountsAndActiveTab();
      },
      error: () => this.setFeedback('Consommation du code impossible.', 'error')
    });
  }

  verifierQuota(c: CodePromo): void {
    if (c.id == null) return;
    this.promotionService.verifierQuota(c.id).subscribe({
      next: (res) => {
        const value =
            typeof res === 'number' ? res : (res.reste ?? res.quota ?? c.quota);
        this.setFeedback(`Quota "${c.code}" : ${value}`, 'success');
      },
      error: () => this.setFeedback('Vérification du quota impossible.', 'error')
    });
  }

  removeCode(c: CodePromo): void {
    if (c.id == null || !confirm(`Supprimer le code "${c.code}" ?`)) return;
    this.promotionService.deleteCodePromo(c.id).subscribe({
      next: () => {
        this.codesPromo = this.codesPromo.filter((item) => item.id !== c.id);
        this.isEmpty = this.codesPromo.length === 0;
        this.setFeedback('Code promo supprimé.', 'success');
      },
      error: () => this.setFeedback('Suppression impossible.', 'error')
    });
  }

  getPromotionTitre(code: CodePromo): string {
    if (code.promotionId != null) {
      const found = this.promotions.find((p) => p.id === code.promotionId);
      if (found) return found.titre;
    }
    const parent = this.promotions.find((p) =>
        p.codesPromo?.some((cp) => cp.id === code.id || cp.code === code.code)
    );
    return parent?.titre ?? '-';
  }

  private setFeedback(msg: string, type: 'success' | 'error'): void {
    this.feedback = msg;
    this.feedbackType = type;
  }
}