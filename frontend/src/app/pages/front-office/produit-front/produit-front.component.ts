import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProduitService } from '../../../services/produit.service';
import { Produit } from '../../../models/produit.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-produit-front',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produit-front.component.html',
  styleUrl: './produit-front.component.css'
})
export class ProduitFrontComponent implements OnInit {
  produits: Produit[] = [];
  loading = true;
  error = '';
  query = '';
  selectedId: number | null = null;

  constructor(private produitService: ProduitService, private router: Router) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): Produit[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.produits;
    return this.produits.filter(p =>
        (p.nom || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.categorie || '').toLowerCase().includes(q)
    );
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.produitService.list().subscribe({
      next: (data) => {
        this.produits = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les produits.';
        this.loading = false;
      }
    });
  }

  select(p: Produit): void {
    this.selectedId = p.id ?? null;
  }

  commander(p: Produit): void {
    this.router.navigate(['/commander'], {
      queryParams: { produitId: p.id }
    });
  }
}