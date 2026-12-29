import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {Produit} from "../../../models/produit.model";
import {ProduitService} from "../../../services/produit.service";
import {CommandeService} from "../../../services/commande.service";
import {PromotionService} from "../../../services/promotion.service";
import {ValidationResponse} from "../../../models/promotion.model";
import {catchError, of, switchMap} from "rxjs";


@Component({
  selector: 'app-commander-produit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commander-produit.component.html'
})
export class CommanderProduitComponent implements OnInit {
  readonly fraisLivraison = 7.5;

  produit: Produit | null = null;
  quantite = 1;
  codePromo = '';
  remisePourcentage = 0;
  montantRemise = 0;
  promoAppliquee = false;
  promoMessage = '';
  promoError = '';
  applyingPromo = false;
  saving = false;
  error = '';

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private produitService: ProduitService,
      private commandeService: CommandeService,
      private promotionService: PromotionService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.queryParamMap.get('produitId'));
    if (!id) {
      this.error = 'Produit introuvable.';
      return;
    }

    this.produitService.get(id).subscribe({
      next: (prod) => {
        this.produit = prod;
        this.recalculer();
      },
      error: () => {
        this.error = 'Impossible de charger le produit.';
      }
    });
  }

  get sousTotal(): number {
    return (this.produit?.prix ?? 0) * Math.max(1, this.quantite);
  }

  get totalFinal(): number {
    return Math.max(0, this.sousTotal - this.montantRemise + this.fraisLivraison);
  }

  recalculer(): void {
    if (!this.promoAppliquee || this.remisePourcentage <= 0) {
      this.montantRemise = 0;
      return;
    }
    this.montantRemise = (this.sousTotal * this.remisePourcentage) / 100;
  }

  appliquerCodePromo(): void {
    const code = this.codePromo.trim();
    if (!code) return;

    this.applyingPromo = true;
    this.promoError = '';
    this.promoMessage = '';

    this.promotionService.validerCodePromo(code).subscribe({
      next: (res: ValidationResponse | boolean) => {
        const valide = typeof res === 'boolean' ? res : Boolean(res?.valide);
        if (!valide) {
          this.promoAppliquee = false;
          this.remisePourcentage = 0;
          this.montantRemise = 0;
          this.promoError = typeof res === 'object' && res?.message ? res.message : 'Code promo invalide.';
          this.applyingPromo = false;
          return;
        }

        const record = typeof res === 'object' && res !== null
            ? (res as ValidationResponse & Record<string, unknown>)
            : null;

        const rawPct =
            record?.['valeurReduction'] ??
            record?.['pourcentage'] ??
            record?.['reduction'] ??
            record?.['valeur'];

        const pct = typeof rawPct === 'number' && Number.isFinite(rawPct) ? rawPct : 0;

        this.remisePourcentage = pct;
        this.promoAppliquee = true;
        this.recalculer();
        this.promoMessage = `Code ${code} appliqué (-${pct}%).`;
        this.applyingPromo = false;
      },
      error: (err) => {
        this.promoAppliquee = false;
        this.remisePourcentage = 0;
        this.montantRemise = 0;
        this.promoError = err?.error?.message || 'Code promo invalide ou expiré.';
        this.applyingPromo = false;
      }
    });
  }
  confirmerCommande(): void {
    if (!this.produit?.id || this.saving) return;

    this.saving = true;
    this.error = '';
    const code = this.promoAppliquee ? this.codePromo.trim() : '';

    const payload = {
      date: new Date().toISOString().slice(0, 10),
      status: 'EN_ATTENTE',
      total: this.sousTotal + this.fraisLivraison, // sans remise : le serveur l'applique
      fraisLivraison: this.fraisLivraison,
      produitId: this.produit.id,
      quantite: this.quantite
    };

    this.commandeService.create(payload as never).pipe(
        switchMap((commande: any) => {
          if (!code) return of(commande);
          return this.commandeService.appliquerPromo(commande.id, code).pipe(
              catchError(() => {
                alert('Commande créée, mais le code promo n’a pas été appliqué.');
                return of(commande);
              })
          );
        })
    ).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/produits']);
      },
      error: (err) => {
        this.saving = false;
        this.error = err?.error?.message || 'Erreur lors de la création de la commande.';
      }
    });
  }

private resolvePourcentageFromCode(code: string) {
  const target = code.trim().toUpperCase();

  return this.promotionService.listCodesPromo().pipe(
      switchMap((codes) => {
        const list = Array.isArray(codes) ? codes : [];
        const rec = list.find((c) => {
          const obj = c as unknown as Record<string, unknown>;
          const val = String(obj['code'] ?? obj['libelle'] ?? '').trim().toUpperCase();
          return val === target;
        }) as unknown as Record<string, unknown> | undefined;

        if (!rec) return of(0);

        const directPct = rec['pourcentage'] ?? rec['valeurReduction'] ?? rec['reduction'];
        if (typeof directPct === 'number') return of(directPct);

        const promoObj = rec['promotion'] as Record<string, unknown> | undefined;
        if (promoObj && typeof promoObj['valeur'] === 'number') {
          return of(promoObj['valeur']);
        }

        const promoId = Number(rec['promotionId'] ?? promoObj?.['id'] ?? 0);
        if (!promoId) return of(0);

        return this.promotionService.get(promoId).pipe(
            switchMap((promo) => {
              const p = promo as unknown as Record<string, unknown>;
              const val = Number(p['valeur'] ?? p['pourcentage'] ?? 0);
              return of(Number.isFinite(val) ? val : 0);
            })
        );
      })
  );
}
}