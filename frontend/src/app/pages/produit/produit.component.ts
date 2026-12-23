import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Produit } from '../../models/produit.model';
import { ProduitService } from '../../services/produit.service';

@Component({
  selector: 'app-produit',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './produit.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class ProduitComponent implements OnInit {
  produits: Produit[] = [];
  loading = true;
  error = '';
  isEmpty = false;

  constructor(
      private produitService: ProduitService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.load();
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

  goToAdd(): void {
    this.router.navigate(['ajouter'], { relativeTo: this.route });
  }
  selectedProduit: Produit | null = null;
  edit(p: Produit): void {
    if (p.id == null) return;
    this.router.navigate([p.id, 'modifier'], { relativeTo: this.route });
  }
  onProduitSaved(): void {
    this.selectedProduit = null;
    this.load();
  }
  remove(p: Produit): void {
    if (p.id == null || !confirm(`Supprimer "${p.nom}" ?`)) return;
    this.produitService.delete(p.id).subscribe({
      next: () => {
        this.produits = this.produits.filter(item => item.id !== p.id);
        this.isEmpty = this.produits.length === 0;
      },
      error: () => alert('Suppression impossible.')
    });
  }
}