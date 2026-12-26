// src/app/components/produit/produit.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Produit } from '../../models/produit.model';
import { Commande } from '../../models/commande.model';
import { ProduitService } from '../../services/produit.service';
import { CommandeService } from '../../services/commande.service';

export type ProduitTab = 'produits' | 'commandes';

@Component({
  selector: 'app-produit',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './produit.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class ProduitComponent implements OnInit {
  activeTab: ProduitTab = 'produits';

  produits: Produit[] = [];
  commandes: Commande[] = [];

  loading = true;
  error = '';
  isEmpty = false;

  selectedProduit: Produit | null = null;
  selectedCommande: Commande | null = null;

  constructor(
      private produitService: ProduitService,
      private commandeService: CommandeService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Optional: keep tab in sync if returning from /commandes/ajouter
    const tabParam = this.route.snapshot.queryParamMap.get('tab');
    if (tabParam === 'commandes') {
      this.activeTab = 'commandes';
    }
    this.loadCountsAndActiveTab();
  }

  setTab(tab: ProduitTab): void {
    if (this.activeTab === tab) return;
    this.activeTab = tab;
    this.load();
  }

  private loadCountsAndActiveTab(): void {
    // Fetch both once so both tab badges are accurate right away
    this.loading = true;
    this.error = '';

    this.produitService.list().subscribe({
      next: (prods) => {
        this.produits = prods || [];
        if (this.activeTab === 'produits') {
          this.isEmpty = this.produits.length === 0;
          this.loading = false;
        }
      },
      error: () => {
        if (this.activeTab === 'produits') {
          this.error = 'Impossible de charger les produits.';
          this.loading = false;
        }
      }
    });

    this.commandeService.list().subscribe({
      next: (cmds) => {
        this.commandes = cmds || [];
        if (this.activeTab === 'commandes') {
          this.isEmpty = this.commandes.length === 0;
          this.loading = false;
        }
      },
      error: () => {
        if (this.activeTab === 'commandes') {
          this.error = 'Impossible de charger les commandes.';
          this.loading = false;
        }
      }
    });
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.isEmpty = false;

    if (this.activeTab === 'produits') {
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
      return;
    }

    this.commandeService.list().subscribe({
      next: (data) => {
        this.commandes = data || [];
        this.isEmpty = this.commandes.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les commandes.';
        this.loading = false;
      }
    });
  }

  goToAdd(): void {
    const segment = this.activeTab === 'produits' ? 'ajouter' : 'commandes/ajouter';
    this.router.navigate([segment], { relativeTo: this.route });
  }

  edit(p: Produit): void {
    if (p.id == null) return;
    this.selectedProduit = p;
    this.router.navigate([p.id, 'modifier'], { relativeTo: this.route });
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

  editCommande(cmd: Commande): void {
    if (cmd.id == null) return;
    this.selectedCommande = cmd;
    this.router.navigate(['commandes', cmd.id, 'modifier'], { relativeTo: this.route });
  }

  removeCommande(cmd: Commande): void {
    if (cmd.id == null || !confirm(`Supprimer la commande #${cmd.id} ?`)) return;
    this.commandeService.delete(cmd.id).subscribe({
      next: () => {
        this.commandes = this.commandes.filter(item => item.id !== cmd.id);
        this.isEmpty = this.commandes.length === 0;
      },
      error: () => alert('Suppression impossible.')
    });
  }

  getProduitId(cmd: Commande): number | string {
    return cmd.produit?.id ?? cmd.produitId ?? '-';
  }

  getProduitNom(cmd: Commande): string {
    if (cmd.produit && 'nom' in cmd.produit && cmd.produit.nom) {
      return cmd.produit.nom;
    }
    const id = cmd.produit?.id ?? cmd.produitId;
    return this.produits.find(p => p.id === id)?.nom ?? '';
  }

  onSaved(): void {
    this.selectedProduit = null;
    this.selectedCommande = null;
    this.loadCountsAndActiveTab();
  }
}