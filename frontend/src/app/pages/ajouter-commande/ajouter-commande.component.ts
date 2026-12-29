import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Produit } from '../../models/produit.model';
import { Commande } from '../../models/commande.model';
import { ProduitService } from '../../services/produit.service';
import { CommandeService } from '../../services/commande.service';

interface CommandeFormModel {
  id?: number;
  date: string;
  status: string;
  total: number;
  fraisLivraison: number;
  produitId: number | null;
}

@Component({
  selector: 'app-ajouter-commande',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-commande.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterCommandeComponent implements OnInit {
  form: CommandeFormModel = this.emptyForm();
  produits: Produit[] = [];
  editingId: number | null = null;
  loading = false;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private produitService: ProduitService,
      private commandeService: CommandeService
  ) {}

  ngOnInit(): void {
    this.loadProduits();

    const rawId = this.route.snapshot.paramMap.get('id');
    if (rawId != null) {
      const id = Number(rawId);
      if (!Number.isNaN(id)) {
        this.editingId = id;
        this.loadCommande(id);
      }
    }
  }

  private emptyForm(): CommandeFormModel {
    return {
      date: new Date().toISOString().slice(0, 10),
      status: 'EN_ATTENTE',
      total: 0,
      fraisLivraison: 0,
      produitId: null
    };
  }

  private loadProduits(): void {
    this.produitService.list().subscribe({
      next: (prods) => {
        this.produits = prods || [];
      },
      error: () => {
        // Garde le champ produitId utilisable même si le chargement échoue
      }
    });
  }

  private loadCommande(id: number): void {
    this.loading = true;
    this.commandeService.get(id).subscribe({
      next: (cmd) => {
        const prodId =
            typeof cmd.produit === 'object' && cmd.produit != null
                ? cmd.produit.id ?? null
                : cmd.produitId ?? null;

        this.form = {
          id: cmd.id,
          date: cmd.date ?? new Date().toISOString().slice(0, 10),
          status: cmd.status ?? 'EN_ATTENTE',
          total: cmd.total ?? 0,
          fraisLivraison: cmd.fraisLivraison ?? 0,
          produitId: prodId
        };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showMsg('Impossible de charger la commande.', 'error');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/produit'], { queryParams: { tab: 'commandes' } });
  }

  save(): void {
    if (!this.form.date || !this.form.status.trim()) {
      this.showMsg('La date et le statut sont requis.', 'error');
      return;
    }

    const rawProdId = this.form.produitId;
    const prodId =
        rawProdId != null && rawProdId !== ('' as unknown as number)
            ? Number(rawProdId)
            : null;

    const selectedProduit =
        prodId != null
            ? this.produits.find((p) => Number(p.id) === prodId) ?? null
            : null;

    const produitPayload: Produit | { id: number } | null =
        selectedProduit != null
            ? (() => {
              const { commandes, ...produitSansCommandes } =
                  selectedProduit as Produit & { commandes?: unknown };
              return {
                ...produitSansCommandes,
                id: Number(selectedProduit.id),
                nom: selectedProduit.nom ?? '',
                description: selectedProduit.description ?? '',
                prix: Number(selectedProduit.prix) || 0,
                stock: Number(selectedProduit.stock) || 0,
                categorie: selectedProduit.categorie ?? ''
              };
            })()
            : prodId != null
                ? { id: prodId }
                : null;

    const payload: Commande = {
      date: this.form.date,
      status: this.form.status.trim(),
      total: Number(this.form.total) || 0,
      fraisLivraison: Number(this.form.fraisLivraison) || 0,
      produit: produitPayload
    };

    this.saving = true;
    const req$ =
        this.editingId != null
            ? this.commandeService.update(this.editingId, payload)
            : this.commandeService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin/produit'], { queryParams: { tab: 'commandes' } });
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