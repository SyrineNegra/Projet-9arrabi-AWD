import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {Produit} from "../../models/produit.model";
import {ProduitService} from "../../services/produit.service";

@Component({
  selector: 'app-produit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produit.component.html',
  styleUrl: './produit.component.css'
})
export class ProduitComponent implements OnInit {
  produits: Produit[] = [];
  loading = true;
  error = '';
  isEmpty = false;

  form: Produit = this.emptyForm();
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(private produitService: ProduitService) {}

  ngOnInit(): void {
    this.load();
  }

  private emptyForm(): Produit {
    return { nom: '', description: '', prix: 0, stock: 0, categorie: '' };
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.produitService.list().subscribe({
      next: (data) => {
        this.produits = data || [];
        this.isEmpty = this.produits.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les produits.';
        this.loading = false;
      }
    });
  }

  edit(p: Produit): void {
    this.editingId = p.id ?? null;
    this.form = { nom: p.nom, description: p.description, prix: p.prix, stock: p.stock, categorie: p.categorie };
    this.formMsg = '';
    this.formMsgType = '';
  }

  resetForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.formMsg = '';
    this.formMsgType = '';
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
    const req = this.editingId != null
        ? this.produitService.update(this.editingId, payload)
        : this.produitService.create(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showMsg(this.editingId != null ? 'Produit modifié.' : 'Produit ajouté.', 'success');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  remove(p: Produit): void {
    if (p.id == null || !confirm(`Supprimer "${p.nom}" ?`)) return;
    this.produitService.delete(p.id).subscribe({
      next: () => {
        if (this.editingId === p.id) this.resetForm();
        this.load();
      },
      error: () => alert('Suppression impossible.')
    });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }
}