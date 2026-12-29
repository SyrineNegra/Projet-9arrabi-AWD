import { Produit } from './produit.model';

export interface Commande {
  id?: number;
  date: string;
  status: string;
  total: number;
  fraisLivraison: number;
  produit?: Produit | { id: number } | null;
  produitId?: number;
}