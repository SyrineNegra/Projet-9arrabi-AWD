import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {Produit} from "../../models/produit.model";
import {ProduitService} from "../../services/produit.service";


@Component({
  selector: 'app-ajouter-produit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './ajouter-produit.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterProduitComponent implements OnInit {
  form: Produit = this.emptyForm();
  editingId: number | null = null;
  loading = false;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private produitService: ProduitService
  ) {}

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    if (rawId != null) {
      const id = Number(rawId);
      if (!Number.isNaN(id)) {
        this.editingId = id;
        this.loadProduit(id);
      }
    }
  }

  private emptyForm(): Produit {
    return { nom: '', description: '', prix: 0, stock: 0, categorie: '' };
  }

  private loadProduit(id: number): void {
    this.loading = true;
    this.produitService.get(id).subscribe({
      next: (p) => {
        this.form = {
          id: p.id,
          nom: p.nom ?? '',
          description: p.description ?? '',
          prix: p.prix ?? 0,
          stock: p.stock ?? 0,
          categorie: p.categorie ?? ''
        };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showMsg('Impossible de charger le produit.', 'error');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['..'], { relativeTo: this.editingId != null ? this.route.parent : this.route });
  }

  save(): void {
    if (!this.form.nom.trim()) {
      this.showMsg('Le nom est requis.', 'error');
      return;
    }

    const payload: Produit = {
      nom: this.form.nom.trim(),
      description: this.form.description.trim(),
      prix: Number(this.form.prix),
      stock: Number(this.form.stock),
      categorie: this.form.categorie.trim()
    };

    this.saving = true;
    const req$ = this.editingId != null
        ? this.produitService.update(this.editingId, payload)
        : this.produitService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin/produit']); // match your admin base path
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